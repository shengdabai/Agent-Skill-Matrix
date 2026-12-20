# Agent Skill 产品矩阵

三个可以独立评估的 Agent Skill 候选包：把素材整理成小红书笔记，把表格分析整理成 HTML 报告，或把工作经历改写成简历要点。仓库也保留了从 10 个想法筛选到这三个候选包的评分依据。

## 从哪一个开始

| 如果你想…… | 先看这里 |
| --- | --- |
| 把一段素材写成小红书笔记初稿 | [小红书文案](products/01-xhs-hit-copywriter/README.md) |
| 从 Excel 或 CSV 生成可打开的分析报告 | [数据分析报告](products/02-data-report-pro/README.md) |
| 把经历改写成具体成果，不编造指标 | [简历 STAR 优化](products/03-resume-star-optimizer/README.md) |

先读所选包的 README，再查看同目录的 `SKILL.md` 和 `tests/test-cases.md`。首次评估请用合成表格或虚构经历，不要上传客户数据或真实简历。发布检查清单是候选包的准备材料，不代表已经上架或通过平台审核。

## 这是什么

书的全部内容都是关于 **Agent Skills**(智能体技能,Agent Skills 开放标准)。因此本项目把"产品"落地为**面向该标准的技能候选包**——这是与书最契合、但不能据此推断可盈利的形态。

每个技能包都按书第 6 章工程流程(需求→设计→实现→测试→发布)开发,严格遵循:
- description 极简公式(功能 + 触发场景 + 反向触发词)
- SKILL.md 正文克制(≤500 行),重型内容拆 `references/` 按需加载
- 三种类型设计(约束型 / 模板型 / 流程型)
- 禁止清单 + 踩坑点 + 安全约束
- 评测题库(`tests/`,与 SKILL.md 分离)+ 发布前检查清单

## 仓库导航与目录结构

| 路径 | 说明 |
| --- | --- |
| [`00-原型设计/原型设计与评分.md`](00-原型设计/原型设计与评分.md) | 10 个候选方案、7 个评分维度与入选理由 |
| [`products/01-xhs-hit-copywriter/`](products/01-xhs-hit-copywriter/) | 小红书爆款文案技能包（`SKILL.md`、`references/`、`tests/`、`PUBLISH-CHECKLIST.md`） |
| [`products/02-data-report-pro/`](products/02-data-report-pro/) | 数据分析报告技能包（含 `sample/`、`scripts/build_sample_data.py`、`scripts/render_report.py` 与自动化测试） |
| [`products/03-resume-star-optimizer/`](products/03-resume-star-optimizer/) | 简历 STAR 优化技能包（`SKILL.md`、`references/`、`tests/`、`PUBLISH-CHECKLIST.md`） |
| [`scripts/verify-matrix.mjs`](scripts/verify-matrix.mjs) | 全矩阵自动化核验脚本（frontmatter、打包完整性、密钥/PII、合规红线与 HTTPS 外链校验） |
| [`docs/COMMERCIAL-LAUNCH-KIT.md`](docs/COMMERCIAL-LAUNCH-KIT.md) | 商业上架与分发套件（Gumroad / YouMind / GitHub 文案、定价阶梯与定制服务入口） |
| [`_review/审核报告.md`](_review/审核报告.md) | 历史结构检查报告（不代表平台准入或真实使用效果） |

## 10 进 3:评分结果

| 排名 | 技能 | 类型 | 总分/70 | 入选 |
|:--:|---|---|:--:|:--:|
| 🥇 | 小红书爆款文案 `xhs-hit-copywriter` | 约束+模板 | 64 | ✅ |
| 🥈 | 数据分析报告 `data-report-pro` | 流程 | 62 | ✅ |
| 🥉 | 简历 STAR 优化 `resume-star-optimizer` | 流程+约束 | 61 | ✅ |
| 4-10 | 电商Listing/周报/信息图/论文润色/合同风险/播客转文/法律白话 | — | 45-58 | — |

评分维度(对应书 3.2 判断框架):高频复用 / 一致性需求 / 流程成熟度 / 经验壁垒 / 可实现性 / 商业化潜力 / 合规安全。详见 `00-原型设计/原型设计与评分.md`。

## 3 个产品速览

### 01 · 小红书爆款文案 `xhs-hit-copywriter`
- **做什么**:一段素材 → 有真人感、不像 AI、带钩子的爆款笔记(标题+正文+emoji+标签)。
- **技能装的经验**:爆款标题公式、口语化语气库、违禁/限流词表、去 AI 味禁止清单。
- **上架**:扣子技能商店 / ClawHub　**变现**:付费技能 / 私域引流。

### 02 · 数据分析报告 `data-report-pro`
- **做什么**:Excel/CSV → 三阶段专业分析 → 可脱机打开的精美 HTML 可视化报告。
- **技能装的经验**:三阶段分析法、so-what 哲学、图表选择指南、报告模板 + 设计简报(给方向不给参数)。
- **附**:可渲染 HTML 模板、可解析 CSV 测试样本。
- **上架**:ClawHub / GitHub　**变现**:B 端订阅 / 企业内部市场。

### 03 · 简历 STAR 优化 `resume-star-optimizer`
- **做什么**:流水账经历 → STAR 拆解 + 量化追问 + 强动词 + ATS 对齐 → 成果型 bullet。
- **技能装的经验**:STAR 模型、量化追问清单、强动词库、ATS 关键词对齐、不编造红线。
- **特色**:量化追问设为强制人工确认点,缺数据则标注待补、绝不编造(书"可容错"标杆)。
- **上架**:扣子 / ClawHub　**变现**:商店付费 / 单次润色。

## 在本地验证报告工具

在仓库根目录运行下列命令。已验证的环境是 Python 3.13 和 Node.js 24.14；这里不声明最低兼容版本。Python 测试覆盖样本数据和报告生成，需要能在临时目录创建符号链接。Node.js 测试覆盖 HTML 模板脚本，无需安装 npm 包。其他技能的 `tests/test-cases.md` 是评测用例说明，不是这两条命令执行的测试。

```bash
npm test
npm run verify:urls
python3 -m unittest discover -s tests -v
python3 -m unittest discover -s products/02-data-report-pro/scripts/tests -v
node --test products/02-data-report-pro/scripts/tests/test_template_runtime.js
```

## 审核结论

3 个技能包对照书中 9 项标准 + 结构/HTML/CSV 可解析校验,**历史结构检查 PASS；不代表当前平台准入、实际效果或商业验收通过**。两处静态扫描疑点经严格校验确认为误报。详见 `_review/审核报告.md`。

每个技能包内含 `PUBLISH-CHECKLIST.md`,列明各平台(扣子可视化部署 / `clawhub publish` / GitHub clone)的发布要点。

---
*基于《图解 Skill：AI 提效实战指南》方法论 · 2026-06-06*


## 2026-10-02 验证口径

历史评分用于内部排序，不能代表真实收益或用户采用。此次工具链维护实际复用了 Toolforge 的 verify-done 对工作台测试与交付记录做读回，并通过反例拒绝虚构的“全部生产部署与真实买方验收完成”。这只证明该具体检查有用，不证明本目录三个技能的内容效果。

## 许可

本项目采用 [MIT License](LICENSE) 开源许可。
