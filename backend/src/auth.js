const jwt = require('jsonwebtoken');
const { JWT_ACCESS_SECRET, JWT_REFRESH_SECRET } = process.env;

function signAccess(user) {
  return jwt.sign({ id: user.id, email: user.email }, JWT_ACCESS_SECRET, { expiresIn: '15m' });
}

function signRefresh(user, tokenId) {
  return jwt.sign({ id: user.id, tokenId }, JWT_REFRESH_SECRET, { expiresIn: '7d' });
}

module.exports = { signAccess, signRefresh };
