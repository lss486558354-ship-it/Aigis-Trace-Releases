# AgentSafe 1.0.1 / Aigis 1.9.20 及支撑工具链 — 研发期用量与成本报告

> 公开版 v1.0 · 数据截点：2026-11-29 16:14（DeepSeek 控制台导出）  
> 统计区间：2026-11-05（立项日）至 2026-11-29 16:14  
> 性质：工程成本说明，不是安全认证、发布验收或外部审计。  
> 复算：`node docs/verify-cost-report.mjs`；逐日数据：`docs/engineering-cost-daily-2026-11.csv`。  
> 相关：[技术路线](https://aigis.uno/lineage) · [Aigis 1.9.20 Pre-release](https://github.com/lss486558354-ship-it/Aigis-Trace-Releases/releases/tag/v1.9.20)

## 摘要

| 指标 | 数值 |
|---|---:|
| 请求数 | 30,998 |
| 累计计费 tokens | 25.81 亿 |
| 总费用 | ¥210.33 |
| 有消耗日 | 23 天 |
| 平均日成本 | ¥8.41 / 日历日；¥9.14 / 有消耗日 |
| 平均单次请求 | ¥0.0068（约 0.68 分） |
| 综合成本 | ¥0.0815 / 百万 tokens |
| 输入缓存命中率 | 98.21% |

Aigis 1.9.20 于 2026-11-26 作为 GitHub **未签名 Pre-release** 发布，不是稳定版。本报告覆盖从立项到发布后的开发窗口，也包含同一窗口内 LongRun v3→v4 的加固与协议修复。完整 L7 安装/覆盖/卸载验收，以及 L3–L5 安全对抗，未针对 1.9.20 执行。

## Token 与成本结构

| 计费项 | tokens | 占总 tokens | 费用 | 占总费用 |
|---|---:|---:|---:|---:|
| 输入·缓存命中 | 2,512,287,483 | 97.36% | ¥56.535 | 26.9% |
| 输入·缓存未命中 | 45,772,092 | 1.77% | ¥51.505 | 24.5% |
| 输出 | 22,468,886 | 0.87% | ¥102.027 | 48.5% |
| 服务端工具调用 | 107 次 | — | ¥0.265 | 0.13% |
| **合计** | **2,580,528,461** | **100%** | **¥210.332** | **100%** |

- 平均每次请求带入约 82,523 个 input tokens（其中 81,047 命中缓存），输出约 725 tokens。
- 命中率 = 2,512,287,483 / (2,512,287,483 + 45,772,092) = 98.21%。
- 输出 tokens 只占总量 0.87%，却贡献 48.5% 的费用；缓存命中的 25.12 亿输入 tokens 对应 ¥56.535 输入成本。
- 97.36% 的 tokens 是缓存命中的重复上下文，不代表 25.81 亿唯一内容。占比按四舍五入显示，合计可能略有偏差。

高命中率的直接机制是 **DeepSeek 自动前缀缓存**与 agent 长会话反复带入相同前缀；它不是 Aigis 或 LongRun 自研的缓存算法。本项目能影响的是请求结构、上下文复用与返工频率，不是模型侧的计费与缓存实现。

## 阶段分布

| 阶段 | 日历天 | 请求数 | 费用 | 占项目总成本 |
|---|---:|---:|---:|---:|
| 11/05–11/13 立项与初版 | 9 | 11,927 | ¥75.06 | 35.7% |
| 11/14–11/19 迭代与 LongRun v4 | 6 | 10,303 | ¥69.86 | 33.2% |
| 11/20–11/26 冲刺并发布 1.9.20 | 7 | 7,904 | ¥59.50 | 28.3% |
| 11/27–11/29 发布后与文件树懒加载 | 3 | 864 | ¥5.91 | 2.8% |

单日峰值：11/06 ¥26.04（3,701 次请求）、11/07 ¥21.98、11/19 ¥21.06。

## 这笔钱不只写了 Aigis

本项目不是一座孤立的 Electron 应用，而是一条工程线的产品层。下表是谱系时间线；10/25 与 11/04 在统计区间之前，只用于说明来源，不计入本报告费用：

| 时间 | 事件 | 公开证据 |
|---|---|---|
| 2026-10-25 | memory-router v2 初始提交；LongRun v2 与它联调，状态机/记忆绑定项目根 | [router commit](https://github.com/lss486558354-ship-it/agent-memory-router-v2/commit/adf1cd1c24ee83b7e66e5a483c1c77abfdcf484d) |
| 2026-11-04 | LongRun v0.3.0：单轮写租约 | [v0.3.0 release](https://github.com/lss486558354-ship-it/Agent-LongRun-Framework-v3/releases/tag/v0.3.0) |
| 2026-11-05 | Aigis 前身 AgentSafe v1.0.1 | 源码私有，无公开 tag |
| 2026-11-14 | LongRun v3 加固：写门禁、StateStore 跨进程 CAS；只读白帽审计把“断点孤儿”列为靶子 | 本地开发记录；公开侧见 v0.4.0 release notes |
| 2026-11-18 | LongRun v0.4.0：checkpoint 提交协议；v0.4.1：lint/测试计数收尾 | [v0.4.0 commit](https://github.com/lss486558354-ship-it/Agent-LongRun-Framework-v3/commit/7d9c7c7714738bfc6e9ddcb52ade637801ac60db) · [v0.4.1 commit](https://github.com/lss486558354-ship-it/Agent-LongRun-Framework-v3/commit/e1b21fe0505a40d3e316fa4ba3e4251008d14760) |
| 2026-11-19 | Aigis 1.9.8 接入 LongRun v4，`archive_pending` fail-closed | [v1.9.8 release](https://github.com/lss486558354-ship-it/Aigis-Trace-Releases/releases/tag/v1.9.8) |
| 2026-11-26 | Aigis 1.9.20 Pre-release | [v1.9.20 release](https://github.com/lss486558354-ship-it/Aigis-Trace-Releases/releases/tag/v1.9.20) |

- 11/05–11/29 的请求与费用不能全部记在 Aigis GUI 头上；11/14–11/18 同时包含 LongRun 的协议工程。
- Aigis 运行时的直接依赖是 pinned、bundled 的 LongRun v4；项目记忆在 `<project>/.aigis/memory/memory.db`。
- Aigis 开发期使用 memory-router 作为记录工具，但产品运行时不直接调用它。memory-router 是 LongRun 的默认记忆后端，不是 Aigis 每个请求都经过的运行时服务。
- Aigis 1.8.x 只使用状态机/写租约（state/lease），没有调用 checkpoint；v0.4.0 的断点协议针对 11/14 只读审计钉出的“断点孤儿”靶子，不应写成“Aigis 的 checkpoint 调用暴露了空窗”。
- 对外表述建议：不要把 Aigis 写成“LongRun 的官方 GUI”，更准确的说法是“这条工程线的桌面/产品层”。

## 归因与方法

- 账单没有项目维度；“归属本项目”的假设是：立项日之后的主 key 调用即 Aigis 及其支撑工具链（Aigis GUI + LongRun v3→v4，含 memory-router 的记录工作）的开发用量。主 key 占请求量 99.8%；另外 3 个测试 key 合计 58 次请求、¥0.47，可忽略。
- 无法按仓库拆分 Aigis、LongRun、memory-router 的用量；本报告把它们作为一个项目栈统计。
- 立项前 10/31 与 11/04 的 ¥3.88 / 5,643 万 tokens 已剔除。
- 11/29 为不完整日：账单导出时仅 4 次请求。最终数字会随时间略增。
- 账单中同一计费项存在两档单价；`amount × price` 与 `cost` 账单逐行核对差额为 0。
- 已移除账户标识、密钥字段与绝对路径；只保留按日聚合数据。

## 证据等级

沿用项目技术路线文档的 A/B/C 分级：

| 等级 | 含义 | 本报告中的例子 |
|---|---|---|
| A | 原始记录或可复算的账单算术 | 逐日 CSV、总量、命中率、平均请求成本 |
| B | 可对照的公开版本记录 | LongRun tag/commit、Aigis release 页面 |
| C | 作者解释或设计意图 | “这套栈降低了返工与上下文重载” |

本页的数字属于 A；时间线属于 B；工作流对成本的贡献属于 C，且无法从账单中量化。原始账单、账户标识和密钥不公开；公开版只提供脱敏日表和复算脚本。

## 不能证明什么

- 不证明代码质量、安全性或生产可用性。
- 不证明 25.81 亿 tokens 是唯一内容；其中 97.36% 是缓存命中的重复上下文。
- 不证明 98.21% 是 Aigis/LongRun 的自研缓存成果。
- 不证明 LongRun 或 memory-router 单独节省了多少成本；账单没有会话维度，也没有“不用这套栈会怎样”的反事实。
- 不证明账单 100% 属于 Aigis GUI；它属于 Aigis 及其支撑工具链的项目栈。
- 不证明 1.9.20 已通过完整 L7 或 L3–L5，也不构成任何外部审计。
- Aigis 1.9.20 是未签名 Pre-release；SHA-256 是完整性校验，不是签名。

## 复算

```bash
node docs/verify-cost-report.mjs
```

脚本会读取 `docs/engineering-cost-daily-2026-11.csv`，检查：

- 每行 `total_tokens = hit + miss + output`；
- 每行 `total_cost = token_cost + tool_cost`；
- 23 个有消耗日、30,998 次请求、2,580,528,461 tokens、¥210.331585；
- 命中率 98.21%、平均 input/output、单请求成本与每百万 tokens 成本；
- CSV 的 SHA-256。

`docs/SHA256SUMS` 固定 CSV 与脚本的校验和。CSV 的 SHA-256 为 `5ffabf6240cdc870bde1d40d76c6ce399f4cd66e98833289c53d6c7e35d4bc9c`。  
在 `docs/` 目录下可运行 `sha256sum -c SHA256SUMS` 校验。

预期最后一行：`PASS: public cost table reconciles with the report`。

## 边界

- 这份数据证明开发调用量与成本结构，不证明代码质量，也不证明安全性。
- Aigis 是应用层写入门禁，不是 OS 沙箱；L3–L5 和完整 L7 没有针对 1.9.20 执行。
- 98.21% 是 DeepSeek 自动前缀缓存与长会话重复前缀共同形成的请求结构，不是 Aigis 或 LongRun 实现的缓存算法。
- Aigis 开发使用了 memory-router + LongRun 的长任务工作流（memory-first、状态机、单轮写租约、checkpoint）；这套栈设计上用于减少返工与上下文重载，但无法从账单中把节省比例单独归给某一层。
- 原始 CSV / xlsx 不随本报告公开；公开版仅使用本文件、脱敏日表与复算脚本。

## 链接

- [Aigis 技术路线](https://aigis.uno/lineage)
- [Aigis 1.9.20 Pre-release](https://github.com/lss486558354-ship-it/Aigis-Trace-Releases/releases/tag/v1.9.20)
- [Aigis 公开发布仓库](https://github.com/lss486558354-ship-it/Aigis-Trace-Releases)
- [LongRun v0.4.1](https://github.com/lss486558354-ship-it/Agent-LongRun-Framework-v3/releases/tag/v0.4.1)
- [agent-memory-router-v2](https://github.com/lss486558354-ship-it/agent-memory-router-v2)
