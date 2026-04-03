/* ============================================================
   🌸 主应用逻辑 - SPA路由、UI渲染、事件管理
   ============================================================ */

class App {
  constructor() {
    this.currentPage = 'home';
    this.currentType = 'expense';
    this.selectedCategory = null;
    this.reportTab = 'weekly';
    this.billsFilter = 'all';
    this.init();
  }

  // ==================== 初始化 ====================
  init() {
    this.createSakuraPetals();
    this.createSparkles();
    this.bindNavigation();
    this.renderPage('home');
  }

  // ==================== 樱花花瓣动画 ====================
  createSakuraPetals() {
    const container = document.getElementById('sakuraContainer');
    if (!container) return;

    for (let i = 0; i < 15; i++) {
      const petal = document.createElement('div');
      petal.className = 'sakura-petal';
      const size = 8 + Math.random() * 10;
      petal.style.width = size + 'px';
      petal.style.height = size + 'px';
      petal.style.left = Math.random() * 100 + '%';
      petal.style.animationDuration = 8 + Math.random() * 12 + 's';
      petal.style.animationDelay = Math.random() * 15 + 's';
      container.appendChild(petal);
    }
  }

  // ==================== 星星闪烁 ====================
  createSparkles() {
    for (let i = 0; i < 8; i++) {
      const sparkle = document.createElement('div');
      sparkle.className = 'sparkle';
      sparkle.style.left = Math.random() * 100 + '%';
      sparkle.style.top = Math.random() * 100 + '%';
      sparkle.style.animationDelay = Math.random() * 3 + 's';
      sparkle.style.animationDuration = 2 + Math.random() * 2 + 's';
      document.body.appendChild(sparkle);
    }
  }

