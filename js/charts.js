/* ============================================================
   🌸 图表渲染模块 - Chart.js
   ============================================================ */

// 二次元风格配色
const CHART_COLORS = {
  pink: 'rgba(255, 107, 157, 0.8)',
  pinkLight: 'rgba(255, 107, 157, 0.15)',
  purple: 'rgba(166, 127, 255, 0.8)',
  purpleLight: 'rgba(166, 127, 255, 0.15)',
  mint: 'rgba(52, 211, 153, 0.8)',
  mintLight: 'rgba(52, 211, 153, 0.15)',
  gold: 'rgba(251, 191, 36, 0.8)',
  goldLight: 'rgba(251, 191, 36, 0.15)',
};

// 饼图分类配色
const PIE_COLORS = [
  'rgba(255, 107, 157, 0.85)',
  'rgba(166, 127, 255, 0.85)',
  'rgba(52, 211, 153, 0.85)',
  'rgba(251, 191, 36, 0.85)',
  'rgba(96, 165, 250, 0.85)',
  'rgba(251, 146, 60, 0.85)',
  'rgba(244, 114, 182, 0.85)',
  'rgba(129, 140, 248, 0.85)',
  'rgba(45, 212, 191, 0.85)',
];

// Chart.js 全局配置
Chart.defaults.font.family = "'Noto Sans SC', sans-serif";
Chart.defaults.color = '#8B7090';
Chart.defaults.plugins.legend.labels.usePointStyle = true;
Chart.defaults.plugins.legend.labels.padding = 16;

// 存储当前图表实例，用于销毁重建
const chartInstances = {};

class Charts {
  static destroyChart(id) {
    if (chartInstances[id]) {
      chartInstances[id].destroy();
      delete chartInstances[id];
    }
  }

  // ==================== 周报表 - 柱状图 ====================
  static renderWeeklyChart(canvasId, stats) {
    this.destroyChart(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    const dayNames = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
    const dates = stats.dates;
    const incomeData = dates.map((d) => stats.dailyData[d]?.income || 0);
    const expenseData = dates.map((d) => stats.dailyData[d]?.expense || 0);

    chartInstances[canvasId] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: dayNames,
        datasets: [
          {
            label: '收入 💰',
            data: incomeData,
            backgroundColor: CHART_COLORS.mint,
            borderColor: 'rgba(52, 211, 153, 1)',
            borderWidth: 1,
            borderRadius: 8,
            borderSkipped: false,
          },
          {
            label: '支出 💸',
            data: expenseData,
            backgroundColor: CHART_COLORS.pink,
            borderColor: 'rgba(255, 107, 157, 1)',
            borderWidth: 1,
            borderRadius: 8,
            borderSkipped: false,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top' },
          tooltip: {
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            titleColor: '#4A3548',
            bodyColor: '#4A3548',
            borderColor: 'rgba(255, 183, 210, 0.3)',
            borderWidth: 1,
            cornerRadius: 12,
            padding: 12,
            callbacks: {
              label: (ctx) => `${ctx.dataset.label}: ¥${ctx.parsed.y.toFixed(2)}`,
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
          },
          y: {
            beginAtZero: true,
            grid: { color: 'rgba(255, 183, 210, 0.1)' },
            ticks: {
              callback: (v) => '¥' + v,
            },
          },
        },
      },
    });
  }

