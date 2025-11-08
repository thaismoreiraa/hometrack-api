const { expect } = require('chai');
const sinon = require('sinon');
const reportController = require('../../../src/controllers/reportController');
const reportService = require('../../../src/services/reportService');

describe('ReportController - Unit Tests', () => {
  let req, res;

  beforeEach(() => {
    req = {
      params: {},
      query: {}
    };
    res = {
      status: sinon.stub().returnsThis(),
      json: sinon.stub()
    };
  });

  afterEach(() => {
    sinon.restore();
  });

  describe('getWeeklyReport', () => {
    it('should return 200 with weekly report', async () => {
      const report = {
        period: { start: '2024-01-01', end: '2024-01-07' },
        summary: { totalTasks: 10, completed: 5 },
        residentParticipation: [],
        tasksByCategory: []
      };

      sinon.stub(reportService, 'getWeeklyReport').returns(report);

      await reportController.getWeeklyReport(req, res);

      expect(res.status.calledWith(200)).to.be.true;
      expect(res.json.calledWith(report)).to.be.true;
    });

    it('should pass date range from query', async () => {
      req.query = { startDate: '2024-01-01', endDate: '2024-01-07' };
      const getWeeklyReportStub = sinon.stub(reportService, 'getWeeklyReport').returns({});

      await reportController.getWeeklyReport(req, res);

      expect(getWeeklyReportStub.calledWith('2024-01-01', '2024-01-07')).to.be.true;
    });

    it('should return 500 on error', async () => {
      const error = new Error('Error');
      error.status = undefined;
      sinon.stub(reportService, 'getWeeklyReport').throws(error);

      await reportController.getWeeklyReport(req, res);

      expect(res.status.calledWith(500)).to.be.true;
      expect(res.json.calledWith({ error: 'Error' })).to.be.true;
    });
  });

  describe('getResidentPerformance', () => {
    it('should return 200 with resident performance', async () => {
      req.params.residentId = '1';
      const performance = {
        resident: { id: 1, name: 'João' },
        statistics: { totalTasks: 10, completed: 7 },
        recentTasks: []
      };

      sinon.stub(reportService, 'getResidentPerformance').returns(performance);

      await reportController.getResidentPerformance(req, res);

      expect(res.status.calledWith(200)).to.be.true;
      expect(res.json.calledWith(performance)).to.be.true;
    });

    it('should return 404 when resident not found', async () => {
      req.params.residentId = '999';
      const error = { status: 404, message: 'Morador não encontrado' };

      sinon.stub(reportService, 'getResidentPerformance').throws(error);

      await reportController.getResidentPerformance(req, res);

      expect(res.status.calledWith(404)).to.be.true;
    });

    it('should return 500 on error', async () => {
      req.params.residentId = '1';
      const error = new Error('Error');
      error.status = undefined;
      sinon.stub(reportService, 'getResidentPerformance').throws(error);

      await reportController.getResidentPerformance(req, res);

      expect(res.status.calledWith(500)).to.be.true;
      expect(res.json.calledWith({ error: 'Error' })).to.be.true;
    });
  });

  describe('getDashboard', () => {
    it('should return 200 with dashboard data', async () => {
      const dashboard = {
        summary: {
          totalResidents: 5,
          totalTasks: 20,
          pendingTasks: 8,
          completedTasks: 10,
          totalProducts: 15,
          lowStockProducts: 3
        },
        todaysTasks: [],
        lowStockProducts: [],
        recentActivity: []
      };

      sinon.stub(reportService, 'getDashboard').returns(dashboard);

      await reportController.getDashboard(req, res);

      expect(res.status.calledWith(200)).to.be.true;
      expect(res.json.calledWith(dashboard)).to.be.true;
    });

    it('should return 500 on error', async () => {
      const error = new Error('Error');
      error.status = undefined;
      sinon.stub(reportService, 'getDashboard').throws(error);

      await reportController.getDashboard(req, res);

      expect(res.status.calledWith(500)).to.be.true;
      expect(res.json.calledWith({ error: 'Error' })).to.be.true;
    });
  });
});
