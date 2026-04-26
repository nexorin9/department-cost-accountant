import { Command } from 'commander';
import chalk from 'chalk';
import figlet from 'figlet';
import { loadDepartments, loadCases } from '../loaders';
import { loadDRGBenchmarks, loadDepartmentBenchmarks, loadCostConfig } from '../loaders';
import { allocateOverhead } from '../engines/overheadAllocator';
import { runActivityBasedCosting } from '../engines/costingEngine';
import { compareWithDRGBenchmark, compareWithDeptBenchmark } from '../engines/benchmarkComparator';
import { generateHTMLReport, ReportData } from '../reporters/htmlReporter';
import { exportCaseCostsToCSV, exportDRGDiffsToCSV, exportDeptDiffsToCSV } from '../reporters/csvExporter';
import * as path from 'path';

export function createCLI(): Command {
  const program = new Command();

  program
    .name('department-cost-accountant')
    .description('科室病种作业成本核算与标杆对比系统')
    .version('1.0.0');

  program
    .command('analyze')
    .description('执行完整成本核算与标杆对比分析')
    .requiredOption('-d, --data <dir>', '数据目录路径')
    .requiredOption('-c, --config <dir>', '配置文件目录路径')
    .option('-o, --output <dir>', '输出目录路径', './output')
    .option('-f, --format <format>', '报告格式 (html|csv|all)', 'all')
    .action(async (opts) => {
      console.log(chalk.cyan('\n' + figlet.textSync('Cost Accountant', { font: 'Small' })));
      console.log(chalk.cyan('科室病种作业成本核算与标杆对比系统 v1.0.0\n'));

      try {
        // Load data
        console.log(chalk.yellow('[*] 加载科室数据...'));
        const departments = await loadDepartments(opts.data);
        console.log(chalk.green(`    加载 ${departments.length} 个科室`));

        console.log(chalk.yellow('[*] 加载病例数据...'));
        const cases = await loadCases(opts.data);
        console.log(chalk.green(`    加载 ${cases.length} 条病例`));

        console.log(chalk.yellow('[*] 加载成本配置...'));
        const costConfig = loadCostConfig(opts.config);
        console.log(chalk.green(`    间接成本池: ¥${costConfig.indirectCostPool.toLocaleString()}`));

        console.log(chalk.yellow('[*] 加载标杆数据...'));
        const drgBenchmarks = await loadDRGBenchmarks(opts.data);
        const deptBenchmarks = await loadDepartmentBenchmarks(opts.data);
        console.log(chalk.green(`    DRG标杆: ${drgBenchmarks.length} 条, 科室标杆: ${deptBenchmarks.length} 条`));

        // Run costing
        console.log(chalk.yellow('[*] 执行间接成本分摊...'));
        const overheadAllocations = allocateOverhead(departments, costConfig);

        console.log(chalk.yellow('[*] 执行作业成本法核算...'));
        const { caseResults, deptSummaries } = runActivityBasedCosting(cases, departments, overheadAllocations);
        console.log(chalk.green(`    核算完成: ${caseResults.length} 条病例, ${deptSummaries.length} 个科室`));

        // Compare
        console.log(chalk.yellow('[*] 执行标杆对比...'));
        const drgDiffs = compareWithDRGBenchmark(caseResults, drgBenchmarks);
        const deptDiffs = compareWithDeptBenchmark(deptSummaries, deptBenchmarks);
        const aboveCount = deptDiffs.filter(d => d.direction === 'above').length;
        const belowCount = deptDiffs.filter(d => d.direction === 'below').length;
        console.log(chalk.green(`    高于标杆: ${aboveCount} 个科室, 低于标杆: ${belowCount} 个科室`));

        // Generate reports
        const reportData: ReportData = {
          deptSummaries, drgDiffs, deptDiffs,
          totalCases: cases.length,
          totalDepartments: departments.length,
          aboveBenchmarkCount: aboveCount,
          belowBenchmarkCount: belowCount,
          generatedAt: new Date().toLocaleString('zh-CN'),
        };

        if (opts.format === 'html' || opts.format === 'all') {
          const htmlPath = path.join(opts.output, 'cost_report.html');
          generateHTMLReport(reportData, htmlPath);
          console.log(chalk.green(`    HTML报告: ${htmlPath}`));
        }

        if (opts.format === 'csv' || opts.format === 'all') {
          exportCaseCostsToCSV(caseResults, path.join(opts.output, 'case_costs.csv'));
          exportDRGDiffsToCSV(drgDiffs, path.join(opts.output, 'drg_diffs.csv'));
          exportDeptDiffsToCSV(deptDiffs, path.join(opts.output, 'dept_diffs.csv'));
          console.log(chalk.green(`    CSV报告已导出到: ${opts.output}`));
        }

        console.log(chalk.cyan('\n✓ 分析完成！\n'));
      } catch (err) {
        console.error(chalk.red('\n✗ 错误:'), (err as Error).message);
        process.exit(1);
      }
    });

  program
    .command('benchmark')
    .description('查看当前标杆数据')
    .requiredOption('-d, --data <dir>', '数据目录路径')
    .action(async (opts) => {
      const benchmarks = await loadDRGBenchmarks(opts.data);
      console.log(chalk.yellow('\n[*] DRG 标杆数据:\n'));
      benchmarks.forEach(b => {
        console.log(`  ${b.drgCode} ${b.drgName}: ¥${b.avgCost.toLocaleString()} (平均住院${b.avgLOS}天) [${b.source}]`);
      });
    });

  return program;
}