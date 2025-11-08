class Category {
  constructor(name, description) {
    this.name = name;
    this.description = description || '';
  }

  static validate(data) {
    const errors = [];

    if (!data.name || data.name.trim().length === 0) {
      errors.push('Nome da categoria é obrigatório');
    }

    return errors;
  }
}

module.exports = Category;
