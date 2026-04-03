# 零花钱记账管理 App 🌸

为你高中女儿设计的二次元风格零花钱记账 App，纯前端实现，数据存储在浏览器 localStorage 中。

## 技术方案

| 项目 | 选择 | 理由 |
|------|------|------|
| 框架 | 纯 HTML + CSS + JS | 简单直接，无需构建工具 |
| 数据存储 | localStorage | 纯前端，无需后端服务器 |
| 图表 | Chart.js (CDN) | 轻量、美观的图表库 |
| Excel 导出 | SheetJS/xlsx (CDN) | 浏览器端生成 .xlsx 文件 |
| 字体 | Google Fonts (ZCOOL QingKe HuangYou) | 可爱中文字体 |
| 图标 | 内联 SVG + Emoji | 零依赖 |

## 设计风格

- **配色**：樱花粉 + 薰衣草紫 + 薄荷绿的柔和渐变
- **元素**：圆角卡片、毛玻璃效果(glassmorphism)、浮动樱花动画
- **字体**：可爱手写风中文字体
- **动画**：按钮悬停弹跳、卡片滑入、数字跳动
- **装饰**：二次元表情 emoji、星星闪烁、猫咪图标

## 功能模块

### 1. 记账页面（首页）
- 快速记录收入/支出
- 金额输入、分类选择（餐饮🍜、零食🍡、文具📚、交通🚌、娱乐🎮、礼物🎁、其他✨）
- 备注输入
- 日期选择（默认今天）
- 当日收支摘要

### 2. 账单列表页
- 按日期分组显示所有记录
- 支持删除记录
- 搜索/筛选功能

### 3. 报表统计页
- **周报表**：本周每日收支柱状图
- **月报表**：本月每日收支趋势折线图 + 分类饼图
- **年报表**：每月收支汇总柱状图
- 一键导出为 Excel (.xlsx) 文件下载

## 文件结构

```
/Users/wilson/Ai-test/
├── index.html          # 主页面（SPA 单页应用）
├── css/
│   └── style.css       # 所有样式
└── js/
    ├── app.js           # 主应用逻辑、路由
    ├── storage.js       # localStorage 数据管理
    ├── charts.js        # 图表渲染
    └── export.js        # Excel 导出
```

## User Review Required

> [!IMPORTANT]
> 数据存储在浏览器 localStorage 中，如果清除浏览器数据会丢失。如果需要跨设备同步或持久化存储，需要加后端（但这会大幅增加复杂度）。

> [!NOTE]
> App 将作为单页应用(SPA)运行，用 `python -m http.server` 或 VS Code Live Server 即可本地使用。

## Open Questions

1. **货币单位**：默认用人民币 ¥，可以吗？
2. **预算功能**：需要设置每月预算上限并提醒吗？
3. **数据导入**：需要从 Excel 导入历史数据的功能吗？

## Verification Plan

### Automated Tests
- 在浏览器中打开测试所有功能
- 验证 Excel 导出文件可以用 Excel/WPS 打开

### Manual Verification
- 截图展示 UI 效果
- 测试记账、查看报表、导出 Excel 的完整流程
