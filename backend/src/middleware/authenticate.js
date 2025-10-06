const jwt = require('jsonwebtoken');
const { JWT_ACCESS_SECRET } = process.env;

async function authenticate(req, res, next) {
  try {
    const token = req.cookies.access;
    if (!token) return res.status(401).json({ message: 'No token' });

    const payload = jwt.verify(token, JWT_ACCESS_SECRET);
    req.user = payload;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Invalid token' });
  }
}

module.exports = authenticate;
