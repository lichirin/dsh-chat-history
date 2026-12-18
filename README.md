# 对话目录 dsh 插件

在 DeepSeek Harness 的会话头部增加一个「目录」标签，把本会话里你发出的用户消息整理成可点击的目录；点一条即可回到对话并定位到对应消息。

这是 [Stylelinzzz/dsh-chat-history](https://github.com/Stylelinzzz/dsh-chat-history) 的本地适配分支，包名 `dsh-chat-history-fix`，由 lichirin 维护。来源和许可证见 [来源说明.md](来源说明.md)。

## 当前版本

- 包版本：`0.3.0-local.1`
- 适配：DeepSeek Harness `0.3.0-rc.2`
- `engines.dsh`：`^0.3.0-rc.2`
- 测试环境：Desktop profile（`desktop`）

## 功能

- 在「对话 / 轨迹」旁增加「目录」标签。
- 收录本会话的 `user` 消息和回合运行中追加的 `steering` 消息；`steering` 行带「追加」标记。
- 只有图片或文件、没有文字的消息也会列出（显示为「图片消息 / 文件消息 / 附件消息」）；有文字又有附件时显示附件数量。
- 列表单行显示，鼠标悬停可看到完整消息文本。
- 目录打开时自动继续加载更早的历史；加载失败或连续无进展时会停止并显示「重试」，不再无限发出请求。
- 点击一条：切回「对话」、滚动到对应消息并短暂高亮；页面存活期间记住上一次跳转的条目。
- 使用当前版本的 `useChat` / `useConversation` 数据源，并尊重会话的 inherited-history 折叠状态。
- 不占用 `details` 槽位，不影响官方工具调用详情和官方轮次侧栏。

## 安装

### 从 GitHub 安装

如果当前 DSH 的插件安装支持 GitHub 规格：

```sh
dsh plugin --profile desktop add "github:lichirin/dsh-chat-history"
```

### 从本地克隆安装

```sh
git clone https://github.com/lichirin/dsh-chat-history.git
dsh plugin --profile desktop add "link:<克隆下来的目录>"
```

也可以在 Desktop 的 **设置 → 插件** 中使用“添加插件”选择这个目录。

装好后在会话头部看到「对话 / 轨迹 / 目录」。若原先装过 `0.2.2-local.1` 或更早版本，请更新包并重启或让插件管理器重新加载。

## 使用

1. 打开任一会话，点头部「目录」标签。
2. 目录按消息顺序列出本会话的用户消息；等待顶部状态变为「共 N 条」，或直接滚动查看已加载的条目。
3. 点任意条目，会切回「对话」并定位到那条消息。
4. 如果历史加载失败，列表底部会显示「重试」。

## 兼容性说明

本版针对 DeepSeek Harness `0.3.0-rc.2` 的客户端 API 做了更新：

- 聊天节点由 `useChat(snapshot => snapshot.order / snapshot.nodes)` 提供。
- 用户消息分类包含 `user` 和 `steering`。
- 历史状态读取 `hasMore`、`loadingOlder`、`historyLoadStatus`，并读取 `useConversation` 的 `inheritedHistoryFolded`。
- 视图切换：0.3.0-rc.2 的 `openView` 只对声明了 `accepts` 的 View 生效，而 Chat View 没有声明 `accepts`，因此调用 `openView("chat")` 不会切回对话。本版改为解析槽位里 `id: "chat"` 的标签，直接点击对应的 `[role="tab"]` 按钮（保留 `openView` 调用作为未来版本兼容尝试），并支持中文、英文、日文、俄文标签文本回退。
- 引擎范围从旧版的 `<0.3.0` 提升到 `^0.3.0-rc.2`。

## 已知限制

- 当前 DSH 的 Conversation view focus 契约只定义了 tool-call / request，没有单条消息 focus；本插件因此仍按 `data-chat-anchor-key` 查找 DOM 后 `scrollIntoView`。目标消息必须已经渲染在 Chat 窗口中。目录会主动把历史加载到当前窗口，但在极长会话或继承历史被折叠时，如果目标不在 DOM 中，点击可能只切回对话而不会定位。
- 切回对话依赖会话头部的 `[role="tab"]` 标签按钮；如果用户把「对话」标签收进了标签栏的“更多”菜单，或者未来版本改变了标签栏 DOM，插件会找不到按钮，点击目录只会高亮条目而不会切换视图。
- 目录打开时会连续加载全部历史，极长会话会有额外请求和渲染成本。
- 界面文案提供简体中文和英文，未提供其他语言字典。
- 仅收录 `user` / `steering` 消息，不收录工具、命令、系统注入、问题回复等节点。
- 继承历史被折叠时，目录不会绕过折叠去加载更早的历史。

## 版本记录

### 0.3.0-local.1

- 适配 DSH `0.3.0-rc.2`。
- 收录 `steering` 用户消息。
- 图片/文件-only 消息显示占位条目；文本+附件显示附件数量。
- 悬停使用完整文本，列表显示截断，并修复此前悬停也只有 48 字的问题。
- 增加历史加载失败/无进展提示与重试。
- 尊重 `inheritedHistoryFolded`。
- 记住并高亮上一次跳转条目。
- 更新类型声明、插件图标、locale 元数据、引擎范围。

### 0.2.2-local.1（本版已包含）

- 用 `useChat` 的 order 长度测量翻页进度，并在翻页后等待一帧。
- 手动翻页时调用 `consumeOlder()`。
- 视图切换不再向 `openView` 传旧版 focus 参数。
- 增加插件 locale 元数据和图标。

### 0.1.7-local.1

- 初次将上游插件适配到 `useChat` 数据源。

## 开发

- 纯 client 插件：`lib/client.js` 由 `window.__ModuleLoader__.load({ id, factory })` 手写加载。
- 修改 `lib/client.js` 后，profile 的 `client-hmr` 会重新加载 bundle；修改 `package.json`、`cordis.patch.yml` 或新增文件后，需要让 profile 重新组合或重启。
- 修改后可以运行 `node --check lib/client.js` 做语法检查。

## 机制要点

- 数据源：`useChat` 的 `order` + `nodes.get(key)`，过滤 `kind === "user" || kind === "steering"`。
- 文本提取：`ContentBlock` 中的 `text` 块；`image`/`file` 块计数用于无文本消息的占位标签。
- 分页：`session.loadOlder()` / `consumeOlder()`，由 `hasMore`、`loadingOlder`、`historyLoadStatus` 驱动。
- 跳转：通过槽位标签解析 chat 标签并点击对应 tab 切回 chat 视图（`openView("chat")` 在当前版本的 Chat View 上是无操作，只作为兼容尝试），随后轮询 `[data-chat-anchor-key]`，找到目标后 `scrollIntoView` 并设置 1.5 秒的高亮属性。

## 许可证

MIT。详见 [LICENSE](LICENSE) 和 [来源说明.md](来源说明.md)。
