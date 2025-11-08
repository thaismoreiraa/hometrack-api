const db = require('../config/database');
const bcrypt = require('bcryptjs');
const Resident = require('../models/Resident');

class ResidentService {
  getAllResidents() {
    const residents = db.getAllResidents();
    return residents.map(({ password, ...resident }) => resident);
  }

  getResidentById(id) {
    const resident = db.getResidentById(parseInt(id));
    if (!resident) {
      throw { status: 404, message: 'Morador não encontrado' };
    }
    const { password, ...residentWithoutPassword } = resident;
    return residentWithoutPassword;
  }

  async createResident(name, email, password) {
    // Validate input
    const errors = Resident.validate({ name, email, password });
    if (errors.length > 0) {
      throw { status: 400, message: errors.join(', ') };
    }

    // Check if user already exists
    const existingResident = db.getResidentByEmail(email);
    if (existingResident) {
      throw { status: 409, message: 'Email já cadastrado' };
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const residentData = {
      name,
      email,
      password: hashedPassword
    };
    const newResident = db.createResident(residentData);

    const { password: _, ...residentWithoutPassword } = newResident;

    return residentWithoutPassword;
  }

  async updateResident(id, updates) {
    const resident = db.getResidentById(parseInt(id));
    if (!resident) {
      throw { status: 404, message: 'Morador não encontrado' };
    }

    // If password is being updated, hash it
    if (updates.password) {
      updates.password = await bcrypt.hash(updates.password, 10);
    }

    // Check if email is being updated and already exists
    if (updates.email && updates.email !== resident.email) {
      const existingResident = db.getResidentByEmail(updates.email);
      if (existingResident) {
        throw { status: 409, message: 'Email já está em uso' };
      }
    }

    const updated = db.updateResident(parseInt(id), updates);
    const { password, ...residentWithoutPassword } = updated;
    return residentWithoutPassword;
  }

  deleteResident(id) {
    const resident = db.getResidentById(parseInt(id));
    if (!resident) {
      throw { status: 404, message: 'Morador não encontrado' };
    }

    // Check if resident has pending tasks
    const tasks = db.getAllTasks({ residentId: id });
    const pendingTasks = tasks.filter(t => t.status !== 'completed');
    if (pendingTasks.length > 0) {
      throw { status: 400, message: 'Não é possível excluir morador com tarefas pendentes' };
    }

    db.deleteResident(parseInt(id));
    return { message: 'Morador excluído com sucesso' };
  }
}

module.exports = new ResidentService();
