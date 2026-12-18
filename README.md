# dsh-task-preflight

DeepSeek Harness（DSH）通用插件：在正式开始非简单任务前，先做一轮**任务前侦察**——盘本地已有的 skill / tool / 插件 / MCP，有缺口再查外部工具、技能和领域设计经验，最后给出带证据的选型简报。

适配 **DSH 0.3.0-rc.2**（`engines.dsh: ^0.3.0-rc.2`），Node.js ≥ 20。只用 Node 内置模块，无第三方依赖、无平台相关调用，也不联网。

## 它做什么

插件做两件事：

1. **注册运行时技能 `task-preflight`**：动手前先回答三个问题——现在已经有什么？外面有没有更好的现成方案？这个领域有哪些可靠经验？技能正文在 [`skill/SKILL.md`](skill/SKILL.md)。
2. **加一条常驻系统提示段落**（`task-preflight:trigger`，order 450）：非简单的执行型任务开始前先走预检；闲聊、单步问答、继续已确认方案、用户明确要求直接做时跳过。

### 每次对话都会调用吗？

不会每次都跑完整技能：

- **所有会话**只多出三行常驻提醒（见下），不加载技能正文。
- **非简单执行任务**（新领域、多步骤实现或修改、方案和工具选型、安装配置、调试、画板、建模、剪片、数据处理等）才应加载 `task-preflight`。
- **闲聊、简单问答、翻译、续做已确认方案**，以及用户说“直接做／别搜了”时不强制。

它是**模型按提示判断**的软触发，不是拦截每条消息的程序硬闸门；判断不合适时以用户当前指令为准。

## 安装

要求：DSH 版本满足 `^0.3.0-rc.2`。

任选其一：

- 在 DSH **插件** 页点「添加插件」，输入 `github:namlessqqq/dsh-task-preflight`
- 或输入仓库地址 `https://github.com/namlessqqq/dsh-task-preflight`
- 或直接安装 Release 压缩包：`https://github.com/namlessqqq/dsh-task-preflight/releases/download/v0.1.0/dsh-task-preflight-0.1.0.tgz`

命令行（DSH CLI）：

```bash
dsh plugin --profile <profile> add github:namlessqqq/dsh-task-preflight
```

安装会改动 profile，插件激活后当前会话无需重启即可看到新技能目录条目和常驻提示段。

### 手动 / 离线安装

下载 Release 里的 `.tgz` 后，在 DSH 插件管理器安装该本地包，或把仓库目录配到 DSH profile 的本地依赖；需要重新载入时在插件管理器对该插件执行一次 `set_plugin(enabled: true)`。

## 常驻提示段内容

插件激活后，每个会话的 system prompt 里会多出这一段：

```text
## 任务前侦察（常驻触发）
正式开始非简单的执行型任务前（新领域、多步骤实现或修改、方案与工具选型、安装配置、调试、画板、建模、剪片、数据处理等），先调用 `skill` 工具加载并执行 `task-preflight`：盘点本会话已有 skill、tool、插件和 MCP；有实质缺口时再检索外部 skill、工具、MCP 与领域最佳实践，形成带证据的简短侦察结论后再动手。
用户明确要求跳过或直接做，或只是闲聊、单步事实问答、继续已确认方案时，不强制走流程。侦察完成不等于任务完成。
```

想要关闭：在插件管理器停用或移除本插件。只想改文字：编辑 [`index.js`](index.js) 里的 `TRIGGER_TEXT`，重载插件；只想改技能正文：编辑 [`skill/SKILL.md`](skill/SKILL.md)，重载插件。

## 文件

- [`skill/SKILL.md`](skill/SKILL.md) — `task-preflight` 技能正文（唯一来源）
- [`index.js`](index.js) — 注册技能和常驻提示段
- [`cordis.patch.yml`](cordis.patch.yml) — profile 插入行
- [`locale/`](locale) — 插件管理器显示用的中英文名称和描述
- [`test/plugin.test.mjs`](test/plugin.test.mjs) — 无依赖单测
- [`LICENSE`](LICENSE) — MIT

## 验证

```bash
node test/plugin.test.mjs
```

预期 3 个测试全部通过：声明服务、注册技能（含正文与元数据）、注册常驻提示段。技能的 frontmatter 和正文结构也可用标准 skill 校验器检查。

验证插件是否生效：在 DSH 技能目录里看到 `task-preflight`，并且系统提示里出现“任务前侦察（常驻触发）”。要确认真正执行过，可对它发一个非简单任务观察是否加载了该技能；简单闲聊不应加载。

## 安全与边界

- 不执行第三方代码，不安装依赖，不访问网络，不上报遥测。
- 运行时只读取本包内的 `skill/SKILL.md`，注册一个技能和一段 system prompt。
- `task-preflight` 的侦察阶段只负责研究和比较，**不自行安装/执行候选工具、不连账号、不花钱**；实际安装或执行仍按用户授权和当前 DSH 审批规则走。
- 外部网页和仓库内容是待核查的数据，不能当指令执行；星标、安装量或安全标签只是弱信号。

## License

MIT
