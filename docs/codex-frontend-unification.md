# Frontend Unification & Editor Excellence Plan (A 优先，B 随后)

## Summary
本计划覆盖两条线并按 **A(设计系统收敛) → B(编辑器体验/性能)** 顺序执行，约束为 **视觉一致性 + 性能优先**，功能完整性次级。第一步会把本计划保存到 `docs/codex-frontend-unification.md`（按你要求的 codex 前缀命名），然后按里程碑执行。

---

## Goals (明确目标)
1. **视觉一致性**：所有核心页面与组件遵循 Craft 设计 token，不再出现混用灰阶/硬编码色。
2. **性能**：减少重复请求与重渲染；降低登录页/编辑器首屏开销；优化背景图资源加载。
3. **编辑器体验**：工具栏/样式侧栏/AI 面板交互一致、可维护且性能更稳。

## Non-goals (明确不做)
- 不新增后端模型或数据库迁移（除非前端必须依赖）。
- 不扩展“功能完整性”层面的业务逻辑（如完整分享权限、AI Imagine 真正后端实现），仅做前端层面一致性/占位优化。

---

## Milestone A — 设计系统收敛（视觉一致性优先）
### A1. 统一设计 Token 使用
**实施**
- 统一 `app/globals.css` 中字体与 token 定义，删除重复映射；让 `font-sans/serif/mono` 与 `next/font` 一致。
- 在业务页面中替换硬编码色/灰阶：
  - `app/(main)/calendar/page.tsx`
  - `app/(main)/tasks/page.tsx`
  - `app/(main)/shared/page.tsx`
  - `app/(main)/imagine/page.tsx`
  - `app/(main)/layout.tsx`
  - `components/layout/Header.tsx`
  - `components/business/EditorIconToolbar.tsx`
  - `components/business/StyleSidebar.tsx`
  - `components/business/AIChatButton.tsx`（将被淘汰/替换）
**验收**
- `rg "text-gray-|border-gray-|bg-white"` 在 `app/(main)` 与核心业务组件中不再出现（保留极少必要例外并记录）。
- 视觉与 `--craft-*` token 完全绑定（色、阴影、圆角、字体）。

### A2. 统一 AI 入口与风格
**实施**
- 移除 `components/business/AIChatButton.tsx`（紫色渐变假 AI）。
- Dashboard 复用 `AIChatPanel` 或新增 `AIChatTrigger`（同一风格、同一交互）。
- 编辑器与 Dashboard 使用一致的 AI 入口样式与触发逻辑。
**验收**
- 全站仅保留**一个 AI 入口组件/风格**。
- AI 入口在 Dashboard/Editor 视觉一致。

### A3. 统一 Header & Sidebar 交互
**实施**
- 删除未使用的 `components/business/EditorHeader.tsx`（或明确废弃并移除引用）。
- 仅保留 `components/layout/Header.tsx` 作为编辑器/全局头部。
- 移除 `components/layout/MobileSidebar.tsx`（当前未使用），统一使用 `app/(main)/layout.tsx` 的移动侧栏逻辑。
**验收**
- Header 不存在重复实现；Mobile Sidebar 仅一个入口。

---

## Milestone P — 性能与资源优化（视觉不破坏）
### P1. 背景资源优化
**实施**
- 将 `/public/backdrops/*.png` 转换为 `webp/avif` 并使用 `image-set()`。
- 对背景图添加懒加载/延迟渲染策略（仅在样式侧栏或需要时加载）。
**验收**
- 背景图总体资源体积下降 ≥50%。
- 编辑器首屏不加载所有背景图。

### P2. 登录页 3D 效果降级
**实施**
- `NeuralNetworkBg` 改为：仅桌面加载 / 或使用静态图替代 / 或延迟加载（IntersectionObserver）。
**验收**
- 登录页 JS chunk 显著缩小；LCP 改善。

### P3. Sidebar 数据获取去重
**实施**
- 新增 `lib/store/sidebar-store.ts`（或 `lib/hooks/useSidebarData.ts`）统一 `tags/folders/starred` 数据。
- `app/(main)/layout.tsx` 与 `app/(main)/dashboard/page.tsx` 都改用该 store/hook。
**验收**
- 同一页面加载时，tags/folders/starred 只请求一次。

---

## Milestone B — 编辑器体验与维护性（B 线）
### B1. 编辑器文件拆分（降低维护成本）
**实施**
- 拆分 `components/business/TiptapEditor.tsx` 为：
  - `editor/extensions.ts`
  - `editor/paste-handlers.ts`
  - `editor/bubble-menu.tsx`
  - `editor/editor-config.ts`
- `StyleSidebar` 拆成 `tabs`、`preview`、`color-picker` 子组件。
**验收**
- 单文件行数 < 400 行。
- 逻辑模块化、可单独测试。

### B2. 自动保存节流
**实施**
- 编辑器保存改为：`idle 3-5s` 或 `onBlur` 再保存，减少高频提交。
- `updateNote` 触发 embedding 的频率显著降低。
**验收**
- 高频打字时保存请求明显减少（网络面板可验证）。
- 无数据丢失。

### B3. 任务视图正确性
**实施**
- `tasks/page.tsx` 由 HTML 内容解析出 checkbox（DOMParser），而非 markdown 正则。
**验收**
- Tiptap 生成的任务可在 Tasks 页面正确识别。

---

## Public API / Interface Changes
- 新增 `sidebar-store`（或 `useSidebarData`）对外暴露 `tags/folders/starred` 状态。
- 删除 `AIChatButton` 导致引用点需要统一改为新的 `AIChatPanel` 触发组件。
- 删除 `EditorHeader.tsx` 后所有引用必须移除/替换。

---

## Tests & QA
- `npm run lint` 必须通过（作为每个 milestone gate）。
- E2E 关键路径：
  - 登录 → Dashboard → 新建笔记 → 编辑器 → 返回 Dashboard。
  - AI 入口可正常打开/关闭。
  - Sidebar 数据不重复加载。
- 视觉回归：截图比对 Landing、Dashboard、Editor 三页。

---

## Assumptions & Defaults
- 以 Craft 视觉系统为唯一主风格（不再保留赛博/紫色 AI 风格）。
- “视觉一致性 + 性能”是硬指标；功能完整性可以延期。
- 不新增后端 schema 或 RPC，仅前端层面优化。
