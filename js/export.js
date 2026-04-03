/* ============================================================
   🌸 Excel 导出模块 - SheetJS
   ============================================================ */

class ExcelExport {
  // 通用下载方法
  static download(workbook, filename) {
    XLSX.writeFile(workbook, filename);
  }

  // 设置列宽
  static setColumnWidths(worksheet, widths) {
    worksheet['!cols'] = widths.map((w) => ({ wch: w }));
  }

  // ==================== 导出周报表 ====================
  static exportWeekly(startDate) {
    const stats = Storage.getWeeklyStats(startDate);
    const wb = XLSX.utils.book_new();

    // Sheet 1: 周收支明细
    const detailRows = [['日期', '类型', '分类', '金额(¥)', '备注']];
    stats.transactions
      .sort((a, b) => a.date.localeCompare(b.date))
      .forEach((t) => {
        const info = Storage.getCategoryInfo(t.category);
        detailRows.push([
          t.date,
          t.type === 'income' ? '收入' : '支出',
          info.name,
          t.type === 'income' ? t.amount : -t.amount,
          t.note || '',
        ]);
      });

    // 汇总行
    detailRows.push([]);
    detailRows.push(['', '', '总收入', stats.income, '']);
    detailRows.push(['', '', '总支出', -stats.expense, '']);
    detailRows.push(['', '', '结余', stats.balance, '']);

    const ws1 = XLSX.utils.aoa_to_sheet(detailRows);
    this.setColumnWidths(ws1, [12, 8, 10, 12, 20]);
    XLSX.utils.book_append_sheet(wb, ws1, '收支明细');

    // Sheet 2: 每日汇总
    const dailyRows = [['日期', '收入(¥)', '支出(¥)', '净收入(¥)']];
    const dayNames = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
    stats.dates.forEach((d, i) => {
      const day = stats.dailyData[d];
      dailyRows.push([
        `${d} (${dayNames[i]})`,
        day.income,
        day.expense,
        day.income - day.expense,
      ]);
    });
    dailyRows.push([]);
    dailyRows.push(['合计', stats.income, stats.expense, stats.balance]);

    const ws2 = XLSX.utils.aoa_to_sheet(dailyRows);
    this.setColumnWidths(ws2, [18, 12, 12, 12]);
    XLSX.utils.book_append_sheet(wb, ws2, '每日汇总');

    // Sheet 3: 分类汇总
    const catRows = [['分类', '支出金额(¥)', '占比(%)']];
    Object.entries(stats.categoryData).forEach(([catId, amount]) => {
      const info = Storage.getCategoryInfo(catId);
      const pct = stats.expense > 0 ? ((amount / stats.expense) * 100).toFixed(1) : '0';
      catRows.push([info.name, amount, pct + '%']);
    });

    const ws3 = XLSX.utils.aoa_to_sheet(catRows);
    this.setColumnWidths(ws3, [12, 14, 10]);
    XLSX.utils.book_append_sheet(wb, ws3, '分类汇总');

    const endDate = stats.dates[6];
    this.download(wb, `周报表_${startDate}_${endDate}.xlsx`);
  }