  // ==================== 导航 ====================
  bindNavigation() {
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const page = btn.dataset.page;
        this.renderPage(page);
      });
    });
  }

  renderPage(page) {
    this.currentPage = page;

    // 更新导航高亮
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.page === page);
    });

    // 切换页面显示
    document.querySelectorAll('.page').forEach((p) => {
      p.classList.remove('active');
    });

    const content = document.getElementById('mainContent');

    switch (page) {
      case 'home':
        content.innerHTML = this.renderHomePage();
        this.bindHomeEvents();
        break;
      case 'bills':
        content.innerHTML = this.renderBillsPage();
        this.bindBillsEvents();
        break;
      case 'reports':
        content.innerHTML = this.renderReportsPage();
        this.bindReportsEvents();
        break;
      case 'settings':
        content.innerHTML = this.renderSettingsPage();
        this.bindSettingsEvents();
        break;
    }
  }

  // ==================== Toast 通知 ====================
  showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type} show`;
    setTimeout(() => {
      toast.classList.remove('show');
    }, 2500);
  }

  // ==================== 首页渲染 ====================
  renderHomePage() {
    const settings = Storage.getSettings();
    const totalBalance = Storage.getTotalBalance();
    const now = new Date();
    const monthIncome = Storage.getMonthlyIncome(now.getFullYear(), now.getMonth() + 1);
    const monthExpense = Storage.getMonthlyExpense(now.getFullYear(), now.getMonth() + 1);
    const budget = Storage.getBudgetStatus();
    const today = now.toISOString().slice(0, 10);

    let html = '';

    // 初始余额提示（首次使用）
    if (!settings.initialBalanceSet) {
      html += `
        <div class="initial-balance-prompt" id="initialBalancePrompt">
          <div class="prompt-icon">🐱</div>
          <div class="prompt-text">
            欢迎使用零花钱记账本！<br>
            如果你有之前的储蓄余额，可以先添加哦~
          </div>
          <div class="prompt-input-row">
            <input type="number" class="prompt-input" id="initialBalanceInput" 
                   placeholder="¥ 金额" min="0" step="0.01">
            <button class="prompt-btn" id="setInitialBalance">确定</button>
          </div>
          <button class="skip-btn" id="skipInitialBalance">先跳过，以后再说~</button>
        </div>
      `;
    }

    // 余额卡片
    html += `
      <div class="balance-card">
        <div class="balance-label">总余额</div>
        <div class="balance-amount" id="totalBalance">¥ ${totalBalance.toFixed(2)}</div>
        <div class="balance-grid">
          <div class="balance-item">
            <div class="balance-item-label">本月收入</div>
            <div class="balance-item-amount income">+¥${monthIncome.toFixed(2)}</div>
          </div>
          <div class="balance-item">
            <div class="balance-item-label">本月支出</div>
            <div class="balance-item-amount expense">-¥${monthExpense.toFixed(2)}</div>
          </div>
        </div>
      </div>
    `;

    // 预算进度
    html += `
      <div class="budget-card">
        <div class="budget-header">
          <span class="budget-title">🎯 本月预算</span>
          <span class="budget-amount">¥${budget.expense.toFixed(0)} / ¥${budget.budget}</span>
        </div>
        <div class="budget-bar-container">
          <div class="budget-bar ${budget.level === 'safe' ? '' : 'warn-' + budget.level}" 
               style="width: ${budget.percent}%"></div>
        </div>
        <div class="budget-message ${budget.level}">${budget.message}</div>
      </div>
    `;

    // 记账表单
    html += `
      <div class="card">
        <div class="card-title">✏️ 记一笔</div>
        
        <div class="type-toggle">
          <button class="type-btn ${this.currentType === 'expense' ? 'active expense' : ''}" 
                  data-type="expense" id="typeExpense">💸 支出</button>
          <button class="type-btn ${this.currentType === 'income' ? 'active income' : ''}" 
                  data-type="income" id="typeIncome">💰 收入</button>
        </div>

        <div class="form-group">
          <label class="form-label">金额</label>
          <div class="amount-input-wrapper">
            <span class="amount-prefix">¥</span>
            <input type="number" class="form-input amount-input" id="amountInput" 
                   placeholder="0.00" min="0.01" step="0.01" inputmode="decimal">
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">分类</label>
          <div class="category-grid" id="categoryGrid">
            ${this.renderCategoryPills()}
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">备注</label>
          <input type="text" class="form-input" id="noteInput" placeholder="添加备注（选填）">
        </div>

        <div class="form-group">
          <label class="form-label">日期</label>
          <input type="date" class="form-input" id="dateInput" value="${today}">
        </div>

        <button class="btn-submit ${this.currentType === 'expense' ? 'expense-btn' : 'income-btn'}" 
                id="submitBtn">
          ${this.currentType === 'expense' ? '记录支出 💸' : '记录收入 💰'}
        </button>
      </div>
    `;

    // 今日记录
    const todayTx = Storage.getTransactionsByDateRange(today, today);
    if (todayTx.length > 0) {
      html += `
        <div class="card">
          <div class="card-title">📋 今日记录</div>
          ${todayTx.map((t) => this.renderTransactionItem(t)).join('')}
        </div>
      `;
    }

    return html;
  }

  renderCategoryPills() {
    const cats = CATEGORIES[this.currentType];
    return cats.map((cat) => `
      <div class="category-pill ${this.selectedCategory === cat.id ? 'active' : ''}" 
           data-category="${cat.id}">
        <span class="cat-icon">${cat.icon}</span>
        <span>${cat.name}</span>
      </div>
    `).join('');
  }

  renderTransactionItem(t) {
    const info = Storage.getCategoryInfo(t.category);
    const isExpense = t.type === 'expense';
    return `
      <div class="transaction-item" data-id="${t.id}">
        <div class="transaction-icon ${isExpense ? 'expense-icon' : 'income-icon'}">
          ${info.icon}
        </div>
        <div class="transaction-info">
          <div class="transaction-category">${info.name}</div>
          ${t.note ? `<div class="transaction-note">${this.escapeHtml(t.note)}</div>` : ''}
        </div>
        <div class="transaction-amount ${t.type}">
          ${isExpense ? '-' : '+'}¥${t.amount.toFixed(2)}
        </div>
        <button class="transaction-delete" data-id="${t.id}" title="删除">🗑️</button>
      </div>
    `;
  }

  // ==================== 首页事件绑定 ====================
  bindHomeEvents() {
    // 初始余额
    const setBtn = document.getElementById('setInitialBalance');
    if (setBtn) {
      setBtn.addEventListener('click', () => {
        const input = document.getElementById('initialBalanceInput');
        const amount = parseFloat(input.value) || 0;
        Storage.setInitialBalance(amount);
        this.showToast(`已设置初始余额 ¥${amount.toFixed(2)} ✨`);
        this.renderPage('home');
      });
    }

    const skipBtn = document.getElementById('skipInitialBalance');
    if (skipBtn) {
      skipBtn.addEventListener('click', () => {
        Storage.setInitialBalance(0);
        this.renderPage('home');
      });
    }

    // 类型切换
    document.querySelectorAll('.type-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.currentType = btn.dataset.type;
        this.selectedCategory = null;
        this.renderPage('home');
      });
    });

    // 分类选择
    document.querySelectorAll('.category-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        this.selectedCategory = pill.dataset.category;
        document.querySelectorAll('.category-pill').forEach((p) => p.classList.remove('active'));
        pill.classList.add('active');
      });
    });

    // 提交
    const submitBtn = document.getElementById('submitBtn');
    if (submitBtn) {
      submitBtn.addEventListener('click', () => this.handleSubmit());
    }

    // 删除按钮
    document.querySelectorAll('.transaction-delete').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.showConfirmModal('确定要删除这条记录吗？', () => {
          Storage.deleteTransaction(btn.dataset.id);
          this.showToast('已删除 🗑️');
          this.renderPage('home');
        });
      });
    });
  }

  handleSubmit() {
    const amount = parseFloat(document.getElementById('amountInput').value);
    const note = document.getElementById('noteInput').value.trim();
    const date = document.getElementById('dateInput').value;

    if (!amount || amount <= 0) {
      this.showToast('请输入金额哦~ 💕', 'warning');
      return;
    }

    if (!this.selectedCategory) {
      this.showToast('请选择分类哦~ 🏷️', 'warning');
      return;
    }

    if (!date) {
      this.showToast('请选择日期哦~ 📅', 'warning');
      return;
    }

    Storage.addTransaction({
      type: this.currentType,
      amount,
      category: this.selectedCategory,
      note,
      date,
    });

    // 检查预算警告
    if (this.currentType === 'expense') {
      const budget = Storage.getBudgetStatus();
      if (budget.level === 'red') {
        this.showToast('⚠️ 建议延迟消费，养成储蓄好习惯哦~', 'warning');
      } else if (budget.level === 'orange') {
        this.showToast('记录成功！注意控制支出哦~ ⚠️', 'warning');
      } else {
        this.showToast('记录成功！ ✨');
      }
    } else {
      this.showToast('收入已记录！ 💰');
    }

    this.selectedCategory = null;
    this.renderPage('home');
  }

  // ==================== 账单页面 ====================
  renderBillsPage() {
    const transactions = Storage.getTransactions();
    let html = '';

    // 搜索框
    html += `
      <div class="search-wrapper">
        <span class="search-icon">🔍</span>
        <input type="text" class="search-input" id="searchInput" placeholder="搜索备注或分类...">
      </div>
    `;

    // 筛选栏
    html += `
      <div class="filter-bar">
        <button class="filter-chip ${this.billsFilter === 'all' ? 'active' : ''}" data-filter="all">全部</button>
        <button class="filter-chip ${this.billsFilter === 'expense' ? 'active' : ''}" data-filter="expense">支出</button>
        <button class="filter-chip ${this.billsFilter === 'income' ? 'active' : ''}" data-filter="income">收入</button>
      </div>
    `;

    // 筛选交易
    let filtered = transactions;
    if (this.billsFilter !== 'all') {
      filtered = filtered.filter((t) => t.type === this.billsFilter);
    }

    if (filtered.length === 0) {
      html += `
        <div class="empty-state">
          <div class="empty-icon">📝</div>
          <p>还没有记录哦~<br>快去记一笔吧！</p>
        </div>
      `;
    } else {
      // 按日期分组
      const grouped = {};
      filtered.forEach((t) => {
        if (!grouped[t.date]) grouped[t.date] = [];
        grouped[t.date].push(t);
      });

      const sortedDates = Object.keys(grouped).sort((a, b) => b.localeCompare(a));

      sortedDates.forEach((date) => {
        const dayTxs = grouped[date];
        const dayIncome = dayTxs.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
        const dayExpense = dayTxs.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
        const dateObj = new Date(date);
        const weekDay = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][dateObj.getDay()];

        html += `
          <div class="date-group">
            <div class="date-group-header">
              <span>${date} ${weekDay}</span>
              <span class="date-group-total">
                ${dayIncome > 0 ? `<span style="color:var(--income-color)">+${dayIncome.toFixed(2)}</span>` : ''}
                ${dayExpense > 0 ? `<span style="color:var(--expense-color);margin-left:8px">-${dayExpense.toFixed(2)}</span>` : ''}
              </span>
            </div>
            ${dayTxs.map((t) => this.renderTransactionItem(t)).join('')}
          </div>
        `;
      });
    }

    return html;
  }

  bindBillsEvents() {
    // 筛选
    document.querySelectorAll('.filter-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        this.billsFilter = chip.dataset.filter;
        this.renderPage('bills');
      });
    });

    // 搜索
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        document.querySelectorAll('.transaction-item').forEach((item) => {
          const text = item.textContent.toLowerCase();
          item.style.display = text.includes(query) ? 'flex' : 'none';
        });
      });
    }

    // 删除
    document.querySelectorAll('.transaction-delete').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.showConfirmModal('确定要删除这条记录吗？', () => {
          Storage.deleteTransaction(btn.dataset.id);
          this.showToast('已删除 🗑️');
          this.renderPage('bills');
        });
      });
    });
  }

  // ==================== 报表页面 ====================
  renderReportsPage() {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;

    let html = '';

    // 报表标签页
    html += `
      <div class="report-tabs">
        <button class="report-tab ${this.reportTab === 'weekly' ? 'active' : ''}" data-tab="weekly">📅 本周</button>
        <button class="report-tab ${this.reportTab === 'monthly' ? 'active' : ''}" data-tab="monthly">📆 本月</button>
        <button class="report-tab ${this.reportTab === 'yearly' ? 'active' : ''}" data-tab="yearly">📊 本年</button>
      </div>
    `;

    if (this.reportTab === 'weekly') {
      html += this.renderWeeklyReport();
    } else if (this.reportTab === 'monthly') {
      html += this.renderMonthlyReport(year, month);
    } else {
      html += this.renderYearlyReport(year);
    }

    return html;
  }

  renderWeeklyReport() {
    const monday = Storage.getWeekMonday();
    const stats = Storage.getWeeklyStats(monday);

    return `
      <div class="report-summary">
        <div class="report-stat">
          <div class="report-stat-label">收入</div>
          <div class="report-stat-value income">¥${stats.income.toFixed(2)}</div>
        </div>
        <div class="report-stat">
          <div class="report-stat-label">支出</div>
          <div class="report-stat-value expense">¥${stats.expense.toFixed(2)}</div>
        </div>
        <div class="report-stat">
          <div class="report-stat-label">结余</div>
          <div class="report-stat-value balance">¥${stats.balance.toFixed(2)}</div>
        </div>
      </div>
      
      <div class="chart-container">
        <div class="card-title">📊 每日收支</div>
        <div class="chart-wrapper" style="height: 240px;">
          <canvas id="weeklyBarChart"></canvas>
        </div>
      </div>

      ${Object.keys(stats.categoryData).length > 0 ? `
      <div class="chart-container">
        <div class="card-title">🎯 支出分类</div>
        <div class="chart-wrapper" style="height: 260px;">
          <canvas id="weeklyPieChart"></canvas>
        </div>
      </div>
      ` : ''}

      <button class="btn-export" id="exportWeekly">
        📥 导出周报表 (Excel)
      </button>
    `;
  }

  renderMonthlyReport(year, month) {
    const stats = Storage.getMonthlyStats(year, month);

    return `
      <div class="report-summary">
        <div class="report-stat">
          <div class="report-stat-label">收入</div>
          <div class="report-stat-value income">¥${stats.income.toFixed(2)}</div>
        </div>
        <div class="report-stat">
          <div class="report-stat-label">支出</div>
          <div class="report-stat-value expense">¥${stats.expense.toFixed(2)}</div>
        </div>
        <div class="report-stat">
          <div class="report-stat-label">结余</div>
          <div class="report-stat-value balance">¥${stats.balance.toFixed(2)}</div>
        </div>
      </div>
      
      <div class="chart-container">
        <div class="card-title">📈 每日收支趋势</div>
        <div class="chart-wrapper" style="height: 240px;">
          <canvas id="monthlyLineChart"></canvas>
        </div>
      </div>

      ${Object.keys(stats.categoryData).length > 0 ? `
      <div class="chart-container">
        <div class="card-title">🎯 支出分类</div>
        <div class="chart-wrapper" style="height: 260px;">
          <canvas id="monthlyPieChart"></canvas>
        </div>
      </div>
      ` : ''}

      <button class="btn-export" id="exportMonthly">
        📥 导出月报表 (Excel)
      </button>
    `;
  }

  renderYearlyReport(year) {
    const stats = Storage.getYearlyStats(year);

    return `
      <div class="report-summary">
        <div class="report-stat">
          <div class="report-stat-label">全年收入</div>
          <div class="report-stat-value income">¥${stats.income.toFixed(2)}</div>
        </div>
        <div class="report-stat">
          <div class="report-stat-label">全年支出</div>
          <div class="report-stat-value expense">¥${stats.expense.toFixed(2)}</div>
        </div>
        <div class="report-stat">
          <div class="report-stat-label">全年结余</div>
          <div class="report-stat-value balance">¥${stats.balance.toFixed(2)}</div>
        </div>
      </div>
      
      <div class="chart-container">
        <div class="card-title">📊 月度收支</div>
        <div class="chart-wrapper" style="height: 260px;">
          <canvas id="yearlyBarChart"></canvas>
        </div>
      </div>

      ${Object.keys(stats.categoryData).length > 0 ? `
      <div class="chart-container">
        <div class="card-title">🎯 支出分类</div>
        <div class="chart-wrapper" style="height: 260px;">
          <canvas id="yearlyPieChart"></canvas>
        </div>
      </div>
      ` : ''}

      <button class="btn-export" id="exportYearly">
        📥 导出年报表 (Excel)
      </button>
    `;
  }

  bindReportsEvents() {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;

    // Tab 切换
    document.querySelectorAll('.report-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        this.reportTab = tab.dataset.tab;
        this.renderPage('reports');
      });
    });

    // 延迟渲染图表（等待 DOM 就绪）
    requestAnimationFrame(() => {
      if (this.reportTab === 'weekly') {
        const monday = Storage.getWeekMonday();
        const stats = Storage.getWeeklyStats(monday);
        Charts.renderWeeklyChart('weeklyBarChart', stats);
        if (Object.keys(stats.categoryData).length > 0) {
          Charts.renderCategoryPieChart('weeklyPieChart', stats.categoryData);
        }
      } else if (this.reportTab === 'monthly') {
        const stats = Storage.getMonthlyStats(year, month);
        Charts.renderMonthlyChart('monthlyLineChart', stats);
        if (Object.keys(stats.categoryData).length > 0) {
          Charts.renderCategoryPieChart('monthlyPieChart', stats.categoryData);
        }
      } else {
        const stats = Storage.getYearlyStats(year);
        Charts.renderYearlyChart('yearlyBarChart', stats);
        if (Object.keys(stats.categoryData).length > 0) {
          Charts.renderCategoryPieChart('yearlyPieChart', stats.categoryData);
        }
      }
    });

    // 导出按钮
    const exportWeekly = document.getElementById('exportWeekly');
    if (exportWeekly) {
      exportWeekly.addEventListener('click', () => {
        const monday = Storage.getWeekMonday();
        ExcelExport.exportWeekly(monday);
        this.showToast('周报表已导出！📥');
      });
    }

    const exportMonthly = document.getElementById('exportMonthly');
    if (exportMonthly) {
      exportMonthly.addEventListener('click', () => {
        ExcelExport.exportMonthly(year, month);
        this.showToast('月报表已导出！📥');
      });
    }

    const exportYearly = document.getElementById('exportYearly');
    if (exportYearly) {
      exportYearly.addEventListener('click', () => {
        ExcelExport.exportYearly(year);
        this.showToast('年报表已导出！📥');
      });
    }
  }

  // ==================== 设置页面 ====================
  renderSettingsPage() {
    const settings = Storage.getSettings();

    return `
      <div class="card">
        <div class="card-title">🎀 预算设置</div>
        
        <div class="setting-item">
          <div>
            <div class="setting-label">每月零花钱</div>
            <div class="setting-desc">每月固定零花钱收入</div>
          </div>
          <input type="number" class="setting-input" id="settingBudget" 
                 value="${settings.monthlyBudget}" min="0" step="10">
        </div>

        <div class="setting-item">
          <div>
            <div class="setting-label">前期结余</div>
            <div class="setting-desc">开始记账前的储蓄余额</div>
          </div>
          <input type="number" class="setting-input" id="settingInitialBalance" 
                 value="${settings.initialBalance}" min="0" step="1">
        </div>
      </div>

      <div class="card">
        <div class="card-title">⚡ 提醒阈值</div>
        
        <div class="setting-item">
          <div>
            <div class="setting-label">🌟 温馨提醒</div>
            <div class="setting-desc">支出达到此金额时温馨提醒</div>
          </div>
          <input type="number" class="setting-input" id="settingYellow" 
                 value="${settings.warningThresholds.yellow}" min="0" step="10">
        </div>

        <div class="setting-item">
          <div>
            <div class="setting-label">⚠️ 注意警告</div>
            <div class="setting-desc">支出达到此金额时提示注意</div>
          </div>
          <input type="number" class="setting-input" id="settingOrange" 
                 value="${settings.warningThresholds.orange}" min="0" step="10">
        </div>

        <div class="setting-item">
          <div>
            <div class="setting-label">🚨 延迟消费</div>
            <div class="setting-desc">超过此金额建议延迟消费</div>
          </div>
          <input type="number" class="setting-input" id="settingRed" 
                 value="${settings.warningThresholds.red}" min="0" step="10">
        </div>

        <button class="btn-save-settings" id="saveSettings">💾 保存设置</button>
      </div>

      <div class="card">
        <div class="card-title">🔧 数据管理</div>
        <button class="btn-danger" id="clearAllData">🗑️ 清除所有数据</button>
      </div>
    `;
  }

  bindSettingsEvents() {
    const saveBtn = document.getElementById('saveSettings');
    if (saveBtn) {
      saveBtn.addEventListener('click', () => {
        const budget = parseFloat(document.getElementById('settingBudget').value) || 300;
        const initialBalance = parseFloat(document.getElementById('settingInitialBalance').value) || 0;
        const yellow = parseFloat(document.getElementById('settingYellow').value) || 150;
        const orange = parseFloat(document.getElementById('settingOrange').value) || 200;
        const red = parseFloat(document.getElementById('settingRed').value) || 250;

        Storage.saveSettings({
          monthlyBudget: budget,
          initialBalance,
          initialBalanceSet: true,
          warningThresholds: { yellow, orange, red },
        });

        this.showToast('设置已保存！ ✨');
      });
    }

    const clearBtn = document.getElementById('clearAllData');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        this.showConfirmModal(
          '⚠️ 确定要清除所有数据吗？\n这个操作不可恢复！',
          () => {
            Storage.clearAllData();
            this.showToast('数据已清除 🗑️');
            this.renderPage('home');
          }
        );
      });
    }
  }

  // ==================== 确认弹窗 ====================
  showConfirmModal(message, onConfirm) {
    const overlay = document.getElementById('modalOverlay');
    const modalText = document.getElementById('modalText');
    const confirmBtn = document.getElementById('modalConfirm');
    const cancelBtn = document.getElementById('modalCancel');

    modalText.textContent = message;
    overlay.classList.add('show');

    const handleConfirm = () => {
      overlay.classList.remove('show');
      confirmBtn.removeEventListener('click', handleConfirm);
      cancelBtn.removeEventListener('click', handleCancel);
      onConfirm();
    };

    const handleCancel = () => {
      overlay.classList.remove('show');
      confirmBtn.removeEventListener('click', handleConfirm);
      cancelBtn.removeEventListener('click', handleCancel);
    };

    confirmBtn.addEventListener('click', handleConfirm);
    cancelBtn.addEventListener('click', handleCancel);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) handleCancel();
    });
  }

  // ==================== 工具方法 ====================
  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

// ==================== 启动应用 ====================
document.addEventListener('DOMContentLoaded', () => {
  window.app = new App();
});
