/* ============================================================
   🌸 数据存储层 - localStorage CRUD
   ============================================================ */

const STORAGE_KEYS = {
  TRANSACTIONS: 'pocketmoney_transactions',
  SETTINGS: 'pocketmoney_settings',
};

// 默认设置
const DEFAULT_SETTINGS = {
  monthlyBudget: 300,
  initialBalance: 0,
  initialBalanceSet: false,
  warningThresholds: {
    yellow: 150,  // 提醒
    orange: 200,  // 警告
    red: 250,     // 建议延迟消费
  },
};

// 分类配置
const CATEGORIES = {
  expense: [
    { id: 'food', name: '餐饮', icon: '🍜' },
    { id: 'snacks', name: '零食', icon: '🍡' },
    { id: 'stationery', name: '文具', icon: '📚' },
    { id: 'transport', name: '交通', icon: '🚌' },
    { id: 'entertainment', name: '娱乐', icon: '🎮' },
    { id: 'gift', name: '礼物', icon: '🎁' },
    { id: 'clothes', name: '衣物', icon: '👗' },
    { id: 'drinks', name: '饮品', icon: '🧋' },
    { id: 'other_expense', name: '其他', icon: '✨' },
  ],
  income: [
    { id: 'allowance', name: '零花钱', icon: '💰' },
    { id: 'reward', name: '奖励', icon: '🏆' },
    { id: 'gift_money', name: '红包', icon: '🧧' },
    { id: 'parttime', name: '兼职', icon: '💼' },
    { id: 'other_income', name: '其他', icon: '🌟' },
  ],
};

// ==================== Storage Class ====================
class Storage {
  // --- Transactions ---
  static getTransactions() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  static saveTransactions(transactions) {
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
  }

