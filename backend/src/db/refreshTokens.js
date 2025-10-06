const pool = require('./pool');
const bcrypt = require('bcryptjs');

async function addRefreshToken({ tokenId, userId, token }) {
  const hash = await bcrypt.hash(token, 10);
  const expiresAt = Date.now() + 7 * 24 * 3600 * 1000; // 7 дней
  const createdAt = Date.now();
  await pool.query(
    `INSERT INTO refresh_tokens (token_id, user_id, token_hash, expires_at, created_at) VALUES ($1, $2, $3, $4, $5)`,
    [tokenId, userId, hash, expiresAt, createdAt]
  );
}

async function findRefreshRecord(tokenId) {
  const res = await pool.query('SELECT * FROM refresh_tokens WHERE token_id = $1', [tokenId]);
  return res.rows[0];
}

async function removeRefreshToken(tokenId) {
  await pool.query('DELETE FROM refresh_tokens WHERE token_id = $1', [tokenId]);
}

module.exports = {
  addRefreshToken,
  findRefreshRecord,
  removeRefreshToken,
};
