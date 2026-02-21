import {
  AlignLeft,
  AlignCenter,
  AlignRight,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Highlighter,
  Type,
  Heading1,
  Heading2,
  List,
  ListOrdered,
  CheckSquare,
} from 'lucide-react'

export function FormatTab() {
  return (
    <>
      <section className="space-y-3">
        <h4 className="text-[10px] font-bold text-craft-muted uppercase tracking-widest">
          Text Style
        </h4>
        <div className="flex flex-wrap gap-2">
          {[
            { icon: Bold, label: 'Bold', shortcut: '⌘B' },
            { icon: Italic, label: 'Italic', shortcut: '⌘I' },
            { icon: Underline, label: 'Underline', shortcut: '⌘U' },
            { icon: Strikethrough, label: 'Strike', shortcut: '⌘⇧X' },
          ].map((item) => (
            <button
              key={item.label}
              className="flex items-center gap-2 px-3 py-2 rounded-lg border border-[var(--craft-border)] hover:border-[var(--craft-accent)] hover:bg-[var(--craft-accent-light)] transition-all group"
              title={item.shortcut}
            >
              <item.icon className="w-4 h-4 text-craft-secondary group-hover:text-[color:var(--craft-accent)]" />
              <span className="text-[13px] text-craft-secondary group-hover:text-[color:var(--craft-accent)]">{item.label}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-3 pt-4 border-t border-[var(--craft-border)]">
        <h4 className="text-[10px] font-bold text-craft-muted uppercase tracking-widest">
          Alignment
        </h4>
        <div className="flex bg-[color:var(--craft-bg-secondary)] p-1 rounded-xl">
          {[
            { icon: AlignLeft, label: 'Left' },
            { icon: AlignCenter, label: 'Center' },
            { icon: AlignRight, label: 'Right' },
          ].map((item) => (
            <button
              key={item.label}
              className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-[13px] text-craft-secondary hover:text-craft-primary hover:bg-[color:var(--craft-bg-card)] transition-all"
            >
              <item.icon className="w-4 h-4" />
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-3 pt-4 border-t border-[var(--craft-border)]">
        <h4 className="text-[10px] font-bold text-craft-muted uppercase tracking-widest">
          Highlight Color
        </h4>
        <div className="flex flex-wrap gap-2">
          {['#FEF3C7', '#DBEAFE', '#D1FAE5', '#FCE7F3', '#E0E7FF', '#FEE2E2'].map((color) => (
            <button
              key={color}
              className="w-8 h-8 rounded-lg border-2 border-[var(--craft-border)] hover:border-[var(--craft-accent)] transition-all hover:scale-110"
              style={{ backgroundColor: color }}
            />
          ))}
          <button className="w-8 h-8 rounded-lg border-2 border-dashed border-[var(--craft-border)] flex items-center justify-center hover:border-[var(--craft-accent)] transition-all">
            <Highlighter className="w-4 h-4 text-craft-muted" />
          </button>
        </div>
      </section>

      <section className="space-y-3 pt-4 border-t border-[var(--craft-border)]">
        <h4 className="text-[10px] font-bold text-craft-muted uppercase tracking-widest">
          Turn Into
        </h4>
        <div className="space-y-1">
          {[
            { icon: Type, label: 'Text' },
            { icon: Heading1, label: 'Heading 1' },
            { icon: Heading2, label: 'Heading 2' },
            { icon: List, label: 'Bullet List' },
            { icon: ListOrdered, label: 'Numbered List' },
            { icon: CheckSquare, label: 'To-do List' },
          ].map((item) => (
            <button
              key={item.label}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-craft-hover transition-all text-left"
            >
              <item.icon className="w-4 h-4 text-craft-muted" />
              <span className="text-[13px] text-craft-secondary">{item.label}</span>
            </button>
          ))}
        </div>
      </section>
    </>
  )
}
