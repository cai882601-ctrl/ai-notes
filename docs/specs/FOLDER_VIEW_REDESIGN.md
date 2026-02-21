# 文件夹视图重设计规范

> 版本: 1.0
> 创建日期: 2026-02-01
> 状态: 实施中

## 概述

将 Dashboard 从"文档列表视图"重构为"文件夹卡片视图"，提供更直观的文件夹管理体验。

---

## 设计决策

| 项目 | 决策 |
|:-----|:-----|
| 命名 | 顶部导航 + FOLDERS 区域统一改为 "All Folders" |
| 右侧视图 | 显示文件夹卡片（含堆叠缩略图预览） |
| Unsorted | 作为特殊文件夹卡片显示 |
| 点击展开 | 原地展开，其他卡片推到一侧，文档"飞出散布"动画 |
| 默认显示 | 5个文档卡片（带样式预览） |
| 查看全部 | 打开模态窗口显示所有文档 |
| 拖拽 | 同时支持拖到侧边栏和文件夹卡片 |

---

## 实现阶段

### Phase 1: 基础组件 ✅ 已完成

**任务清单:**
- [x] 修改顶部导航 "All Docs" → "All Folders"
- [x] 修改 FOLDERS 区域命名（移除重复的 "All 目录"）
- [x] 创建 FolderCard 组件（堆叠缩略图预览）
- [x] 创建 FolderGrid 组件（文件夹卡片网格 + 展开动画）
- [x] 修改 Dashboard 显示文件夹视图

**新建文件:**
- `components/business/FolderCard.tsx`
- `components/business/FolderGrid.tsx`

**修改文件:**
- `app/dashboard/page.tsx`
- `components/layout/DashboardSidebar.tsx`

### Phase 2: 展开交互 ✅ 已完成

**任务清单:**
- [x] 展开视图已集成在 FolderGrid 组件中（包含飞出散布动画）
- [x] 实现文档飞出散布动画 (framer-motion spring)
- [x] 顶部"View All"按钮（展开状态下显示）
- [x] 全部文档模态窗口 (FolderModal)

**新建文件:**
- `components/business/FolderModal.tsx`

### Phase 3: 拖拽功能 ✅ 已完成

**任务清单:**
- [x] 文档卡片拖拽支持 (draggable)
- [x] 侧边栏文件夹拖放区 (droppable)
- [x] 文件夹卡片拖放区 (droppable)
- [x] API: PATCH /api/notes/[id] 更新 folder_id
- [x] 拖拽视觉反馈

**修改文件:**
- `components/business/NoteCard.tsx` - 添加 draggable 属性和拖拽事件
- `components/business/FolderCard.tsx` - 添加 droppable 支持
- `components/business/FolderGrid.tsx` - 传递 onNoteDrop 到 FolderCard
- `components/layout/DashboardSidebar.tsx` - 侧边栏文件夹支持拖放
- `app/dashboard/page.tsx` - 集成拖放功能和 API 调用

---

## 组件设计

### FolderCard 组件

```
┌─────────────────────────┐
│  ┌───┐ ┌───┐            │
│  │ 📄│ │ 📄│ ← 堆叠缩略图 │
│  └───┴─┴───┘            │
│                         │
│  📁 Folder Name         │
│  5 documents            │
└─────────────────────────┘
```

**Props:**
- `folder: Folder` - 文件夹数据
- `notes: Note[]` - 该文件夹的笔记列表
- `isExpanded: boolean` - 是否展开
- `onExpand: () => void` - 点击展开回调
- `onDrop: (noteId: string) => void` - 拖放回调

### FolderGrid 组件

```
┌─────────────────────────────────────────┐
│  ┌─────┐  ┌─────┐  ┌─────┐  ┌─────┐    │
│  │Unsrt│  │Work │  │Prsnl│  │  +  │    │
│  └─────┘  └─────┘  └─────┘  └─────┘    │
└─────────────────────────────────────────┘
```

### 展开状态布局

```
┌─────────────────────────────────────────────────────────┐
│  ┌─────┐                                                │
│  │Other│  ← 其他文件夹推到左侧                            │
│  │Fldrs│                                                │
│  └─────┘                                                │
│           ┌─────────────────────────────────────────┐   │
│           │  📁 Current Folder    [View All]        │   │
│           │                                         │   │
│           │   📄    📄    📄    📄    📄            │   │
│           │  Doc1  Doc2  Doc3  Doc4  Doc5          │   │
│           │                                         │   │
│           │  ← 文档卡片从文件夹飞出散布               │   │
│           └─────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

---

## 动画规范

### 文件夹展开动画
- 类型: spring
- 持续时间: 0.4s
- 效果: 文档卡片从文件夹位置向外散布

### 其他卡片推移动画
- 类型: ease-out
- 持续时间: 0.3s
- 效果: 平滑推移到左侧

---

## API 变更

### PATCH /api/notes/[id]
新增支持更新 `folder_id` 字段（已实现）

---

## 验收标准

### Phase 1
- [ ] 顶部显示 "All Folders"
- [ ] 右侧显示文件夹卡片网格
- [ ] 每个卡片显示堆叠缩略图预览
- [ ] Unsorted 显示为特殊卡片
- [ ] 响应式布局正确

### Phase 2
- [ ] 点击文件夹卡片展开
- [ ] 文档飞出动画流畅
- [ ] 其他卡片推移动画流畅
- [ ] "查看全部"按钮可见
- [ ] 模态窗口正确显示所有文档

### Phase 3
- [x] 可拖拽文档卡片
- [x] 侧边栏文件夹可接收拖放
- [x] 文件夹卡片可接收拖放
- [x] 拖放后数据正确更新
- [x] 视觉反馈清晰
