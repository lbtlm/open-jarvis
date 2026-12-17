<h1 align="center">Open Jarvis</h1>

<p align="center">专业员工协作，尊重你的设置，复用有价值的成果。</p>

<p align="center">
  <a href="README.md">English</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT license"></a>
  <a href="docs/compatibility.md"><img src="https://img.shields.io/badge/Node.js-22%2B-43853d" alt="Node.js 22+"></a>
  <a href="https://github.com/lbtlm/open-jarvis/actions/workflows/release.yml"><img src="https://github.com/lbtlm/open-jarvis/actions/workflows/release.yml/badge.svg?branch=main" alt="Release pipeline on main"></a>
  <a href="https://github.com/lbtlm/open-jarvis/releases"><img src="https://img.shields.io/badge/download-GitHub_Releases-24292f" alt="GitHub Releases"></a>
</p>

Open Jarvis 为 **Codex、WorkBuddy、Claude Code、Cursor、Antigravity 和 Gemini CLI** 提供主控监督的协作流程。适用于开发、写作、办公和视频任务：定义验收、选择合适员工、核验执行，并经你批准保留可复用成果。

**0.2.0 新增：** 各客户端独立安装使用，同机共享员工与经验资产，各自保留模型和权限。平台命令与验收边界见[多平台指南（英文）](docs/multi-platform.md)；Jarvis 不跨软件派发任务。

