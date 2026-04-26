# Department DRG Activity-Based Costing and Benchmark Comparison System

## Project Background

Under the context of public hospital performance assessment and DRG/DIP payment reform, true cost accounting at the department level has become a core demand of hospital management. Traditional cost accounting often stays at the "total department revenue" level and cannot break down to "what resources each disease category consumes." This tool is based on **Activity-Based Costing (ABC)**, allocating hospital indirect costs (management fees, equipment depreciation, utilities, etc.) to each department and disease category according to scientific rules, and benchmarking against DRG performance evaluation data published by the National Health Commission. It helps hospital managers quickly identify "which departments and disease categories" have costs higher than industry averages, enabling targeted cost control.

## Core Features

- **Activity-Based Costing**: Allocate labor costs, material costs, equipment depreciation, and overhead expenses to each case, calculating true per-case costs
- **Automatic Overhead Allocation**: Support multiple rules for allocating the indirect cost pool such as department revenue, staff count, bed count, and case count
- **Benchmark Data Comparison**: Benchmark against National Health Commission DRG performance evaluation data to identify departments and disease categories above/below benchmark
- **Difference Attribution Analysis**: Automatically annotate the main cost drivers (labor/material/equipment/indirect) for each over-budget disease category to assist root cause identification
- **HTML Visualization Report**: Color-coded departments above/below benchmark, generating directly presentable visualization reports
- **CSV Data Export**: Support exporting case-level cost details, department comparisons, and disease category comparisons for secondary analysis
- **CLI Interactive Tool**: Complete full analysis with a single command, no complex configuration required

## Tech Stack

- **Runtime**: Node.js (ES2020)
- **Language**: TypeScript (type-safe)
- **Core Libraries**: csv-parser, xlsx (data loading), js-yaml (configuration management), commander (CLI), chalk (colored output), figlet (ASCII art titles)

## Installation

```bash
# Clone the project
git clone <repo-url>
cd department-cost-accountant

# Install dependencies
npm install

# Compile TypeScript
npm run build
```

## Usage

### Prepare Data

Place the following files into the `data/` directory:

| File | Description | Required |
|------|-------------|----------|
| `departments.csv` | Department basic information | ✓ |
| `cases.csv` | Case cost data | ✓ |
| `drg_benchmarks.csv` | DRG benchmark fees | ✓ |
| `dept_benchmarks.csv` | Department benchmark costs | ○ |
| `cost_config.yaml` | Indirect cost pool and allocation rules | ✓ |
| `benchmark_mapping.yaml` | Code alignment mapping | ○ |

### Run Analysis

```bash
# Full analysis (HTML + CSV)
npm run analyze

# Generate HTML report only
npx tsx src/cli/index.ts analyze -d data/ -c data/ -o output/ -f html

# Export CSV only
npx tsx src/cli/index.ts analyze -d data/ -c data/ -o output/ -f csv

# View benchmark data
npm run benchmark
```

### Data Format

#### departments.csv

```csv
department_id,department_name,department_type,staff_count,bed_count,annual_revenue
D01,Cardiology,medical,45,80,12500000
D02,Gastroenterology,medical,38,65,9800000
```

#### cases.csv

```csv
case_id,drg_code,drg_name,department_id,admission_date,discharge_date,los,labor_cost,material_cost,equipment_cost,overhead_cost,revenue
10001,FR23,Coronary Stent Implantation,D01,2024-03-01,2024-03-08,7,4200,11200,2800,1400,28000
```

#### cost_config.yaml

```yaml
indirectCostPool: 15000000
overheadAllocationRules:
  __primary__: by_revenue
costCenters:
  - id: CC_LABOR
    name: Labor Cost Center
    costDrivers:
      - resourceType: labor
        allocationRule: by_staff
        coefficient: 1.0
```

## Sample Output

### HTML Report

After running, `cost_report.html` is generated in the `output/` directory, containing:
- **Department-level comparison table**: Color-coded above/below benchmark departments
- **DRG disease category comparison table**: With main cost driver annotations
- **Summary cards**: Key metrics such as number of above-benchmark departments and number of disease categories analyzed

### CSV Export

```
output/
├── cost_report.html    # HTML visualization report
├── case_costs.csv      # Cost details for each case
├── drg_diffs.csv       # Differences between each DRG and benchmark
└── dept_diffs.csv      # Differences between each department and benchmark
```

## Directory Structure

```
department-cost-accountant/
├── data/                    # Data and configuration files
│   ├── departments.csv      # Department basic data
│   ├── cases.csv            # Case cost data
│   ├── drg_benchmarks.csv   # DRG benchmark data
│   ├── cost_config.yaml     # Cost accounting configuration
│   └── benchmark_mapping.yaml
├── src/
│   ├── models/              # Data models
│   │   ├── department.ts
│   │   ├── costDriver.ts
│   │   ├── case.ts
│   │   └── benchmark.ts
│   ├── loaders/             # Data loaders
│   │   ├── csvLoader.ts
│   │   ├── excelLoader.ts
│   │   ├── departmentLoader.ts
│   │   ├── caseLoader.ts
│   │   ├── benchmarkLoader.ts
│   │   └── configLoader.ts
│   ├── engines/             # Business engines
│   │   ├── overheadAllocator.ts   # Indirect cost allocation
│   │   ├── costingEngine.ts        # Activity-based costing
│   │   └── benchmarkComparator.ts  # Benchmark comparison
│   ├── reporters/           # Report generators
│   │   ├── htmlReporter.ts  # HTML report
│   │   └── csvExporter.ts   # CSV export
│   ├── cli/                 # CLI entry point
│   │   ├── index.ts
│   │   └── commands.ts
│   └── tools/
│       └── generateSampleCases.ts  # Sample data generation
├── output/                  # Analysis output (generated after run)
├── package.json
├── tsconfig.json
└── README.md
```

## Target Users

- **Hospital operations management**: Quickly grasp true costs of each department and disease category
- **Medical insurance office/performance office**: Provide data support for DRG performance evaluation
- **Department heads**: Understand their department's cost position relative to the industry
- **IT department**: Reference implementation for cost accounting systems

---

## Support the Author

If you find this project helpful, feel free to buy me a coffee! ☕

![Buy Me a Coffee](buymeacoffee.png)

**Buy me a coffee (crypto)**

| Chain | Address |
|-------|---------|
| BTC | `bc1qc0f5tv577z7yt59tw8sqaq3tey98xehy32frzd` |
| ETH / USDT | `0x3b7b6c47491e4778157f0756102f134d05070704` |
| SOL | `6Xuk373zc6x6XWcAAuqvbWW92zabJdCmN3CSwpsVM6sd` |