  static addTransaction(transaction) {
    const transactions = this.getTransactions();
    const newTx = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      ...transaction,
      createdAt: new Date().toISOString(),
    };
    transactions.unshift(newTx);
    this.saveTransactions(transactions);
    return newTx;
  }

  static deleteTransaction(id) {
    const transactions = this.getTransactions();
    const filtered = transactions.filter((t) => t.id !== id);
    this.saveTransactions(filtered);
  }

  // --- Settings ---
  static getSettings() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      return data ? { ...DEFAULT_SETTINGS, ...JSON.parse(data) } : { ...DEFAULT_SETTINGS };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  static saveSettings(settings) {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }

  static setInitialBalance(amount) {
    const settings = this.getSettings();
    settings.initialBalance = amount;
    settings.initialBalanceSet = true;
    this.saveSettings(settings);
  }

  // --- Queries ---
  static getTransactionsByDateRange(startDate, endDate) {
    return this.getTransactions().filter((t) => {
      return t.date >= startDate && t.date <= endDate;
    });
  }

  static getTransactionsByMonth(year, month) {
    const start = `${year}-${String(month).padStart(2, '0')}-01`;
    const lastDay = new Date(year, month, 0).getDate();
    const end = `${year}-${String(month).padStart(2, '0')}-${lastDay}`;
    return this.getTransactionsByDateRange(start, end);
  }

  static getTransactionsByYear(year) {
    return this.getTransactionsByDateRange(`${year}-01-01`, `${year}-12-31`);
  }

  // --- Aggregations ---
  static getTotalBalance() {
    const settings = this.getSettings();
    const transactions = this.getTransactions();
    let balance = settings.initialBalance;
    transactions.forEach((t) => {
      balance += t.type === 'income' ? t.amount : -t.amount;
    });
    return balance;
  }

  static getMonthlyExpense(year, month) {
    const txs = this.getTransactionsByMonth(year, month);
    return txs
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
  }

  static getMonthlyIncome(year, month) {
    const txs = this.getTransactionsByMonth(year, month);
    return txs
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
  }

  static getMonthlyStats(year, month) {
    const txs = this.getTransactionsByMonth(year, month);
    const income = txs.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expense = txs.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

    // 按日汇总
    const dailyData = {};
    const lastDay = new Date(year, month, 0).getDate();
    for (let d = 1; d <= lastDay; d++) {
      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      dailyData[dateStr] = { income: 0, expense: 0 };
    }
    txs.forEach((t) => {
      if (dailyData[t.date]) {
        dailyData[t.date][t.type] += t.amount;
      }
    });

    // 按分类汇总
    const categoryData = {};
    txs.filter((t) => t.type === 'expense').forEach((t) => {
      if (!categoryData[t.category]) categoryData[t.category] = 0;
      categoryData[t.category] += t.amount;
    });

    return { income, expense, balance: income - expense, dailyData, categoryData, transactions: txs };
  }

  static getWeeklyStats(startDate) {
    // startDate 是周一的日期字符串
    const start = new Date(startDate);
    const dates = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      dates.push(d.toISOString().slice(0, 10));
    }
    const endDate = dates[6];
    const txs = this.getTransactionsByDateRange(startDate, endDate);

    const income = txs.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expense = txs.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

    const dailyData = {};
    dates.forEach((d) => { dailyData[d] = { income: 0, expense: 0 }; });
    txs.forEach((t) => {
      if (dailyData[t.date]) {
        dailyData[t.date][t.type] += t.amount;
      }
    });

    const categoryData = {};
    txs.filter((t) => t.type === 'expense').forEach((t) => {
      if (!categoryData[t.category]) categoryData[t.category] = 0;
      categoryData[t.category] += t.amount;
    });

    return { income, expense, balance: income - expense, dailyData, categoryData, transactions: txs, dates };
  }

  static getYearlyStats(year) {
    const txs = this.getTransactionsByYear(year);
    const income = txs.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expense = txs.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

    const monthlyData = {};
    for (let m = 1; m <= 12; m++) {
      monthlyData[m] = { income: 0, expense: 0 };
    }
    txs.forEach((t) => {
      const m = parseInt(t.date.split('-')[1]);
      monthlyData[m][t.type] += t.amount;
    });

    const categoryData = {};
    txs.filter((t) => t.type === 'expense').forEach((t) => {
      if (!categoryData[t.category]) categoryData[t.category] = 0;
      categoryData[t.category] += t.amount;
    });

    return { income, expense, balance: income - expense, monthlyData, categoryData, transactions: txs };
  }

  // --- Budget Status ---
  static getBudgetStatus() {
    const settings = this.getSettings();
    const now = new Date();
    const expense = this.getMonthlyExpense(now.getFullYear(), now.getMonth() + 1);
    const budget = settings.monthlyBudget;
    const thresholds = settings.warningThresholds;
    const percent = Math.min((expense / budget) * 100, 100);

    let level = 'safe';
    let message = '';

    if (expense >= thresholds.red) {
      level = 'red';
      message = '💫 预算快用完啦！建议延迟消费，每月存一点点，积少成多，养成储蓄好习惯哦~ 🐷';
    } else if (expense >= thresholds.orange) {
      level = 'orange';
      message = '⚠️ 已经花了不少了，剩余不多，三思而后行哦~ 加油！';
    } else if (expense >= thresholds.yellow) {
      level = 'yellow';
      message = '🌟 已经花了一半啦，后面的日子也要注意控制哦~ ✊';
    } else {
      level = 'safe';
      message = '✨ 花费管理得很好呢，继续加油哦~ (ᐢ·ᴗ·ᐢ)';
    }

    return { expense, budget, percent, level, message, remaining: budget - expense };
  }

  // --- Helpers ---
  static getCategoryInfo(categoryId) {
    const all = [...CATEGORIES.expense, ...CATEGORIES.income];
    return all.find((c) => c.id === categoryId) || { id: categoryId, name: categoryId, icon: '📌' };
  }

  static getWeekMonday(date = new Date()) {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    d.setDate(diff);
    return d.toISOString().slice(0, 10);
  }

  static clearAllData() {
    localStorage.removeItem(STORAGE_KEYS.TRANSACTIONS);
    localStorage.removeItem(STORAGE_KEYS.SETTINGS);
  }
}
