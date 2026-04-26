import * as fs from 'fs';
import * as path from 'path';

// Ensure output directory exists before writing
function ensureDir(dirPath: string): void {
  const dir = path.dirname(dirPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}
import { DRGCostDiff, DeptCostDiff } from '../engines/benchmarkComparator';
import { DeptCostSummary } from '../engines/costingEngine';

export interface ReportData {
  deptSummaries: DeptCostSummary[];
  drgDiffs: DRGCostDiff[];
  deptDiffs: DeptCostDiff[];
  totalCases: number;
  totalDepartments: number;
  aboveBenchmarkCount: number;
  belowBenchmarkCount: number;
  generatedAt: string;
}

export function generateHTMLReport(data: ReportData, outputPath: string): void {
  const aboveDepts = data.deptDiffs.filter(d => d.direction === 'above');
  const belowDepts = data.deptDiffs.filter(d => d.direction === 'below');

  const drgRows = data.drgDiffs.map(d => {
    const color = d.direction === 'above' ? '#ffcccc' : d.direction === 'below' ? '#ccffcc' : '#f5f5f5';
    return `<tr style="background:${color}">
      <td>${d.drgCode}</td>
      <td>${d.drgName}</td>
      <td>${d.caseCount}</td>
      <td>¥${d.localAvgCost.toLocaleString()}</td>
      <td>¥${d.benchmarkCost.toLocaleString()}</td>
      <td>¥${d.absoluteDiff > 0 ? '+' : ''}${d.absoluteDiff.toLocaleString()}</td>
      <td style="color:${d.relativeDiffPct > 0 ? 'red' : 'green'}">${d.relativeDiffPct > 0 ? '+' : ''}${d.relativeDiffPct}%</td>
      <td>${d.primaryCostDriver === 'labor' ? '人工' : d.primaryCostDriver === 'material' ? '材料' : d.primaryCostDriver === 'equipment' ? '设备' : '间接'}&uarr;</td>
    </tr>`;
  }).join('\n');

  const deptRows = data.deptDiffs.map(d => {
    const color = d.direction === 'above' ? '#ffcccc' : d.direction === 'below' ? '#ccffcc' : '#f5f5f5';
    return `<tr style="background:${color}">
      <td>${d.departmentId}</td>
      <td>${d.departmentName}</td>
      <td>${d.caseCount}</td>
      <td>¥${d.localAvgCostPerCase.toLocaleString()}</td>
      <td>¥${d.benchmarkCostPerCase.toLocaleString()}</td>
      <td>¥${d.absoluteDiff > 0 ? '+' : ''}${d.absoluteDiff.toLocaleString()}</td>
      <td style="color:${d.relativeDiffPct > 0 ? 'red' : 'green'}">${d.relativeDiffPct > 0 ? '+' : ''}${d.relativeDiffPct}%</td>
      <td>${d.direction === 'above' ? '&#x25B2; 高于' : d.direction === 'below' ? '&#x25BC; 低于' : '&#x25CB; 持平'}</td>
    </tr>`;
  }).join('\n');

  const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<title>科室病种作业成本核算与标杆对比报告</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 2rem; background: #f8f9fa; }
  .header { background: linear-gradient(135deg, #1a5276, #2874a6); color: white; padding: 2rem; border-radius: 8px; margin-bottom: 2rem; }
  .header h1 { margin: 0 0 0.5rem 0; font-size: 1.8rem; }
  .summary-cards { display: flex; gap: 1rem; margin-bottom: 2rem; flex-wrap: wrap; }
  .card { background: white; border-radius: 8px; padding: 1.5rem; flex: 1; min-width: 200px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
  .card h3 { margin: 0 0 0.5rem 0; color: #666; font-size: 0.9rem; text-transform: uppercase; }
  .card .value { font-size: 2rem; font-weight: bold; color: #1a5276; }
  .card.above .value { color: #c0392b; }
  .card.below .value { color: #27ae60; }
  .section { background: white; border-radius: 8px; padding: 1.5rem; margin-bottom: 1.5rem; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
  .section h2 { margin: 0 0 1rem 0; color: #1a5276; border-bottom: 2px solid #2874a6; padding-bottom: 0.5rem; }
  table { width: 100%; border-collapse: collapse; margin-top: 1rem; }
  th { background: #2874a6; color: white; padding: 0.75rem; text-align: left; font-weight: 600; }
  td { padding: 0.6rem 0.75rem; border-bottom: 1px solid #e0e0e0; }
  tr:hover { background: #f0f8ff; }
  .legend { display: flex; gap: 1rem; margin-top: 1rem; font-size: 0.85rem; }
  .legend span { display: flex; align-items: center; gap: 0.3rem; }
  .legend .swatch { width: 16px; height: 16px; border-radius: 3px; }
  .footer { text-align: center; color: #888; margin-top: 2rem; font-size: 0.85rem; }
</style>
</head>
<body>
<div class="header">
  <h1>&#x1F4CA; 科室病种作业成本核算与标杆对比报告</h1>
  <p>生成时间：${data.generatedAt} &nbsp;|&nbsp; ${data.totalDepartments} 个科室 &nbsp;|&nbsp; ${data.totalCases} 个病例</p>
</div>

<div class="summary-cards">
  <div class="card">
    <h3>高于标杆科室数</h3>
    <div class="value above">${aboveDepts.length}</div>
  </div>
  <div class="card">
    <h3>低于标杆科室数</h3>
    <div class="value below">${belowDepts.length}</div>
  </div>
  <div class="card">
    <h3>分析病种数</h3>
    <div class="value">${data.drgDiffs.length}</div>
  </div>
  <div class="card">
    <h3>标杆来源</h3>
    <div class="value" style="font-size:1rem">国家卫健委 DRG 绩效评价</div>
  </div>
</div>

<div class="section">
  <h2>&#x1F4C8; 科室级别成本对比</h2>
  <table>
    <thead><tr>
      <th>科室编号</th><th>科室名称</th><th>病例数</th>
      <th>本院例均成本</th><th>标杆例均成本</th>
      <th>绝对差异</th><th>相对差异</th><th>状态</th>
    </tr></thead>
    <tbody>${deptRows}</tbody>
  </table>
  <div class="legend">
    <span><span class="swatch" style="background:#ffcccc"></span>高于标杆（建议核查）</span>
    <span><span class="swatch" style="background:#ccffcc"></span>低于标杆（成本优势）</span>
    <span><span class="swatch" style="background:#f5f5f5"></span>基本持平</span>
  </div>
</div>

<div class="section">
  <h2>&#x1F4CA; 病种级别成本对比（DRG）</h2>
  <table>
    <thead><tr>
      <th>DRG编码</th><th>病种名称</th><th>病例数</th>
      <th>本院例均成本</th><th>标杆组均费用</th>
      <th>绝对差异</th><th>相对差异</th><th>主要成本动因</th>
    </tr></thead>
    <tbody>${drgRows}</tbody>
  </table>
</div>

<div class="footer">
  <p>本报告由 department-cost-accountant 自动生成 &nbsp;|&nbsp; 仅供内部管理参考</p>
</div>
</body>
</html>`;

  ensureDir(outputPath);
  fs.writeFileSync(outputPath, html, 'utf-8');
  console.log(`HTML report written to: ${outputPath}`);
}
