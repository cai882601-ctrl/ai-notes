# Craft.do 原子级功能深度报告

> **调研日期**: 2026-01-30
> **调研版本**: Craft.do Web 版本
> **报告类型**: 原子级 (Atomic-Level) 功能拆解

---

## 目录

1. [整体架构](#1-整体架构)
2. [文档编辑器](#2-文档编辑器)
3. [右侧边栏功能面板](#3-右侧边栏功能面板)
4. [左侧导航栏](#4-左侧导航栏)
5. [任务管理系统](#5-任务管理系统)
6. [日历系统](#6-日历系统)
7. [AI 功能体系](#7-ai-功能体系)
8. [分享与导出](#8-分享与导出)
9. [Block 交互细节](#9-block-交互细节)
10. [功能对比与借鉴建议](#10-功能对比与借鉴建议)

---

## 1. 整体架构

### 1.1 三栏布局

```
┌──────────────────────────────────────────────────────────────────────────────┐
│  [Logo] [Sidebar Toggle]  [面包屑导航]         [Share] [Bell] [Help] [Toggle] │
├────────────────┬─────────────────────────────────────────┬───────────────────┤
│                │                                         │                   │
│   LEFT SIDEBAR │           DOCUMENT EDITOR               │   RIGHT SIDEBAR   │
│    (~280px)    │              (主内容区)                  │     (~300px)      │
│                │                                         │                   │
│  - Space选择器  │   ┌─────────────────────────────────┐   │  - Insert Tab     │
│  - New Document│   │        Block-based Editor       │   │  - Format Tab     │
│  - All Docs    │   │                                 │   │  - Style Tab      │
│  - Tasks       │   │    每个文本块都有悬浮操作按钮     │   │  - Info Tab       │
│  - Calendar    │   │                                 │   │                   │
│  - Imagine     │   └─────────────────────────────────┘   │                   │
│  - Shared      │                                         │                   │
│  - Starred     │                                         │                   │
│  - Folders     │                                         │                   │
│  - Tags        │                                         │                   │
│                │   [Folder Nav]     [AI Assistant FAB]   │                   │
└────────────────┴─────────────────────────────────────────┴───────────────────┘
```

### 1.2 URL 结构

| 页面类型 | URL 格式 |
|:--------|:---------|
| 文档编辑 | `/editor/d/{space_id}/{doc_id}` |
| 所有文档 | `/s/{space_name}--{space_id}/all` |
| 任务页面 | `/s/{space_name}--{space_id}/tasks/{filter}` |
| 日历页面 | `/s/{space_name}--{space_id}/calendar` |
| AI Imagine | `/s/{space_name}--{space_id}/imagine` |
| 文件夹 | `/s/{space_name}--{space_id}/f/{folder_name}--{folder_id}` |

---

## 2. 文档编辑器

### 2.1 Block 基础结构

每个内容单元都是一个独立的 Block，具有以下元素：

```
┌─────────────────────────────────────────────────────────────────┐
│  [Drag Handle]  [Block Content Area]                            │
│                                                                 │
│  悬浮时显示:                                                     │
│  ├── [Reaction Icon] - 添加表情反应                              │
│  ├── [Comment Icon] - 添加评论                                   │
│  ├── [Plus Bubble] - 在下方插入新 Block                          │
│  ├── [Assistant Icon] - 调用 AI 助手                             │
│  ├── [Expand/Contract] - 展开/折叠子内容                         │
│  └── [Ellipsis Menu] - 更多操作                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 2.2 文档侧边栏 (Document Sidebar)

位于编辑器左侧的文档信息面板：

| 标签页 | 功能 |
|:------|:-----|
| **目录** (Table of Contents) | 自动生成的文档大纲，点击可跳转 |
| **任务** (Tasks) | 文档内的任务列表 |
| **附件** (Attachments) | 文档内的文件附件列表 |
| **搜索** (Search) | 文档内搜索功能 |

### 2.3 快捷输入

| 快捷键/输入 | 功能 |
|:-----------|:-----|
| `x` + 空格 | 创建任务 (Checkbox) |
| `#` | 标题 |
| `-` | 无序列表 |
| `1.` | 有序列表 |
| `>` | 引用块 |
| ` ``` ` | 代码块 |

---

## 3. 右侧边栏功能面板

### 3.1 Insert Tab (插入选项卡)

| 分类 | 功能项 |
|:----|:-------|
| **基础** | Text, Page, Card |
| **媒体** | File Attachment, Image, Image from Unsplash |
| **高级** | Code Block, Whiteboard, TeX Formula |
| **结构** | Collection, Insert Line, Insert Page Break, Insert Table |

#### 3.1.1 Page vs Card 的区别

| 属性 | Page | Card |
|:----|:-----|:-----|
| 导航 | 点击进入独立页面 | 内联展开/折叠 |
| 层级 | 创建子文档 | 创建内容分组 |
| URL | 有独立 URL | 无独立 URL |
| 样式 | 继承/独立样式 | 继承父文档样式 |

### 3.2 Format Tab (格式选项卡)

#### 3.2.1 TEXT 文本样式

| 样式 | 用途 | 视觉特征 |
|:----|:-----|:---------|
| Title | 文档标题 | 最大字号，衬线字体 |
| Subtitle | 副标题 | 中等字号 |
| Heading | 章节标题 | 粗体，较大字号 |
| Strong | 强调段落 | 粗体正文 |
| Body | 正文 | 默认样式 |
| Caption | 说明文字 | 小字号，灰色 |

#### 3.2.2 GROUPS 分组

| 选项 | 功能 |
|:----|:-----|
| Page | 将选中 Block 转为 Page |
| Card | 将选中 Block 转为 Card |
| Card Style Selector | 选择 Card 样式 |

#### 3.2.3 行内格式化

| 格式 | 图标 | 说明 |
|:----|:-----|:-----|
| Bold | **B** | 粗体 |
| Italic | *I* | 斜体 |
| Strikethrough | ~~S~~ | 删除线 |
| Code | `</>` | 行内代码 |

#### 3.2.4 列表类型

| 类型 | 图标 | 功能 |
|:----|:-----|:-----|
| Checkbox | ☑ | 任务复选框 |
| Toggle | ▶ | 可折叠列表 |
| Bulleted List | • | 无序列表 |
| Numbered List | 1. | 有序列表 |

#### 3.2.5 缩进控制

| 操作 | 功能 |
|:----|:-----|
| Decrease Indent | 减少缩进 |
| Increase Indent | 增加缩进 |

#### 3.2.6 文本对齐

| 对齐方式 | 说明 |
|:--------|:-----|
| Left | 左对齐 (默认) |
| Center | 居中 |
| Right | 右对齐 |
| Justify | 两端对齐 |

#### 3.2.7 DECORATIONS 装饰

| 类型 | 功能 |
|:----|:-----|
| Focus | 聚焦模式 - 高亮当前 Block |
| Block | 块级装饰 - 添加背景框 |

#### 3.2.8 COLOR 颜色 (12色)

文本颜色选项：
- 红色、橙色、黄色、绿色
- 蓝色、紫色、粉色、青色
- 棕色、灰色、黑色、白色

#### 3.2.9 FONT 字体

| 字体 | 特征 |
|:----|:-----|
| Default | 系统默认无衬线 |
| Serif | 衬线字体 (类似 Georgia) |
| Mono | 等宽字体 (代码风格) |
| Round | 圆体字体 (友好风格) |

### 3.3 Style Tab (样式选项卡)

#### 3.3.1 Custom Style 自定义样式

| 选项 | 功能 |
|:----|:-----|
| Paintbrush Icon | 应用自定义样式 |
| All Styles | 查看所有预设样式 |

#### 3.3.2 COLOR 颜色设置

| 设置项 | 功能 | 控件 |
|:------|:-----|:-----|
| Reset | 重置所有颜色 | 按钮 |
| Backdrop | 页面背景色 | 颜色选择器 |
| Document Color | 文档区域背景色 | 颜色选择器 |
| Text Color | 全局文本颜色 | 颜色选择器 |

#### 3.3.3 COVER 封面

| 设置项 | 功能 |
|:------|:-----|
| Cover Image | 添加文档封面图片 |
| Plus Button | 上传/选择封面 |

#### 3.3.4 SEPARATOR STYLE 分隔线样式

| 样式 | 视觉效果 |
|:----|:---------|
| Line | 简洁直线 |
| Washi Tape | 和纸胶带风格 |
| Doodle | 手绘涂鸦风格 |

#### 3.3.5 FONT 字体 (全局)

同 Format Tab 的字体选项

#### 3.3.6 ADVANCED 高级设置

| 选项 | 功能 |
|:----|:-----|
| Wide Page | 宽页面模式 (Toggle 开关) |

### 3.4 Info Tab (信息选项卡)

#### 3.4.1 Page Info 子标签

**PROPERTIES 属性**

| 属性 | 说明 |
|:----|:-----|
| Created | 创建时间 (可点击查看详情) |
| Updated | 更新时间 (可点击查看详情) |
| Author | 作者名称 |

**DOCUMENT REVIEW (NEW) 文档审核**

| 功能 | 说明 |
|:----|:-----|
| Check Grammar and Spelling | 检查语法和拼写 |
| Get Feedback on Structure | 获取结构反馈 |
| Check Tone of Voice | 检查语气语调 |
| Ensure Clarity | 确保清晰度 |

**ACTIONS 操作**

| 操作 | 图标 | 功能 |
|:----|:-----|:-----|
| Present | ▶ | 演示模式 |
| Move To... | 📁 | 移动到其他文件夹 |
| Duplicate | 📄📄 | 复制文档 |
| Star Document | ⭐ | 收藏文档 |
| View Backups | ↺ | 查看历史备份 |
| Delete | 🗑 | 删除文档 |

**LOCATION 位置**

显示当前文档所在文件夹路径

**STATS 统计 (PLUS 功能)**

| 统计项 | 说明 |
|:------|:-----|
| Words | 字数统计 |
| Characters | 字符统计 |
| Block Count | Block 数量 |
| Reading Time | 预估阅读时间 |

#### 3.4.2 Actions 子标签

与 Page Info 中的 ACTIONS 相同

---

## 4. 左侧导航栏

### 4.1 Space 选择器

```
┌──────────────────────────┐
│  [Avatar] Space Name ▼   │
└──────────────────────────┘
```

- 显示当前 Space 名称
- 带用户头像
- 下拉可切换 Space

### 4.2 主导航项

| 导航项 | 图标 | 功能 | 附加操作 |
|:------|:-----|:-----|:---------|
| New Document | 📄+ | 创建新文档 | - |
| All Docs | 📄📄 | 所有文档 | 显示数量徽章 |
| Tasks | ☑ | 任务管理 | **+** 快速添加任务 |
| Calendar | 📅 | 日历视图 | **•** 定位到今天 |
| Imagine | ☁️ | AI 功能中心 | - |
| Shared With Me | 👥 | 共享文档 | 显示数量徽章 |

### 4.3 Starred 收藏区

| 元素 | 说明 |
|:----|:-----|
| 标题 | "Starred" |
| **+** 按钮 | 添加收藏 |
| ▼ 箭头 | 展开/折叠 |
| 空状态 | "Star Docs to keep them close" |

### 4.4 Folders 文件夹区

| 元素 | 说明 |
|:----|:-----|
| 标题 | "Folders" |
| **+** 按钮 | 创建新文件夹 |
| ▼ 箭头 | 展开/折叠 |
| 文件夹项 | [Emoji] [▼展开] [名称] [数量] |
| Unsorted | 📥 未分类收件箱 |

文件夹特性：
- 支持 Emoji 作为文件夹图标
- 可折叠展开子文件夹
- 显示文档数量

### 4.5 Tags 标签区

| 元素 | 说明 |
|:----|:-----|
| 标题 | "Tags" |
| **+** 按钮 | 创建新标签 |
| ▼ 箭头 | 展开/折叠 |
| 空状态 | "Pin your key tags for quick access" |

### 4.6 底部工具栏

| 按钮 | 功能 |
|:----|:-----|
| Desktop Icon | 下载/打开桌面应用 |
| Download Icon | 导出功能 |

---

## 5. 任务管理系统

### 5.1 Tasks 页面结构

```
┌──────────────────────────────────────────────────────────────┐
│  Tasks                                          [Filter ☰]   │
├──────────────────────────────────────────────────────────────┤
│  [📥 Inbox] [☀️ Today] [📅 Upcoming] [📋 All Tasks]           │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  空状态: "Well done, all your tasks are organized!"          │
│                                                              │
│                      [Add Task]                              │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

### 5.2 任务过滤器

| 过滤器 | 图标 | 功能 |
|:------|:-----|:-----|
| Inbox | 📥 | 未分配日期的任务 |
| Today | ☀️ | 今日任务 |
| Upcoming | 📅 | 即将到期的任务 |
| All Tasks | 📋 | 所有任务 |

### 5.3 创建任务对话框

```
┌──────────────────────────────────────────────────────────────┐
│  [📥 Inbox ▼]                                     [✕ 关闭]   │
├──────────────────────────────────────────────────────────────┤
│  ┌────────────────────────────────────────────────────────┐  │
│  │ New Task                                               │  │
│  └────────────────────────────────────────────────────────┘  │
│                                                              │
│  [📅 Schedule]  [🚩 Flag]                      [Create]      │
└──────────────────────────────────────────────────────────────┘
```

#### 5.3.1 任务属性

| 属性 | 功能 |
|:----|:-----|
| 收件箱选择器 | 选择任务所属收件箱/项目 |
| 任务内容 | 多行文本输入 |
| Schedule | 设置截止日期 |
| Flag | 设置优先级标记 |

### 5.4 日期选择器

```
┌──────────────────────────────────────────────────────────────┐
│  Date: [输入框]                         [📅 Today]           │
├──────────────────────────────────────────────────────────────┤
│               January                                        │
│         [<]    [●]    [>]                                    │
├──────────────────────────────────────────────────────────────┤
│   M    T    W    T    F    S    S                            │
│  29   30   31    1    2    3    4                            │
│   5    6    7    8    9   10   11                            │
│  12   13   14   15   16   17   18                            │
│  19   20   21   22  [23]  24   25                            │
│  26   27   28   29   30   31    1                            │
├──────────────────────────────────────────────────────────────┤
│  [⏰ Remind Me... +]                                         │
│  [↻ Repeat... >]                                             │
└──────────────────────────────────────────────────────────────┘
```

### 5.5 重复任务选项

| 选项 | 说明 |
|:----|:-----|
| Daily | 每天 |
| Every Weekday (Mon – Fri) | 工作日 |
| Weekly (Fridays) | 每周 (当前星期几) |
| Monthly (30.) | 每月 (当前日期) |
| Yearly (January 30) | 每年 (当前日期) |
| Custom... | 自定义重复规则 |

---

## 6. 日历系统

### 6.1 日历页面布局

采用垂直时间线布局，非传统月历网格：

```
┌──────────────────────────────────────────────────────────────┐
│  Calendar                                         [⋮ More]   │
├──────────────────────────────────────────────────────────────┤
│                    [↑ Show Previous Days]                    │
├──────────────────────────────────────────────────────────────┤
│  Jan 30    Today      Friday                                 │
│            [☑ Add Task]  [📅 Create Daily Note]              │
├──────────────────────────────────────────────────────────────┤
│  Jan 31    Tomorrow   Saturday                               │
│            [☑ Add Task]  [📅 Create Daily Note]              │
├──────────────────────────────────────────────────────────────┤
│  Feb 1               Sunday                                  │
│            [☑ Add Task]  [📅 Create Daily Note]              │
├──────────────────────────────────────────────────────────────┤
│  ...                                                         │
├──────────────────────────────────────────────────────────────┤
│                    [↓ Show Next Month]                       │
└──────────────────────────────────────────────────────────────┘
```

### 6.2 日期卡片元素

| 元素 | 说明 |
|:----|:-----|
| 日期 | Jan 30 格式 |
| 相对时间 | Today / Tomorrow / 无 |
| 星期 | Friday, Saturday... |
| Add Task | 为该日期添加任务 |
| Create Daily Note | 创建日记文档 (URL格式: `{space_id}/{YYYY.MM.DD}`) |

### 6.3 特殊标记

- **Today** - 当天会有 "Today" 标签高亮
- **Tomorrow** - 明天会有 "Tomorrow" 标签

---

## 7. AI 功能体系

### 7.1 Imagine 页面 (AI 中心)

```
┌──────────────────────────────────────────────────────────────┐
│                                                              │
│   Imagine the possibilities                                  │
│   when everything's connected to Craft.                      │
│                                                              │
├──────────────────────────────────────────────────────────────┤
│  Your MCP Connections                                        │
│  ┌────────────────────────────────────────────────────────┐  │
│  │ [+ Create Your First MCP Connection]                   │  │
│  │   For AI tools to access your docs                     │  │
│  └────────────────────────────────────────────────────────┘  │
├──────────────────────────────────────────────────────────────┤
│  Your API Connections                                        │
│  ┌────────────────────────────────────────────────────────┐  │
│  │ [+ Add Your First API Connection]                      │  │
│  │   For building workflows and shortcuts                 │  │
│  └────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────┘
```

#### 7.1.1 MCP Connections

- 允许外部 AI 工具访问 Craft 文档
- 支持 Model Context Protocol (MCP) 标准

#### 7.1.2 API Connections

- 用于构建工作流和快捷操作
- 可与第三方服务集成

### 7.2 AI Assistant (内联助手)

#### 7.2.1 助手面板布局

```
┌──────────────────────────────────────────────────────────────┐
│  [☰]  New Chat                          [✏️ New] [✕ Close]   │
├──────────────────────────────────────────────────────────────┤
│  [✓] Getting Started 👋                                      │
│      Current Document                               [✕]      │
├──────────────────────────────────────────────────────────────┤
│  ┌────────────────────────────────────────────────────────┐  │
│  │ Message Craft Assistant                                │  │
│  └────────────────────────────────────────────────────────┘  │
│  [+]  [⚡Fast] [○Auto]              [↑Send] [❝Quote] [📋]   │
├──────────────────────────────────────────────────────────────┤
│  Suggestions                                                 │
│                                                              │
│  [🔍 Create a Summary]                                       │
│  [💡 Improve Clarity]                                        │
│  [🎓 Improve Spelling and Grammar]                           │
│  [🌐 Translate]                                              │
│  [🖌️ Analyze Writing Style]                                  │
│  [✓ Find action items]                                       │
│  [🔎 Expand Weak Areas]                                      │
│  [🗺️ Suggest Related Topics]                                 │
│  [🧠 Brainstorm ideas]                                       │
│  [📄 Find Related Documents]                                 │
│  [📚 Research a Topic]                                       │
│  [🔭 Get an Overview]                                        │
│                                                              │
│  [▼ Show 9 More]                                             │
└──────────────────────────────────────────────────────────────┘
```

#### 7.2.2 AI 模式

| 模式 | 图标 | 说明 |
|:----|:-----|:-----|
| Fast | ⚡ | 快速响应模式 |
| Auto | ○ | 自动选择模式 |

#### 7.2.3 AI Suggestions 建议操作 (21个)

**内容分析类:**
| 功能 | 图标 | 说明 |
|:----|:-----|:-----|
| Create a Summary | 🔍 | 创建摘要 |
| Get an Overview | 🔭 | 获取概览 |
| Find action items | ✓ | 查找待办事项 |
| Analyze Writing Style | 🖌️ | 分析写作风格 |

**内容改进类:**
| 功能 | 图标 | 说明 |
|:----|:-----|:-----|
| Improve Clarity | 💡 | 提升清晰度 |
| Improve Spelling and Grammar | 🎓 | 改进拼写和语法 |
| Expand Weak Areas | 🔎 | 扩展薄弱部分 |

**内容生成类:**
| 功能 | 图标 | 说明 |
|:----|:-----|:-----|
| Brainstorm ideas | 🧠 | 头脑风暴 |
| Suggest Related Topics | 🗺️ | 建议相关主题 |
| Research a Topic | 📚 | 研究某个主题 |

**工具类:**
| 功能 | 图标 | 说明 |
|:----|:-----|:-----|
| Translate | 🌐 | 翻译 |
| Find Related Documents | 📄 | 查找相关文档 |

#### 7.2.4 上下文关联

- 可以选择当前文档作为 AI 上下文
- 可以移除文档上下文进行通用对话
- 支持引用文档中的特定内容

### 7.3 Block 级 AI 助手

在编辑器中，每个 Block 悬浮时都有 `[Assistant Icon]` 按钮：

- 针对当前 Block 内容调用 AI
- 可进行内容改写、扩展、总结等操作

### 7.4 Document Review (文档审核 AI)

在 Info Tab 中的 AI 审核功能：

| 功能 | 说明 |
|:----|:-----|
| Check Grammar and Spelling | 检查语法拼写错误 |
| Get Feedback on Structure | 获取文档结构反馈 |
| Check Tone of Voice | 检查语气是否合适 |
| Ensure Clarity | 确保表达清晰 |

---

## 8. 分享与导出

### 8.1 Share 对话框

```
┌──────────────────────────────────────────────────────────────┐
│  [Share] [Publish] [Export]                                  │
├──────────────────────────────────────────────────────────────┤
│  Invite to Collaborate                                       │
│  ┌────────────────────────────────────────────────────────┐  │
│  │ Email or name                                          │  │
│  └────────────────────────────────────────────────────────┘  │
│  Permission: [Can edit ▼]                                    │
│                                                              │
│  ────────────────────────────────────────────────────────   │
│                                                              │
│  [🔗 Copy Link]                                              │
└──────────────────────────────────────────────────────────────┘
```

### 8.2 Share Tab - 分享

| 功能 | 说明 |
|:----|:-----|
| Invite to Collaborate | 邀请协作者 |
| Email Input | 输入邮箱或姓名 |
| Permission Selector | 权限选择 (Can edit / Can view) |
| Copy Link | 复制分享链接 |

### 8.3 Publish Tab - 发布

| 功能 | 说明 |
|:----|:-----|
| Publish to the Web | 发布到公开网页 |
| Secret Link | 生成私密链接 |

### 8.4 Export Tab - 导出

| 格式 | 可用性 | 说明 |
|:----|:-------|:-----|
| PDF | 免费 | 导出为 PDF 文件 |
| Print | **PLUS** | 打印功能 |
| Image | 免费 | 导出为图片 |
| Markdown | 免费 | 导出为 Markdown |
| TextBundle | **PLUS** | TextBundle 格式 |
| Duplicate | 免费 | 复制文档 |
| Copy Link | 免费 | 复制链接 |

---

## 9. Block 交互细节

### 9.1 Block 悬浮操作栏

当鼠标悬停在 Block 上时，显示以下操作：

| 按钮 | 位置 | 功能 |
|:----|:-----|:-----|
| Reaction Icon | 左侧 | 添加表情反应 |
| Text Bubble Icon | 左侧 | 添加评论 |
| Plus Bubble Icon | 右侧 | 在下方插入内容 |
| Assistant Icon | 右侧 | AI 助手 |
| Expand/Contract Icon | 右侧 | 展开/折叠 |
| Ellipsis Icon | 右侧 | 更多操作菜单 |

### 9.2 Block 更多操作菜单

| 操作 | 说明 |
|:----|:-----|
| Copy | 复制 Block |
| Cut | 剪切 Block |
| Paste | 粘贴 |
| Duplicate | 复制 Block |
| Delete | 删除 Block |
| Turn into... | 转换为其他类型 |
| Copy Link | 复制 Block 链接 |

### 9.3 拖拽排序

- 每个 Block 左侧有拖拽手柄
- 支持拖拽重新排序
- 支持拖拽到其他 Page/Card 中

---

## 10. 功能对比与借鉴建议

### 10.1 AI Notes 当前功能 vs Craft.do

| 功能类别 | AI Notes | Craft.do | 差距分析 |
|:--------|:---------|:---------|:---------|
| **文档编辑** | Markdown 编辑 | Block-based 编辑 | 需要升级到 Block 架构 |
| **文本格式** | 基础 Markdown | 12种预设+自定义 | 缺少丰富的格式选项 |
| **文档样式** | 无 | 背景色/封面/分隔线样式 | **高优先级补充** |
| **任务管理** | 无 | 完整任务系统 | 需要新增 |
| **日历集成** | 无 | 日历视图+Daily Note | 需要新增 |
| **AI 功能** | 基础聊天 | 21种预设+MCP+文档审核 | 需要大幅增强 |
| **分享导出** | 无 | 多格式导出+协作 | 需要新增 |
| **文件夹** | 无 | 完整文件夹系统 | 需要新增 |
| **标签** | 有 | 有 | ✅ 已有 |

### 10.2 优先级建议

#### P0 - 必须有 (核心差距)

| 功能 | 说明 | 实现复杂度 |
|:----|:-----|:----------|
| 文档背景色 | Backdrop/Document Color | 低 |
| Block 装饰 | Focus/Block 模式 | 中 |
| 文档封面 | Cover Image | 中 |
| AI 预设建议 | 21种预设操作 | 中 |

#### P1 - 应该有 (体验提升)

| 功能 | 说明 | 实现复杂度 |
|:----|:-----|:----------|
| 任务系统 | 完整的 Todo 管理 | 高 |
| Daily Note | 日记功能 | 中 |
| 文档审核 AI | Grammar/Structure/Tone/Clarity | 中 |
| 分隔线样式 | Line/Washi Tape/Doodle | 低 |

#### P2 - 可以有 (差异化)

| 功能 | 说明 | 实现复杂度 |
|:----|:-----|:----------|
| 日历视图 | 完整日历系统 | 高 |
| MCP 集成 | AI 工具访问 | 高 |
| Whiteboard | 白板功能 | 高 |
| Collection | 集合视图 | 高 |

### 10.3 快速胜利 (Quick Wins)

以下功能可以快速实现，立即提升用户体验：

1. **文档背景色选择器** - 在笔记编辑页面添加颜色选择
2. **AI 快捷建议** - 在 AI 面板添加预设操作按钮
3. **分隔线美化** - 添加不同样式的分隔线
4. **字体选择** - 添加 Default/Serif/Mono/Round 选项

---

## 附录 A: 完整功能清单

### 编辑器功能 (28项)

1. Block 基础编辑
2. 拖拽排序
3. 标题样式 (Title)
4. 副标题样式 (Subtitle)
5. 章节标题 (Heading)
6. 强调段落 (Strong)
7. 正文 (Body)
8. 说明文字 (Caption)
9. 粗体
10. 斜体
11. 删除线
12. 行内代码
13. 任务复选框
14. 可折叠列表
15. 无序列表
16. 有序列表
17. 文本对齐 (4种)
18. 缩进控制
19. 12种文本颜色
20. 4种字体
21. Focus 装饰
22. Block 装饰
23. 文档背景色
24. 文档区域背景色
25. 文本颜色 (全局)
26. 封面图片
27. 分隔线样式 (3种)
28. 宽页面模式

### AI 功能 (25项)

1. Create a Summary
2. Improve Clarity
3. Improve Spelling and Grammar
4. Translate
5. Analyze Writing Style
6. Find action items
7. Expand Weak Areas
8. Suggest Related Topics
9. Brainstorm ideas
10. Find Related Documents
11. Research a Topic
12. Get an Overview
13. (更多9项未展开)
14. Check Grammar and Spelling
15. Get Feedback on Structure
16. Check Tone of Voice
17. Ensure Clarity
18. MCP Connections
19. API Connections
20. Fast 模式
21. Auto 模式
22. 上下文关联
23. Block 级 AI
24. 文档级 AI
25. 自由对话

### 导出格式 (7项)

1. PDF
2. Print (PLUS)
3. Image
4. Markdown
5. TextBundle (PLUS)
6. Duplicate
7. Copy Link

---

**报告完成时间**: 2026-01-30
**调研工程师**: AI Notes Team
