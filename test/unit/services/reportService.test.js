const { expect } = require('chai');
const sinon = require('sinon');
const reportService = require('../../../src/services/reportService');
const db = require('../../../src/config/database');

describe('ReportService - Unit Tests', () => {
  let clock;

  beforeEach(() => {
    // Fix time to make tests predictable
    clock = sinon.useFakeTimers(new Date('2024-01-15T10:00:00Z'));
  });

  afterEach(() => {
    clock.restore();
    sinon.restore();
  });

  describe('getWeeklyReport', () => {
    it('should generate weekly report with statistics', () => {
      const tasks = [
        { id: 1, residentId: 1, status: 'completed', categoryId: 1 },
        { id: 2, residentId: 1, status: 'pending', categoryId: 1 },
        { id: 3, residentId: 2, status: 'in_progress', categoryId: 2 }
      ];
      const residents = [
        { id: 1, name: 'João' },
        { id: 2, name: 'Maria' }
      ];
      const categories = [
        { id: 1, name: 'Limpeza' },
        { id: 2, name: 'Cozinha' }
      ];

      sinon.stub(db, 'getTasksByDateRange').returns(tasks);
      sinon.stub(db, 'getAllResidents').returns(residents);
      sinon.stub(db, 'getAllCategories').returns(categories);

      const result = reportService.getWeeklyReport();

      expect(result).to.have.property('period');
      expect(result).to.have.property('summary');
      expect(result).to.have.property('residentParticipation');
      expect(result).to.have.property('tasksByCategory');
      expect(result.summary.totalTasks).to.equal(3);
      expect(result.summary.completed).to.equal(1);
      expect(result.summary.pending).to.equal(1);
      expect(result.summary.inProgress).to.equal(1);
    });

    it('should use provided date range', () => {
      const getTasksByDateRangeStub = sinon.stub(db, 'getTasksByDateRange').returns([]);
      sinon.stub(db, 'getAllResidents').returns([]);
      sinon.stub(db, 'getAllCategories').returns([]);

      reportService.getWeeklyReport('2024-01-01', '2024-01-07');

      const startDate = getTasksByDateRangeStub.args[0][0];
      const endDate = getTasksByDateRangeStub.args[0][1];
      expect(startDate).to.be.instanceOf(Date);
      expect(endDate).to.be.instanceOf(Date);
    });

    it('should calculate resident participation correctly', () => {
      const tasks = [
        { id: 1, residentId: 1, status: 'completed', categoryId: 1 },
        { id: 2, residentId: 1, status: 'completed', categoryId: 1 },
        { id: 3, residentId: 1, status: 'pending', categoryId: 1 }
      ];
      const residents = [
        { id: 1, name: 'João' }
      ];

      sinon.stub(db, 'getTasksByDateRange').returns(tasks);
      sinon.stub(db, 'getAllResidents').returns(residents);
      sinon.stub(db, 'getAllCategories').returns([]);

      const result = reportService.getWeeklyReport();

      const joaoStats = result.residentParticipation.find(r => r.residentId === 1);
      expect(joaoStats.totalTasks).to.equal(3);
      expect(joaoStats.completed).to.equal(2);
      expect(joaoStats.pending).to.equal(1);
      expect(joaoStats.completionRate).to.be.closeTo(66.67, 0.01);
    });

    it('should handle residents with no tasks', () => {
      const tasks = [];
      const residents = [
        { id: 1, name: 'João' }
      ];

      sinon.stub(db, 'getTasksByDateRange').returns(tasks);
      sinon.stub(db, 'getAllResidents').returns(residents);
      sinon.stub(db, 'getAllCategories').returns([]);

      const result = reportService.getWeeklyReport();

      const joaoStats = result.residentParticipation.find(r => r.residentId === 1);
      expect(joaoStats.totalTasks).to.equal(0);
      expect(joaoStats.completionRate).to.equal(0);
    });
  });

  describe('getTasksByCategory', () => {
    it('should group tasks by category', () => {
      const tasks = [
        { id: 1, categoryId: 1, status: 'completed' },
        { id: 2, categoryId: 1, status: 'pending' },
        { id: 3, categoryId: 2, status: 'completed' }
      ];
      const categories = [
        { id: 1, name: 'Limpeza' },
        { id: 2, name: 'Cozinha' }
      ];

      sinon.stub(db, 'getAllCategories').returns(categories);

      const result = reportService.getTasksByCategory(tasks);

      expect(result).to.have.lengthOf(2);
      const limpeza = result.find(c => c.categoryId === 1);
      expect(limpeza.totalTasks).to.equal(2);
      expect(limpeza.completed).to.equal(1);
      expect(limpeza.pending).to.equal(1);
    });

    it('should filter out categories with no tasks', () => {
      const tasks = [
        { id: 1, categoryId: 1, status: 'completed' }
      ];
      const categories = [
        { id: 1, name: 'Limpeza' },
        { id: 2, name: 'Cozinha' }
      ];

      sinon.stub(db, 'getAllCategories').returns(categories);

      const result = reportService.getTasksByCategory(tasks);

      expect(result).to.have.lengthOf(1);
      expect(result[0].categoryId).to.equal(1);
    });
  });

  describe('getResidentPerformance', () => {
    it('should return resident performance statistics', () => {
      const resident = { id: 1, name: 'João', email: 'joao@email.com' };
      const tasks = [
        { id: 1, residentId: 1, status: 'completed' },
        { id: 2, residentId: 1, status: 'completed' },
        { id: 3, residentId: 1, status: 'pending' }
      ];

      sinon.stub(db, 'getResidentById').returns(resident);
      sinon.stub(db, 'getAllTasks').returns(tasks);

      const result = reportService.getResidentPerformance(1);

      expect(result.resident.name).to.equal('João');
      expect(result.statistics.totalTasks).to.equal(3);
      expect(result.statistics.completed).to.equal(2);
      expect(result.statistics.pending).to.equal(1);
      expect(result.statistics.completionRate).to.be.closeTo(66.67, 0.01);
    });

    it('should throw error when resident not found', () => {
      sinon.stub(db, 'getResidentById').returns(null);

      try {
        reportService.getResidentPerformance(999);
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.status).to.equal(404);
        expect(error.message).to.equal('Morador não encontrado');
      }
    });

    it('should return recent tasks in reverse order', () => {
      const resident = { id: 1, name: 'João', email: 'joao@email.com' };
      const tasks = Array.from({ length: 15 }, (_, i) => ({
        id: i + 1,
        residentId: 1,
        status: 'completed'
      }));

      sinon.stub(db, 'getResidentById').returns(resident);
      sinon.stub(db, 'getAllTasks').returns(tasks);

      const result = reportService.getResidentPerformance(1);

      expect(result.recentTasks).to.have.lengthOf(10);
      expect(result.recentTasks[0].id).to.equal(15);
      expect(result.recentTasks[9].id).to.equal(6);
    });
  });

  describe('getDashboard', () => {
    it('should return dashboard summary', () => {
      const residents = [{ id: 1 }, { id: 2 }];
      const tasks = [
        { id: 1, status: 'pending' },
        { id: 2, status: 'completed' },
        { id: 3, status: 'in_progress' }
      ];
      const products = [{ id: 1 }, { id: 2 }];
      const lowStockProducts = [{ id: 1 }];

      sinon.stub(db, 'getAllResidents').returns(residents);
      sinon.stub(db, 'getAllTasks').returns(tasks);
      sinon.stub(db, 'getAllProducts').returns(products);
      sinon.stub(db, 'getLowStockProducts').returns(lowStockProducts);

      const result = reportService.getDashboard();

      expect(result.summary.totalResidents).to.equal(2);
      expect(result.summary.totalTasks).to.equal(3);
      expect(result.summary.pendingTasks).to.equal(1);
      expect(result.summary.completedTasks).to.equal(1);
      expect(result.summary.totalProducts).to.equal(2);
      expect(result.summary.lowStockProducts).to.equal(1);
    });

    it('should filter today\'s tasks', () => {
      const today = new Date();
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      const tasks = [
        { id: 1, dueDate: new Date(today.toDateString()), status: 'pending' },
        { id: 2, dueDate: yesterday, status: 'pending' },
        { id: 3, dueDate: null, status: 'pending' }
      ];

      sinon.stub(db, 'getAllResidents').returns([]);
      sinon.stub(db, 'getAllTasks').returns(tasks);
      sinon.stub(db, 'getAllProducts').returns([]);
      sinon.stub(db, 'getLowStockProducts').returns([]);

      const result = reportService.getDashboard();

      expect(result.todaysTasks).to.have.lengthOf(1);
      expect(result.todaysTasks[0].id).to.equal(1);
    });
  });

  describe('getRecentActivity', () => {
    it('should return recent tasks sorted by date', () => {
      const tasks = Array.from({ length: 15 }, (_, i) => ({
        id: i + 1,
        createdAt: new Date(2024, 0, i + 1),
        status: 'pending'
      }));

      sinon.stub(db, 'getAllTasks').returns(tasks);

      const result = reportService.getRecentActivity();

      expect(result).to.have.lengthOf(10);
      expect(result[0].task.id).to.equal(15);
    });

    it('should mark completed tasks correctly', () => {
      const tasks = [
        { id: 1, createdAt: new Date(), status: 'completed', updatedAt: new Date() },
        { id: 2, createdAt: new Date(), status: 'pending', updatedAt: new Date() }
      ];

      sinon.stub(db, 'getAllTasks').returns(tasks);

      const result = reportService.getRecentActivity();

      expect(result[0].action).to.equal('completed');
      expect(result[1].action).to.equal('created');
    });
  });

  describe('getStartOfWeek', () => {
    it('should return Monday of current week', () => {
      // 2024-01-15 is a Monday
      const result = reportService.getStartOfWeek();

      expect(result.getDay()).to.equal(1); // Monday
    });
  });

  describe('getEndOfWeek', () => {
    it('should return Sunday of current week', () => {
      const result = reportService.getEndOfWeek();
      const start = reportService.getStartOfWeek();

      const diffDays = Math.floor((result - start) / (1000 * 60 * 60 * 24));
      expect(diffDays).to.equal(6);
    });
  });
});