[快速开始](#quick-start) · [核心能力](#capabilities) · [工作流程](#workflow) · [员工与设置](#employees-and-settings) · [常用命令](#commands) · [可复用资产](#assets) · [常见问题](#faq) · [验证情况](#verification) · [贡献](#contributing)

<a id="quick-start"></a>

## 快速开始

需要 **Node.js 22+**（含 npm/npx）及支持[多平台指南（英文）](docs/multi-platform.md)所述原生配置的客户端。真实模型调用需要该客户端的登录与访问权限。默认目标为 Codex；其他客户端分别添加 `--platform workbuddy`、`--platform claude-code` 或 `--platform cursor`。

从 [GitHub Releases](https://github.com/lbtlm/open-jarvis/releases) 选择已发布版本。以下命令以 **0.3.1** 为例，其下载地址在发布后可用，请同步替换版本、URL 和文件名。如果对应产物不可用，请使用下方经过审阅的本地安装包。

```sh
npx --package=https://github.com/lbtlm/open-jarvis/releases/download/v0.3.1/open-jarvis-0.3.1.tgz open-jarvis install
```

**在 Codex 终端向导中选择配置：** 主控和执行角色的模型、思考强度、Fast，以及员工模板。模板默认为 `basic`，自动保存办公、写作、销售和通用助理四类员工，可在职责范围直接派任务。已有偏好优先；全新安装的主控推荐 GPT-6.2 Astra / High。Fast 单独选择，默认关闭，不会自动开启 Ultra 或切换到 Sol。

<details>
<summary>pnpm 等价入口与经过审阅的本地安装包</summary>

```sh
pnpm --package=https://github.com/lbtlm/open-jarvis/releases/download/v0.3.1/open-jarvis-0.3.1.tgz dlx open-jarvis install
```

将审阅过的安装包放在当前目录后，任选一个入口：

```sh
npx --package ./open-jarvis-0.3.1.tgz open-jarvis install
pnpm --package=./open-jarvis-0.3.1.tgz dlx open-jarvis install
```

两种入口共用所选平台的原生 home 和共享资产根。包通过 GitHub Releases 分发，**未发布到 npm registry**；依赖仍可能从 npm 获取，不保证完全离线。`--home` 选择平台原生配置根；Codex 保留 `CODEX_HOME` 和 `~/.codex` 默认值。共享资产根使用 `--assets-home`、`JARVIS_HOME` 或已保存的绑定，详见[选择规则（英文）](docs/multi-platform.md#choose-the-asset-root)。`--yes` 非交互安装并保留已有偏好。pnpm **10.18.1** 已在 Windows 本地验证，详见[兼容性说明（英文）](docs/compatibility.md)。

</details>

安装后在对应客户端打开新任务，例如（Cursor 中需显式调用 `/jarvis-orchestrator`）：

> 按 Jarvis 流程完成这个任务。主控定义验收，按能力选择员工，监督执行并最终验收；记录真实代理 ID 和运行时设置证据。

安装前用 `audit` 预览变更，安装后用 `doctor` 静态检查。新会话有助于加载配置；角色和运行时设置仍需通过真实派发核验。

<a id="capabilities"></a>

## 核心能力

- **跨领域协作。** 根据开发、写作、办公或视频任务的交付物、语言、方法与工具选择专业员工。
- **派发可核验。** 明确范围、验收、请求设置、真实代理 ID 和运行时证据。
- **按任务选择技能。** 使用合适方法，不把专业身份永久绑定到模型或技能清单。
- **经批准复用成果。** 保留经过验证的员工经验、技能、知识、偏好和模板；迁移先预览再写入。

<a id="workflow"></a>

## 工作流程

```mermaid
flowchart TD
  A["用户请求"] --> B{"问答、查询或明确要求直改？"}
  B -->|是| C["主控直接处理"]
  B -->|否| D["匹配已批准员工"]
  D -->|无匹配| E["用户批准新员工"]
  D -->|匹配| F["选择任务设置并核验派发"]
  E --> F
  F --> G["员工提交证据"]
  C --> H["主控最终验收"]
  G --> H
  H -->|有新增复用价值| I["用户决定保留成果"]
```

验收通过且无需继续追问时，主控立即回收子代理。Codex 使用 `close_agent`，其他客户端使用原生释放动作，并确认实例已退出。核心行为变更和修复要验证主路径与关键边界，高风险或共享基础变更跑全量回归，仍适用的通过证据可复用。

### 分开管理四类选择

- **员工：** 描述专业能力、范围与证据的可复用岗位卡，不是常驻服务或原生角色注册。
- **技能：** 本次任务的方法。优先遵循用户指定，再找已安装的匹配技能；仍有缺口时可搜索外部技能，安装需另行批准。
- **执行设置：** 本次任务选择的模型、思考强度与 Fast，需要真实运行时核验；员工身份不永久锁定设置。
- **保留资产：** 经验证并由用户批准保存的可复用成果。任务批准不等于永久保存批准，不会后台自动训练。

<a id="employees-and-settings"></a>

## 员工与执行设置

普通问答和单步查询由主控直接处理。代码修改包括微改也交给合适员工，用户明确要求直改时例外；主控负责调度和验收。
先匹配员工专业能力：判断所需领域、交付物、语言以及方法和工具，再在能力匹配的已批准员工中优先复用。难度、模型、思考强度和 Fast 是本次配置；非代码微编辑采用与影响相称的验收，不增加额外流程。
批准状态、空闲状态或固定模型都不能证明专业能力。
缺少匹配岗位时，主控提出临时新员工，说明职责、技能与设置，获用户批准后派发。
不会强行复用无关员工，也不会通过改名宣称已有能力。

以下为 **Codex 推荐设置**。WorkBuddy、Claude Code 和 Cursor 的执行档位默认 `inherit`，主控模型由客户端选择，详见[原生模型设置（英文）](docs/multi-platform.md#native-adapters-and-official-references)。

| 执行档位 | 推荐模型 / 思考强度 | 适用任务 |
| --- | --- | --- |
| `controller`（主控） | GPT-6.2 Astra / High | 调度、监督与最终验收 |
| `luna` | GPT-6 Luna / Medium | 明确且低风险的小任务 |
| `simple` | GPT-6.2 Sol / High | 明确契约的日常实现与一般可复现故障 |
| `terra` | GPT-6.2 Sol / Medium | 未知机制调查、需求澄清与跨模块设计 |
| `sol` | GPT-6.3 Astra / High | 契约变化、复杂语义或关键行为 |
| `reviewer` | GPT-6.2 Sol / High | 风险或证据触发的独立复核 |

这些是推荐设置，已有用户选择优先。`simple` 与 `terra` 保留为兼容角色键；键名不决定实际模型，以上表或安装配置为准。
按实际影响和风险判断难度：微改 `micro`、明确低风险任务 `light`、日常执行 `simple`/`standard`、未知机制与设计 `investigation`、关键多约束任务 `complex`。Standard 选日常执行 `simple` 档；critical 风险优先选 `sol`，Reviewer 岗位仍选 Reviewer。非关键且明确的多约束任务可显式 Standard + `--effort xhigh`；保留用户自定义模型与明确 effort 选择，实际执行须显式绑定核验。默认由一位合适员工完成调查、实施和验证，无强制 Luna 扫描或查文件、读文档、实施接力。每次实现同时复用适用代码、合并相关重复、原位修改、清理替代旧逻辑并做必要新增；范围内相关旧冗余可一起处理，行为验证优先于净减行数。
Fast 与模型和思考强度分开选择；可用模型、权限和服务设置需在实际运行时核验。
默认一个执行者；同时运行的子代理最多三个，包含 Reviewer、不含主控，并服从更低的用户或全局限额。
执行者不递归委派。独立复核由明确风险或证据触发，并非每个任务都安排。
无法保留必要模型、Fast 或 Reviewer 只读权限时，应报告该派发阻塞。

**计划选项：** `plan --employee office-assistant --difficulty micro` 映射现有 `luna` 档位，默认继承其安装设置。显式 `--effort low` 是仅覆盖本次思考强度的示例，合法性按所选模型核验；micro 不自动降低思考强度，不写全局设置、不改变员工身份。与安装档位不同的思考强度必须在运行时显式绑定；预览不能证明原生角色设置已改变。将 `office-assistant` 替换为已有且匹配的员工 ID，详见[分流说明（英文）](docs/routing.md)。

<details>
<summary>员工模板与技能计划</summary>

| 模板 | 自带员工 |
| --- | --- |
| `none` | 不添加员工卡 |
| `basic` | 办公、写作、销售和通用助理 |
| `office` | 办公助理 |
| `writing` | 写作助理 |
| `sales` | 销售助理 |
| `assistant` | 通用助理 |

安装所选模板即授权保存和使用其自带员工，无需再次初始化或雇佣确认。按任务匹配技能和执行设置；员工卡不证明技能已加载、个人经验已验证或外部权限已授予。新增其他专业员工仍需用户确认。
普通安装默认 `basic`，升级只补缺失卡，同名卡保留原样；显式 `--starter none` 不创建，指定单类只添加该类。`employees --init --yes` 也可补齐四类基础卡。旧 `development` 和 `video` 模板不再提供；已有个人卡保留原样。
例如，后续可选地预览并添加写作卡：

```sh
npx --package ./open-jarvis-0.3.1.tgz open-jarvis employees --init --starter writing
npx --package ./open-jarvis-0.3.1.tgz open-jarvis employees --init --starter writing --yes
npx --package ./open-jarvis-0.3.1.tgz open-jarvis plan --employee writing-assistant --difficulty standard --skill my-writing-skill
```

`my-writing-skill` 是占位技能 ID，必须换为实际存在的技能；缺失时计划会报告阻塞。
`plan` 不派发员工、不读取技能正文，也不能证明技能已加载。
技能选择先遵循用户显式指定，再找已安装的匹配技能，仍缺少时才按需搜索外部技能。
员工卡的技能建议不是白名单；`--skill` 可临时绑定卡外技能，不会永久改卡。
安装 Jarvis 不会全库安装技能，也不会赋予 Office、剪辑、插件或云账号能力。
员工卡是文件资产，不是常驻进程。详见[员工约定（英文）](payload/skills/jarvis-orchestrator/references/employees.md)。

</details>

<a id="commands"></a>

## 常用命令

下表是**命令后缀**，不能单独作为 shell 命令运行。请把其中一项接在完整入口后：

```sh
npx --package=https://github.com/lbtlm/open-jarvis/releases/download/v0.3.1/open-jarvis-0.3.1.tgz open-jarvis
```

所有后缀也可接在 `pnpm --package=https://github.com/lbtlm/open-jarvis/releases/download/v0.3.1/open-jarvis-0.3.1.tgz dlx open-jarvis` 后。使用经过审阅的本地包时，入口改为 `npx --package ./open-jarvis-0.3.1.tgz open-jarvis` 或 `pnpm --package=./open-jarvis-0.3.1.tgz dlx open-jarvis`，后缀保持不变。

| 命令后缀 | 用途 |
| --- | --- |
| `audit` | 只读预览安装变更 |
| `install` | 安装或升级，保护备份并补齐缺失基础员工 |
| `doctor` | 静态检查已安装文件 |
| `rollback --manifest /path/to/manifest.json` | 按清单恢复一次安装 |
| `employees --query writing` | 检索员工卡或预览模板初始化 |
| `plan --employee writing-assistant --difficulty standard` | 预览员工、技能及执行档位 |
| `export --out ./my-assets.jarvis.json.gz` | 写入新的资产归档 |
| `import --from ./my-assets.jarvis.json.gz` | 预览资产归档，确认后导入 |

例如，执行静态检查：

```sh
npx --package=https://github.com/lbtlm/open-jarvis/releases/download/v0.3.1/open-jarvis-0.3.1.tgz open-jarvis doctor
```

`/path/to/manifest.json` 是占位路径，请换成实际安装清单。
`--platform codex|workbuddy|claude-code|cursor` 选择适配器，`--home PATH` 选择其原生配置根，`--assets-home PATH` 选择共享个人资产根；`--project PATH` 显式选择项目资产；`--json` 输出机器可读结果。
完整参数可通过 `npx --package ./open-jarvis-0.3.1.tgz open-jarvis --help` 查看。
`audit` 和 `doctor` 不发起实时模型请求，也不证明员工已运行。

<a id="assets"></a>

## 可复用资产

可复用成果按“形成候选 → 验证 → 用户决定 → 保存或更新 → 后续复用”积累。
可以保留员工经验、技能、知识、偏好和模板素材；经验须有实际证据和适用条件。
任务批准或临时雇佣不等于永久保存批准；不会自动训练模型或改写长期指令。
无需每次强制评分、复盘或统计。详见[资产自进化（中文）](docs/asset-evolution.md)。

**Markdown 经验：** Markdown 经验流程将任务内候选与获准的 `knowledge/experience/` 记录分开，保存前预览具体内容，并为计划选取当前原文引用。支持个人与项目范围及基本 Unicode 检索；可选接入另行安装的 QMD，按范围检索员工、技能和经验，按需使用嵌入模型进行语义检索，不可用时回退本地查询。员工卡链接到唯一经验原文，不重复复制正文。流程与示例见 [Markdown 经验（英文）](docs/experience.md)。

**可选安装 QMD：** 默认 `install` 不下载 QMD，并保留已有 QMD 环境与连接。交互向导可选择安装 QMD，指定 npm 或 pnpm、安装目录及 `auto` 或 `cpu` 设备；最终确认后才调用包管理器。Codex 非交互安装使用以下命令：

```sh
npx --package https://github.com/lbtlm/open-jarvis/releases/download/v0.3.1/open-jarvis-0.3.1.tgz open-jarvis install --qmd --qmd-dir /absolute/path/to/qmd --qmd-manager npm --qmd-device auto --yes
```

替换实际包路径与绝对安装目录；也支持 `--qmd-manager pnpm`。仅安装引擎和平台 native 包，不自动下载模型、建索引、装驱动或完整 CUDA Toolkit。语义检索仍需模型与获准资产索引就绪。GPU 检测和 CPU 回退沿用 QMD；安装包存在不证明 CUDA 可用，Windows 可能还需可选 cuBLAS 运行库。QMD 失败会报告部分安装，Jarvis 可保留安装结果。详见 [QMD 说明（英文）](docs/experience.md)。

<details>
<summary>迁移命令、路径与限额</summary>

个人资产使用所选共享根（新库默认 `~/.jarvis`），既有 Codex `<home>/jarvis` 可原地兼容；项目资产位于 `.jarvis/`。各客户端选择同一个 `--assets-home`。
导出包括员工、知识、偏好、resources、选中技能目录和模型偏好。
`<assets-home>/skills.json` 显式登记支持技能依赖；不会自动扫描所有技能、插件或解析全部正文依赖。
技能查找使用所选平台的项目技能、项目 `.agents/skills`、原生 home `skills` 和用户 `.agents/skills`；Codex 同时保留 `.codex/skills` 路径。
重复的 `--skill-root PATH` 完整替换默认导出根目录列表。

```sh
npx --package ./open-jarvis-0.3.1.tgz open-jarvis export --out ./my-assets.jarvis.json.gz
npx --package ./open-jarvis-0.3.1.tgz open-jarvis import --from ./my-assets.jarvis.json.gz
npx --package ./open-jarvis-0.3.1.tgz open-jarvis import --from ./my-assets.jarvis.json.gz --yes
npx --package ./open-jarvis-0.3.1.tgz open-jarvis install --models /absolute/path/to/shared-assets/models.json --yes
```

有项目资产时，源机器的导出和目标机器的导入都需显式添加 `--project`，使用各自项目路径。
导入先预览，`--yes` 才写入；相同内容跳过，任何内容差异使整批停止，不覆盖或执行脚本。
最后一条 Codex 示例中的路径需替换。导入将可移植资产写入所选共享库；非 Codex 来源的模型偏好使用 `models.<source-platform>.json`，Codex 使用 `models.json`。先审阅再明确为目标平台安装；导入不激活模型偏好，也不改变主控。
目标机器的登录、插件、外部工具与权限须另行恢复；资产中的绝对路径不会自动重写。
归档限额：单文件 **4 MiB**、总内容 **32 MiB**、压缩包 **16 MiB**、最多 **5000** 个文件。
视频等大媒体另行迁移。导出不自动脱敏正文，分享前请审阅；hash 校验是完整性检查，不是来源签名。
详见[资产执行约定（英文）](payload/skills/jarvis-orchestrator/references/assets.md)。

</details>

<a id="faq"></a>

## 常见问题

**会改掉我的主控吗？** 已有模型、思考强度和 Fast 偏好会保留；新安装 Codex 推荐 GPT-6.2 Astra / High，其他平台的主控由客户端选择。
显式使用 `--models` 前先审阅文件。专业岗位与模型档位不会自动替换用户主控。

**怎样确认安装生效？** 先运行 `audit` / `doctor`，再打开新任务并实际派发。
记录真实代理 ID 和运行时设置；配置文件存在或新会话开始都不保证原生角色注册、热加载或权限生效。

**没有适合的员工怎么办？** 提出符合领域、语言、交付物和工具需求的临时岗位，获批准后执行。
模板和岗位名不能代替能力证据；不把无关后端员工改名为语言专家。

**如何更新和回滚？** 先 `audit`，再 `install`；回滚使用该次安装清单的 `--manifest` 路径。
安装和回滚只管理自身配置，不删除用户员工或资产；后续修改冲突会拒绝回滚。备份可能敏感，请勿公开。

<a id="verification"></a>

## 验证情况与当前限制

0.2.0 的适配器/共享资产自动化检查与独立只读范围复核已通过。Codex 通过隔离配置读取；WorkBuddy 5.8.3 和 Claude Code 2.1.39 已安装到真实原生目录并通过静态 `doctor`。WorkBuddy 尚未完成员工调用，Claude 探测返回 `Not logged in`，没有模型调用或费用；Cursor 未安装或运行。用户选择跳过剩余真实客户端验收并发布，这不代表所有客户端的员工调用均已通过。

详见[客户端验收矩阵（英文）](docs/multi-platform.md#020-client-validation-boundary)。CI 与公开安装包检查结果由 [Release 工作流](https://github.com/lbtlm/open-jarvis/actions/workflows/release.yml)单独记录。静态检查、安装包 smoke 与范围复核不证明实际模型执行、有效运行时权限或完整安全审计。

三份完整 README 介绍同一套功能。CLI 和详细参考文档大多尚未翻译，链接已标明目标语言。详见[验证记录（英文）](docs/validation.md)和[发布流程（英文）](docs/releasing.md)。

<a id="contributing"></a>

## 贡献与发布

功能开发使用分支，通过 PR 合入 `dev`；准备发行时，再创建 `dev` → `main` 的发布 PR。
合并到 `main` 即批准自动 CI/CD：通过工作流检查后生成版本标签和 GitHub Release 安装包，无需二次发布审批。
工作流失败时，可能已有公开 Release 等待安装验证；请分别核对运行摘要与 Release 产物。
包由 GitHub Release 托管，但安装依赖仍可能从 registry 获取，不保证完全离线。
发行规则见[发布流程（英文）](docs/releasing.md)，版本选择、更新与回滚见[升级说明（英文）](docs/upgrading.md)。

<details>
<summary>贡献者检查</summary>

维护者使用 npm 和 `package-lock.json`，不新增 pnpm 锁文件。相关开发检查为：

```sh
npm ci --ignore-scripts
npm run check
npm test
npm run test:package
pnpm run test:package:pnpm
```

</details>

贡献请阅读 [CONTRIBUTING（英文）](CONTRIBUTING.md)，安全问题见 [SECURITY（英文）](SECURITY.md)；许可为 [MIT](LICENSE)。

[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)
