# 科室病种作业成本核算与标杆对比系统

## 项目背景

在公立医院绩效考核和 DRG/DIP 付费改革背景下，各科室的真实成本核算成为医院管理的核心需求。传统成本核算往往停留在「科室总收入」层面，无法分解到「每个病种消耗了多少资源」。本工具基于**作业成本法（Activity-Based Costing, ABC）**，将医院间接成本（管理费用、设备折旧、水电能耗等）按科学规则分摊到各科室各病种，并与国家卫健委发布的 DRG 绩效评价数据进行对标，帮助医院管理者快速识别「哪些科室、哪些病种」成本高于行业平均水平，从而有针对性地进行成本管控。

## 核心功能

- **作业成本法核算**：将人工成本、材料成本、设备折旧、间接费用分摊到每个病例，计算真实单病例成本
- **间接成本自动分摊**：支持按科室收入/职工人数/床位数/病例数等多种规则分摊间接成本池
- **标杆数据对比**：与国家卫健委 DRG 绩效评价数据对标，识别高于/低于标杆的科室和病种
- **差异归因分析**：自动标注每个超支病种的主要成本动因（人工/材料/设备/间接），辅助定位根因
- **HTML 可视化报告**：颜色标注高于/低于标杆的科室，生成可直接汇报的可视化报告
- **CSV 数据导出**：支持导出病例级成本明细、科室对比、病种对比，供二次分析
- **CLI 交互工具**：一条命令完成全部分析，无需复杂配置

## 技术栈

- **运行时**：Node.js (ES2020)
- **语言**：TypeScript（类型安全）
- **核心库**：csv-parser、xlsx（数据加载）、js-yaml（配置管理）、commander（CLI）、chalk（彩色输出）、figlet（ASCII 艺术标题）

## 安装

```bash
# 克隆项目
git clone <repo-url>
cd department-cost-accountant

# 安装依赖
npm install

# 编译 TypeScript
npm run build
```

## 使用方法

### 准备数据

将以下文件放入 `data/` 目录：

| 文件 | 说明 | 必需 |
|------|------|------|
| `departments.csv` | 科室基础信息 | ✓ |
| `cases.csv` | 病例成本数据 | ✓ |
| `drg_benchmarks.csv` | DRG 标杆费用 | ✓ |
| `dept_benchmarks.csv` | 科室标杆成本 | ○ |
| `cost_config.yaml` | 间接成本池与分摊规则 | ✓ |
| `benchmark_mapping.yaml` | 编码对齐映射 | ○ |

### 执行分析

```bash
# 完整分析（HTML + CSV）
npm run analyze

# 仅生成 HTML 报告
npx tsx src/cli/index.ts analyze -d data/ -c data/ -o output/ -f html

# 仅导出 CSV
npx tsx src/cli/index.ts analyze -d data/ -c data/ -o output/ -f csv

# 查看标杆数据
npm run benchmark
```

### 数据格式

#### departments.csv

```csv
department_id,department_name,department_type,staff_count,bed_count,annual_revenue
D01,心内科,medical,45,80,12500000
D02,消化内科,medical,38,65,9800000
```

#### cases.csv

```csv
case_id,drg_code,drg_name,department_id,admission_date,discharge_date,los,labor_cost,material_cost,equipment_cost,overhead_cost,revenue
10001,FR23,冠状动脉支架植入术,D01,2024-03-01,2024-03-08,7,4200,11200,2800,1400,28000
```

#### cost_config.yaml

```yaml
indirectCostPool: 15000000
overheadAllocationRules:
  __primary__: by_revenue
costCenters:
  - id: CC_LABOR
    name: 人工成本中心
    costDrivers:
      - resourceType: labor
        allocationRule: by_staff
        coefficient: 1.0
```

## 示例输出

### HTML 报告

运行后在 `output/` 目录生成 `cost_report.html`，包含：
- **科室级别对比表**：颜色标注高于/低于标杆科室
- **DRG 病种对比表**：含主要成本动因标注
- **摘要卡片**：高于标杆科室数、分析病种数等关键指标

### CSV 导出

```
output/
├── cost_report.html    # HTML 可视化报告
├── case_costs.csv      # 每条病例的成本明细
├── drg_diffs.csv       # 各 DRG 病种与标杆的差异
└── dept_diffs.csv      # 各科室与标杆的差异
```

## 目录结构

```
department-cost-accountant/
├── data/                    # 数据和配置文件
│   ├── departments.csv      # 科室基础数据
│   ├── cases.csv            # 病例成本数据
│   ├── drg_benchmarks.csv   # DRG 标杆数据
│   ├── cost_config.yaml     # 成本核算配置
│   └── benchmark_mapping.yaml
├── src/
│   ├── models/              # 数据模型
│   │   ├── department.ts
│   │   ├── costDriver.ts
│   │   ├── case.ts
│   │   └── benchmark.ts
│   ├── loaders/             # 数据加载器
│   │   ├── csvLoader.ts
│   │   ├── excelLoader.ts
│   │   ├── departmentLoader.ts
│   │   ├── caseLoader.ts
│   │   ├── benchmarkLoader.ts
│   │   └── configLoader.ts
│   ├── engines/             # 业务引擎
│   │   ├── overheadAllocator.ts   # 间接成本分摊
│   │   ├── costingEngine.ts        # 作业成本法核算
│   │   └── benchmarkComparator.ts  # 标杆对比
│   ├── reporters/           # 报告生成器
│   │   ├── htmlReporter.ts  # HTML 报告
│   │   └── csvExporter.ts   # CSV 导出
│   ├── cli/                 # CLI 入口
│   │   ├── index.ts
│   │   └── commands.ts
│   └── tools/
│       └── generateSampleCases.ts  # 示例数据生成
├── output/                  # 分析输出（生成后）
├── package.json
├── tsconfig.json
└── README.md
```

## 适用对象

- **医院运营管理部门**：快速掌握各科室病种真实成本
- **医保办/绩效办**：为 DRG 绩效评价提供数据支撑
- **科室主任**：了解本科室在行业中的成本定位
- **信息科**：作为成本核算系统的参考实现

---

## 支持作者

如果您觉得这个项目对您有帮助，欢迎打赏支持！
Wechat:gdgdmp
![Buy Me a Coffee](buymeacoffee.png)

**Buy me a coffee (crypto)**

| 币种 | 地址 |
|------|------|
| BTC | `bc1qc0f5tv577z7yt59tw8sqaq3tey98xehy32frzd` |
| ETH / USDT | `0x3b7b6c47491e4778157f0756102f134d05070704` |
| SOL | `6Xuk373zc6x6XWcAAuqvbWW92zabJdCmN3CSwpsVM6sd` |