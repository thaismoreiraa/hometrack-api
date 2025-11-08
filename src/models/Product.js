class Product {
  constructor(name, category, minimumQuantity, currentQuantity, unit, description) {
    this.name = name;
    this.category = category;
    this.minimumQuantity = minimumQuantity;
    this.currentQuantity = currentQuantity;
    this.unit = unit || 'un'; // un, kg, L, etc
    this.description = description || '';
    this.nextResponsibleId = null;
  }

  static validate(data) {
    const errors = [];

    if (!data.name || data.name.trim().length === 0) {
      errors.push('Nome do produto é obrigatório');
    }

    if (data.minimumQuantity === undefined || data.minimumQuantity < 0) {
      errors.push('Quantidade mínima deve ser maior ou igual a zero');
    }

    if (data.currentQuantity === undefined || data.currentQuantity < 0) {
      errors.push('Quantidade atual deve ser maior ou igual a zero');
    }

    return errors;
  }

  isLowStock() {
    return this.currentQuantity <= this.minimumQuantity;
  }
}

module.exports = Product;
