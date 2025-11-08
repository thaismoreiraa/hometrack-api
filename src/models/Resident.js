class Resident {
  constructor(name, email, password) {
    this.name = name;
    this.email = email;
    this.password = password;
  }

  static validate(data) {
    const errors = [];

    if (!data.name || data.name.trim().length === 0) {
      errors.push('Nome é obrigatório');
    }

    if (!data.email || !data.email.includes('@')) {
      errors.push('Email válido é obrigatório');
    }

    if (!data.password || data.password.length < 6) {
      errors.push('Senha deve ter no mínimo 6 caracteres');
    }

    return errors;
  }

  toJSON() {
    const { password, ...residentWithoutPassword } = this;
    return residentWithoutPassword;
  }
}

module.exports = Resident;
