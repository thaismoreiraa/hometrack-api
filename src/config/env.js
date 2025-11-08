require('dotenv').config();

module.exports = {
  port: process.env.PORT || 3000,
  jwt: {
    secret: process.env.JWT_SECRET || 'seu_secret_super_secreto',
    expiresIn: process.env.JWT_EXPIRES_IN || '24h'
  }
};
