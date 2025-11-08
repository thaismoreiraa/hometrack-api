const residentService = require('../services/residentService');

class ResidentController {
  async getAll(req, res) {
    try {
      const residents = residentService.getAllResidents();
      res.status(200).json(residents);
    } catch (error) {
      const status = error.status || 500;
      res.status(status).json({ error: error.message || 'Erro ao buscar moradores' });
    }
  }

  async getById(req, res) {
    try {
      const resident = residentService.getResidentById(req.params.id);
      res.status(200).json(resident);
    } catch (error) {
      const status = error.status || 500;
      res.status(status).json({ error: error.message || 'Erro ao buscar morador' });
    }
  }

  async create(req, res) {
    try {
      const { name, email, password } = req.body;
      const result = await residentService.createResident(name, email, password);
      res.status(201).json(result);
    } catch (error) {
      const status = error.status || 500;
      res.status(status).json({ error: error.message || 'Erro ao registrar usuário' });
    }
  }

  async update(req, res) {
    try {
      const resident = await residentService.updateResident(req.params.id, req.body);
      res.status(200).json(resident);
    } catch (error) {
      const status = error.status || 500;
      res.status(status).json({ error: error.message || 'Erro ao atualizar morador' });
    }
  }

  async delete(req, res) {
    try {
      const result = residentService.deleteResident(req.params.id);
      res.status(200).json(result);
    } catch (error) {
      const status = error.status || 500;
      res.status(status).json({ error: error.message || 'Erro ao excluir morador' });
    }
  }
}

module.exports = new ResidentController();
