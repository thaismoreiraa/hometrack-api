const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/database');
const { jwt: jwtConfig } = require('../config/env');

class AuthService {
  async login(email, password) {
    // Validate input
    if (!email || !password) {
      throw { status: 400, message: 'Email e senha são obrigatórios' };
    }

    // Validate email format
    if (!email.includes('@')) {
      throw { status: 400, message: 'Email válido é obrigatório' };
    }

    // Find resident
    const resident = db.getResidentByEmail(email);
    if (!resident) {
      throw { status: 401, message: 'Email ou senha inválidos' };
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, resident.password);
    if (!isValidPassword) {
      throw { status: 401, message: 'Email ou senha inválidos' };
    }

    // Generate token
    const token = jwt.sign(
      { id: resident.id, email: resident.email },
      jwtConfig.secret,
      { expiresIn: jwtConfig.expiresIn }
    );

    const { password: _, ...residentWithoutPassword } = resident;
    return { resident: residentWithoutPassword, token };
  }
}

module.exports = new AuthService();
