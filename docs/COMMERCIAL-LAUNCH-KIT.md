# Agent Skill Matrix · Commercial Launch & Distribution Kit

> 本套件面向仓库内 3 个可验证技能包（`xhs-hit-copywriter`、`data-report-pro`、`resume-star-optimizer`），提供诚实、克制、可直接上架的商品文案、定价阶梯与发布前自动核验门禁。
> 边界声明：本套件是发布准备材料与定价方案，不代表已完成平台审核、已产生公开成交或保证具体收益。

## 1. 产品与定价阶梯（Lead Magnet → Bundle → Custom Service）

| 层级 | 建议定位 | 价格区间 | 包含交付 | 转化目标 |
|---|---|---:|---|---|
| **Tier 0 · 免费引流技能** | 开源试吃（MIT） | `$0` | `resume-star-optimizer` 单包（含 STAR 五步流、量化追问防编造红线、3 份参考库与 8 个评测用例） | 让买家先用真实输入验证 Skill 工程结构与可控质量 |
| **Tier 1 · 三合一 Starter Pack** | Gumroad / YouMind / 技能市场 | `$9–$19`（一次性） | 全部 3 个技能包（`01-xhs-hit-copywriter` + `02-data-report-pro` + `03-resume-star-optimizer`）、完整 `references/`、可测试 HTML 报表脚本与跨平台安装说明 | 独立创作者、运营与个人效率用户即下即用 |
| **Tier 2 · 企业/个人定制工作台** | 高客单咨询与交付 | `¥999–¥2,999` / 项目 | 按真实业务 SOP 定制 1–3 个专属 Agent Skill、自动化校验测试集与私有部署交接；入口：[Z-Turns Services](https://zturnsgo.com/services) | 从低客单技能包承接定制化 AI 工作流需求 |

---

## 2. 上架文案模板（诚实口径，无虚构数据）

### A. Gumroad（English Starter Pack Listing）

- **Title**: `Agent Skill Starter Pack — 3 Production-Structured Skills for Claude Code, Codex & Agent Platforms`
- **Subtitle**: `Reusable SKILL.md workflows with reference packs, evaluation checklists, and a tested CSV-to-HTML data report generator.`
- **Suggested Price**: `$9` early-bird / `$19` standard (one-time download, no recurring lock-in).
- **What's inside**:
  1. **`xhs-hit-copywriter` (Chinese Xiaohongshu Notes)** — Title formulas, tone rules, compliance word checklist, and anti-generic writing guardrails. No external APIs required.
  2. **`data-report-pro` (CSV/Excel → HTML Visual Report)** — 3-stage analysis workflow (structure → distribution → anomalies/trends), design brief, Chart.js HTML template, synthetic sample CSV, and automated Python + Node tests.
  3. **`resume-star-optimizer` (STAR Bullet Rewriter)** — 5-step STAR breakdown with mandatory human-confirmation prompts for metrics so the model never fabricates numbers, plus action verbs and ATS keyword guides.
- **Compatibility & Honest Limits**:
  - Follows the open Agent Skills structure (`SKILL.md` YAML frontmatter + on-demand `references/`). Works with Claude Code, Codex, Coze, and ClawHub.
  - `data-report-pro` renders text and data tables offline; interactive charts load Chart.js from jsDelivr CDN (or can be inlined for air-gapped environments).
  - Skills standardize workflow quality, not guaranteed viral reach or job offers. Always test on synthetic data before running on private files.
- **Need a custom skill or team workflow?** Explore custom implementation options at [https://zturnsgo.com/services](https://zturnsgo.com/services).

### B. YouMind / 中文技能商店（扣子 / ClawHub）

- **标题**：`效率三件套 Agent Skill 精选包（小红书改写 / CSV 数据报告 / 简历 STAR 防编造优化）`
- **副标题**：`按《图解 Skill》渐进式披露规范打造：主文件克制 ≤500 行、重型词库拆 references/、自带评测题库与自动化脚本校验。`
- **建议定价**：单包免费试吃（简历 STAR）→ 全套 `$9–$19`（或等效人民币区间）→ 定制专属工作流 `¥999–¥2,999`。
- **交付清单**：
  - `01-xhs-hit-copywriter`：12 类标题公式 + 去 AI 味对照 + 违禁词自检表（纯文本，零依赖）。
  - `02-data-report-pro`：三阶段分析法 + 可脱机查看文本/表格的 HTML 模板 + Python/Node 自动化测试（图表依赖 Chart.js CDN，离线自动降级显示数据表）。
  - `03-resume-star-optimizer`：STAR 五步拆解 + 缺数强制追问不编造红线 + 强动词与 ATS 词库（含隐私脱敏提醒）。
- **定制服务入口**：如需将团队内部 SOP 封装为带自动评测门禁的专属 Skill，见 [https://zturnsgo.com/services](https://zturnsgo.com/services)。

### C. GitHub Marketplace / 开源仓库导流文案

```markdown
## Commercial Bundle & Custom Agent Workbench

- **Free to inspect (MIT)**: Try the open skill structure and automated verification harness directly from this repository.
- **Packaged Starter Bundle (`$9–$19`)**: Clean release archive with setup guide for Claude Code, Codex, Coze, and ClawHub.
- **Custom Skill & Workbench Engineering (`¥999–¥2,999`)**: Need bespoke SOP-to-Skill engineering, automated verification suites, or team rollout? See https://zturnsgo.com/services.
```

---

## 3. 上架前自动化核验门禁（打 Release Zip 前必跑）

在仓库根目录执行以下 3 条命令，全部通过方可打包上架：

```bash
npm test
npm run verify:urls
python3 -m unittest discover -s tests -v
```

核验范围：
1. 每个 `products/*/SKILL.md` 的 YAML frontmatter 合法、`name` 与目录 slug 一致、`description` 长度合规、正文 ≤500 行。
2. 打包完整性：`SKILL.md`、`README.md`、`PUBLISH-CHECKLIST.md`、`tests/test-cases.md`、`references/` 齐全，相对引用零断链，无内部临时文件。
3. 合规与安全：零硬编码密钥、零真实个人隐私、零本机绝对路径、无侵权与平台违规内容、外部链接均为可用 HTTPS（`--check-urls` 实测 HTTP 200）。