  // ==================== 导出月报表 ====================
  static exportMonthly(year, month) {
    const stats = Storage.getMonthlyStats(year, month);
    const wb = XLSX.utils.book_new();
    const monthStr = `${year}年${month}月`;

    // Sheet 1: 收支明细
    const detailRows = [[`${monthStr} 收支明细`], ['日期', '类型', '分类', '金额(¥)', '备注']];
    stats.transactions
      .sort((a, b) => a.date.localeCompare(b.date))
      .forEach((t) => {
        const info = Storage.getCategoryInfo(t.category);
        detailRows.push([
          t.date,
          t.type === 'income' ? '收入' : '支出',
          info.name,
          t.type === 'income' ? t.amount : -t.amount,
          t.note || '',
        ]);
      });

    detailRows.push([]);
    detailRows.push(['', '', '总收入', stats.income, '']);
    detailRows.push(['', '', '总支出', -stats.expense, '']);
    detailRows.push(['', '', '结余', stats.balance, '']);

    const ws1 = XLSX.utils.aoa_to_sheet(detailRows);
    this.setColumnWidths(ws1, [12, 8, 10, 12, 20]);
    XLSX.utils.book_append_sheet(wb, ws1, '收支明细');

    // Sheet 2: 每日汇总
    const dailyRows = [[`${monthStr} 每日汇总`], ['日期', '收入(¥)', '支出(¥)', '净收入(¥)']];
    Object.keys(stats.dailyData).sort().forEach((d) => {
      const day = stats.dailyData[d];
      if (day.income > 0 || day.expense > 0) {
        dailyRows.push([d, day.income, day.expense, day.income - day.expense]);
      }
    });
    dailyRows.push([]);
    dailyRows.push(['合计', stats.income, stats.expense, stats.balance]);

    const ws2 = XLSX.utils.aoa_to_sheet(dailyRows);
    this.setColumnWidths(ws2, [12, 12, 12, 12]);
    XLSX.utils.book_append_sheet(wb, ws2, '每日汇总');

    // Sheet 3: 分类汇总
    const catRows = [[`${monthStr} 分类汇总`], ['分类', '支出金额(¥)', '占比(%)']];
    Object.entries(stats.categoryData)
      .sort(([, a], [, b]) => b - a)
      .forEach(([catId, amount]) => {
        const info = Storage.getCategoryInfo(catId);
        const pct = stats.expense > 0 ? ((amount / stats.expense) * 100).toFixed(1) : '0';
        catRows.push([info.name, amount, pct + '%']);
      });

    const ws3 = XLSX.utils.aoa_to_sheet(catRows);
    this.setColumnWidths(ws3, [12, 14, 10]);
    XLSX.utils.book_append_sheet(wb, ws3, '分类汇总');

    this.download(wb, `月报表_${year}年${String(month).padStart(2, '0')}月.xlsx`);
  }

  // ==================== 导出年报表 ====================
  static exportYearly(year) {
    const stats = Storage.getYearlyStats(year);
    const wb = XLSX.utils.book_new();

    // Sheet 1: 月度汇总
    const monthRows = [[`${year}年 月度收支汇总`], ['月份', '收入(¥)', '支出(¥)', '净收入(¥)']];
    for (let m = 1; m <= 12; m++) {
      const data = stats.monthlyData[m];
      monthRows.push([`${m}月`, data.income, data.expense, data.income - data.expense]);
    }
    monthRows.push([]);
    monthRows.push(['全年合计', stats.income, stats.expense, stats.balance]);

    const ws1 = XLSX.utils.aoa_to_sheet(monthRows);
    this.setColumnWidths(ws1, [10, 12, 12, 12]);
    XLSX.utils.book_append_sheet(wb, ws1, '月度汇总');

    // Sheet 2: 分类汇总
    const catRows = [[`${year}年 支出分类汇总`], ['分类', '支出金额(¥)', '占比(%)']];
    Object.entries(stats.categoryData)
      .sort(([, a], [, b]) => b - a)
      .forEach(([catId, amount]) => {
        const info = Storage.getCategoryInfo(catId);
        const pct = stats.expense > 0 ? ((amount / stats.expense) * 100).toFixed(1) : '0';
        catRows.push([info.name, amount, pct + '%']);
      });
    catRows.push([]);
    catRows.push(['合计', stats.expense, '100%']);

    const ws2 = XLSX.utils.aoa_to_sheet(catRows);
    this.setColumnWidths(ws2, [12, 14, 10]);
    XLSX.utils.book_append_sheet(wb, ws2, '分类汇总');

    // Sheet 3: 全部明细
    const detailRows = [[`${year}年 收支明细`], ['日期', '类型', '分类', '金额(¥)', '备注']];
    stats.transactions
      .sort((a, b) => a.date.localeCompare(b.date))
      .forEach((t) => {
        const info = Storage.getCategoryInfo(t.category);
        detailRows.push([
          t.date,
          t.type === 'income' ? '收入' : '支出',
          info.name,
          t.type === 'income' ? t.amount : -t.amount,
          t.note || '',
        ]);
      });

    const ws3 = XLSX.utils.aoa_to_sheet(detailRows);
    this.setColumnWidths(ws3, [12, 8, 10, 12, 20]);
    XLSX.utils.book_append_sheet(wb, ws3, '收支明细');

    this.download(wb, `年报表_${year}年.xlsx`);
  }
}