  // ==================== 月报表 - 折线图 ====================
  static renderMonthlyChart(canvasId, stats) {
    this.destroyChart(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    const dates = Object.keys(stats.dailyData).sort();
    const labels = dates.map((d) => parseInt(d.split('-')[2]) + '日');
    const incomeData = dates.map((d) => stats.dailyData[d].income);
    const expenseData = dates.map((d) => stats.dailyData[d].expense);

    chartInstances[canvasId] = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: '收入 💰',
            data: incomeData,
            borderColor: 'rgba(52, 211, 153, 1)',
            backgroundColor: CHART_COLORS.mintLight,
            fill: true,
            tension: 0.4,
            pointRadius: 3,
            pointHoverRadius: 6,
            pointBackgroundColor: 'rgba(52, 211, 153, 1)',
            pointBorderColor: '#fff',
            pointBorderWidth: 2,
          },
          {
            label: '支出 💸',
            data: expenseData,
            borderColor: 'rgba(255, 107, 157, 1)',
            backgroundColor: CHART_COLORS.pinkLight,
            fill: true,
            tension: 0.4,
            pointRadius: 3,
            pointHoverRadius: 6,
            pointBackgroundColor: 'rgba(255, 107, 157, 1)',
            pointBorderColor: '#fff',
            pointBorderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top' },
          tooltip: {
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            titleColor: '#4A3548',
            bodyColor: '#4A3548',
            borderColor: 'rgba(255, 183, 210, 0.3)',
            borderWidth: 1,
            cornerRadius: 12,
            padding: 12,
            callbacks: {
              label: (ctx) => `${ctx.dataset.label}: ¥${ctx.parsed.y.toFixed(2)}`,
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: {
              maxTicksLimit: 10,
              font: { size: 10 },
            },
          },
          y: {
            beginAtZero: true,
            grid: { color: 'rgba(255, 183, 210, 0.1)' },
            ticks: {
              callback: (v) => '¥' + v,
            },
          },
        },
      },
    });
  }

  // ==================== 分类饼图 ====================
  static renderCategoryPieChart(canvasId, categoryData) {
    this.destroyChart(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    const entries = Object.entries(categoryData);
    if (entries.length === 0) {
      // 没有数据时不渲染
      return;
    }

    const labels = entries.map(([catId]) => {
      const info = Storage.getCategoryInfo(catId);
      return `${info.icon} ${info.name}`;
    });
    const data = entries.map(([, amount]) => amount);

    chartInstances[canvasId] = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [
          {
            data,
            backgroundColor: PIE_COLORS.slice(0, data.length),
            borderColor: 'rgba(255, 255, 255, 0.8)',
            borderWidth: 3,
            hoverOffset: 8,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '55%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              padding: 12,
              font: { size: 11 },
            },
          },
          tooltip: {
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            titleColor: '#4A3548',
            bodyColor: '#4A3548',
            borderColor: 'rgba(255, 183, 210, 0.3)',
            borderWidth: 1,
            cornerRadius: 12,
            padding: 12,
            callbacks: {
              label: (ctx) => {
                const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
                const pct = ((ctx.parsed / total) * 100).toFixed(1);
                return `¥${ctx.parsed.toFixed(2)} (${pct}%)`;
              },
            },
          },
        },
      },
    });
  }

  // ==================== 年报表 - 柱状图 ====================
  static renderYearlyChart(canvasId, stats) {
    this.destroyChart(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    const months = Array.from({ length: 12 }, (_, i) => (i + 1) + '月');
    const incomeData = Array.from({ length: 12 }, (_, i) => stats.monthlyData[i + 1].income);
    const expenseData = Array.from({ length: 12 }, (_, i) => stats.monthlyData[i + 1].expense);

    chartInstances[canvasId] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: months,
        datasets: [
          {
            label: '收入 💰',
            data: incomeData,
            backgroundColor: CHART_COLORS.mint,
            borderColor: 'rgba(52, 211, 153, 1)',
            borderWidth: 1,
            borderRadius: 6,
            borderSkipped: false,
          },
          {
            label: '支出 💸',
            data: expenseData,
            backgroundColor: CHART_COLORS.pink,
            borderColor: 'rgba(255, 107, 157, 1)',
            borderWidth: 1,
            borderRadius: 6,
            borderSkipped: false,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top' },
          tooltip: {
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            titleColor: '#4A3548',
            bodyColor: '#4A3548',
            borderColor: 'rgba(255, 183, 210, 0.3)',
            borderWidth: 1,
            cornerRadius: 12,
            padding: 12,
            callbacks: {
              label: (ctx) => `${ctx.dataset.label}: ¥${ctx.parsed.y.toFixed(2)}`,
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { font: { size: 11 } },
          },
          y: {
            beginAtZero: true,
            grid: { color: 'rgba(255, 183, 210, 0.1)' },
            ticks: {
              callback: (v) => '¥' + v,
            },
          },
        },
      },
    });
  }
}
