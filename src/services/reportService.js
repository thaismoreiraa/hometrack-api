const db = require('../config/database');

class ReportService {
  getWeeklyReport(startDate, endDate) {
    const start = startDate ? new Date(startDate) : this.getStartOfWeek();
    const end = endDate ? new Date(endDate) : this.getEndOfWeek();

    const tasks = db.getTasksByDateRange(start, end);
    const residents = db.getAllResidents();

    // Calculate statistics
    const completedTasks = tasks.filter(t => t.status === 'completed');
    const pendingTasks = tasks.filter(t => t.status === 'pending');
    const inProgressTasks = tasks.filter(t => t.status === 'in_progress');

    // Resident participation
    const residentStats = residents.map(resident => {
      const residentTasks = tasks.filter(t => t.residentId === resident.id);
      const completed = residentTasks.filter(t => t.status === 'completed').length;
      const pending = residentTasks.filter(t => t.status === 'pending').length;
      const inProgress = residentTasks.filter(t => t.status === 'in_progress').length;
      const total = residentTasks.length;
      const completionRate = total > 0 ? ((completed / total) * 100).toFixed(2) : 0;

      return {
        residentId: resident.id,
        residentName: resident.name,
        totalTasks: total,
        completed,
        pending,
        inProgress,
        completionRate: parseFloat(completionRate)
      };
    });

    return {
      period: {
        start: start.toISOString(),
        end: end.toISOString()
      },
      summary: {
        totalTasks: tasks.length,
        completed: completedTasks.length,
        pending: pendingTasks.length,
        inProgress: inProgressTasks.length
      },
      residentParticipation: residentStats,
      tasksByCategory: this.getTasksByCategory(tasks)
    };
  }

  getTasksByCategory(tasks) {
    const categories = db.getAllCategories();

    return categories.map(category => {
      const categoryTasks = tasks.filter(t => t.categoryId === category.id);
      const completed = categoryTasks.filter(t => t.status === 'completed').length;

      return {
        categoryId: category.id,
        categoryName: category.name,
        totalTasks: categoryTasks.length,
        completed,
        pending: categoryTasks.filter(t => t.status === 'pending').length
      };
    }).filter(cat => cat.totalTasks > 0);
  }

  getResidentPerformance(residentId) {
    const resident = db.getResidentById(parseInt(residentId));
    if (!resident) {
      throw { status: 404, message: 'Morador não encontrado' };
    }

    const allTasks = db.getAllTasks({ residentId });
    const completed = allTasks.filter(t => t.status === 'completed');
    const pending = allTasks.filter(t => t.status === 'pending');
    const inProgress = allTasks.filter(t => t.status === 'in_progress');

    const completionRate = allTasks.length > 0
      ? ((completed.length / allTasks.length) * 100).toFixed(2)
      : 0;

    return {
      resident: {
        id: resident.id,
        name: resident.name,
        email: resident.email
      },
      statistics: {
        totalTasks: allTasks.length,
        completed: completed.length,
        pending: pending.length,
        inProgress: inProgress.length,
        completionRate: parseFloat(completionRate)
      },
      recentTasks: allTasks.slice(-10).reverse()
    };
  }

  getDashboard() {
    const residents = db.getAllResidents();
    const tasks = db.getAllTasks();
    const products = db.getAllProducts();
    const lowStockProducts = db.getLowStockProducts();

    const todaysTasks = tasks.filter(t => {
      if (!t.dueDate) return false;
      const dueDate = new Date(t.dueDate);
      const today = new Date();
      return dueDate.toDateString() === today.toDateString();
    });

    return {
      summary: {
        totalResidents: residents.length,
        totalTasks: tasks.length,
        pendingTasks: tasks.filter(t => t.status === 'pending').length,
        completedTasks: tasks.filter(t => t.status === 'completed').length,
        totalProducts: products.length,
        lowStockProducts: lowStockProducts.length
      },
      todaysTasks: todaysTasks,
      lowStockProducts: lowStockProducts,
      recentActivity: this.getRecentActivity()
    };
  }

  getRecentActivity() {
    const tasks = db.getAllTasks();
    const recentTasks = tasks
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 10);

    return recentTasks.map(task => ({
      type: 'task',
      action: task.status === 'completed' ? 'completed' : 'created',
      task: task,
      date: task.updatedAt || task.createdAt
    }));
  }

  getStartOfWeek() {
    const now = new Date();
    const day = now.getDay();
    const diff = now.getDate() - day + (day === 0 ? -6 : 1); // Monday
    return new Date(now.setDate(diff));
  }

  getEndOfWeek() {
    const start = this.getStartOfWeek();
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    return end;
  }
}

module.exports = new ReportService();
