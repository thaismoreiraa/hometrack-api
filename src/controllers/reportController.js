const reportService = require('../services/reportService');

class ReportController {
  async getWeeklyReport(req, res) {
    try {
      const { startDate, endDate } = req.query;
      const report = reportService.getWeeklyReport(startDate, endDate);
      res.status(200).json(report);
    } catch (error) {
      const status = error.status || 500;
      res.status(status).json({ error: error.message || 'Erro ao gerar relatório semanal' });
    }
  }

  async getResidentPerformance(req, res) {
    try {
      const performance = reportService.getResidentPerformance(req.params.residentId);
      res.status(200).json(performance);
    } catch (error) {
      const status = error.status || 500;
      res.status(status).json({ error: error.message || 'Erro ao buscar desempenho do morador' });
    }
  }

  async getDashboard(req, res) {
    try {
      const dashboard = reportService.getDashboard();
      res.status(200).json(dashboard);
    } catch (error) {
      const status = error.status || 500;
      res.status(status).json({ error: error.message || 'Erro ao buscar dados do dashboard' });
    }
  }
}

module.exports = new ReportController();
