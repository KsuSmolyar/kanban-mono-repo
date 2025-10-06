const express = require('express');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { signAccess, signRefresh } = require('../auth');
const pool = require('../db/pool'); 
const router = express.Router();
const { findUserById } = require('../db/user');
const { addRefreshToken, findRefreshRecord, removeRefreshToken } = require('../db/refreshTokens');
const authenticate = require('../middleware/authenticate')

// --- Registration ---
router.post('/register', async (req, res) => {
  const { email, password, name } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Missing email or password' });

  const existing = await pool.query('SELECT * FROM users WHERE email=$1', [email]);
  if (existing.rows.length) return res.status(409).json({ message: 'User exists' });

  const passwordHash = await bcrypt.hash(password, 10);
  const id = uuidv4();

  await pool.query(
    'INSERT INTO users(id, name, email, password_hash) VALUES($1,$2,$3,$4)',
    [id, name || '', email, passwordHash]
  );

  const access = signAccess({ id, email });
  const refresh = signRefresh({ id, email }, uuidv4());

  res.cookie('access', access, { httpOnly: true, maxAge: 15*60*1000 });
  res.cookie('refresh', refresh, { httpOnly: true, maxAge: 7*24*3600*1000 });

  res.status(201).json({ id, name, email });
});

// --- Login ---
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const result = await pool.query('SELECT * FROM users WHERE email=$1', [email]);
  const user = result.rows[0];
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });

  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

  const access = signAccess(user);
  const refresh = signRefresh(user, uuidv4());

  res.cookie('access', access, { httpOnly: true, maxAge: 15*60*1000 });
  res.cookie('refresh', refresh, { httpOnly: true, maxAge: 7*24*3600*1000 });

  res.json({ id: user.id, name: user.name, email: user.email });
});

// --- Get current user ---
router.get('/me', authenticate, async (req, res) => {
  try {
    const user = await findUserById(req.user.id);
    if (!user) return res.status(404).end();
    res.json({ id: user.id, name: user.name, email: user.email });
  } catch (err) {
    console.error(err);
    res.status(500).end();
  }
});

router.post('/refresh', async (req, res) => {
  try {
    const token = req.cookies.refresh;
    if (!token) return res.status(401).json({ message: 'Refresh token not found' });

    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    } catch {
      return res.status(401).json({ message: 'Failed verify refresh token' });
    }
    const record = await findRefreshRecord(payload.tokenId);

    if (!record) return res.status(401).json({ message: `Record not found`});


    if (record.expires_at && Date.now() > Number(record.expires_at)) {
      await removeRefreshToken(payload.tokenId);
      return res.status(401).json({ message: 'Refresh token is expired' });
    }

    const match = await bcrypt.compare(token, record.token_hash);
    if (!match) {
      await removeRefreshToken(payload.tokenId);
      return res.status(401).json({ message: 'Refresh token not match' })
    }

    await removeRefreshToken(payload.tokenId);

    const user = await findUserById(payload.id);
    if (!user) return res.status(401).json({ message: 'User not found' });


    const newTokenId = uuidv4();
    const newRefresh = signRefresh(user, newTokenId);
    await addRefreshToken({ tokenId: newTokenId, userId: user.id, token: newRefresh });

    const newAccess = signAccess(user);

    res.cookie('access', newAccess, cookieOptions(15 * 60 * 1000));
    res.cookie('refresh', newRefresh, cookieOptions(7 * 24 * 3600 * 1000));

    res.json({ id: user.id, name: user.name, email: user.email });
  } catch (err) {
    console.error(err);
    res.status(500).end();
  }
});

router.post('/logout', async (req, res) => {
  try {
    const token = req.cookies.refresh;
    if (token) {
      try {
        const payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
        if (payload?.tokenId) {
          await removeRefreshToken(payload.tokenId);
        }
      } catch {
        // ignore
      }
    }

    res.clearCookie('access', {
      secure: isProd,
      sameSite: isProd ? 'none' : 'lax',
    });
    res.clearCookie('refresh', {
      secure: isProd,
      sameSite: isProd ? 'none' : 'lax',
    });
     res.json({ ok: true });
  } catch (err) {
      console.error(err);
      res.status(500).end();
  }
});

module.exports = router;
