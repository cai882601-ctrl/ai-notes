import {
  Minus,
  Image,
  Link2,
  Table,
  Code,
  ListOrdered,
  List,
  CheckSquare,
  Quote,
  Heading1,
  Heading2,
  Heading3,
  Type,
  Clock,
  Calendar,
  Hash,
} from 'lucide-react'

export function InsertTab() {
  return (
    <>
      <section className="space-y-3">
        <h4 className="text-[10px] font-bold text-craft-muted uppercase tracking-widest">
          Basic Blocks
        </h4>
        <div className="grid grid-cols-2 gap-2">
          {[
            { icon: Type, label: 'Text', desc: 'Plain paragraph' },
            { icon: Heading1, label: 'Heading 1', desc: 'Large title' },
            { icon: Heading2, label: 'Heading 2', desc: 'Medium title' },
            { icon: Heading3, label: 'Heading 3', desc: 'Small title' },
            { icon: List, label: 'Bullet List', desc: 'Unordered list' },
            { icon: ListOrdered, label: 'Number List', desc: 'Ordered list' },
            { icon: CheckSquare, label: 'To-do', desc: 'Task checklist' },
            { icon: Quote, label: 'Quote', desc: 'Block quote' },
          ].map((item) => (
            <button
              key={item.label}
              className="flex items-center gap-3 p-3 rounded-xl border border-[var(--craft-border)] hover:border-[var(--craft-accent)] hover:bg-[var(--craft-accent-light)] transition-all text-left group"
            >
              <div className="w-8 h-8 rounded-lg bg-[color:var(--craft-bg-secondary)] group-hover:bg-[var(--craft-accent-light)] flex items-center justify-center transition-colors">
                <item.icon className="w-4 h-4 text-craft-secondary group-hover:text-[color:var(--craft-accent)]" />
              </div>
              <div>
                <p className="text-[13px] font-medium text-craft-primary">{item.label}</p>
                <p className="text-[11px] text-craft-muted">{item.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-3 pt-4 border-t border-[var(--craft-border)]">
        <h4 className="text-[10px] font-bold text-craft-muted uppercase tracking-widest">
          Media & Embeds
        </h4>
        <div className="grid grid-cols-2 gap-2">
          {[
            { icon: Image, label: 'Image', desc: 'Upload or embed' },
            { icon: Code, label: 'Code Block', desc: 'With highlighting' },
            { icon: Table, label: 'Table', desc: 'Data grid' },
            { icon: Link2, label: 'Embed', desc: 'Web content' },
          ].map((item) => (
            <button
              key={item.label}
              className="flex items-center gap-3 p-3 rounded-xl border border-[var(--craft-border)] hover:border-[var(--craft-accent)] hover:bg-[var(--craft-accent-light)] transition-all text-left group"
            >
              <div className="w-8 h-8 rounded-lg bg-[color:var(--craft-bg-secondary)] group-hover:bg-[var(--craft-accent-light)] flex items-center justify-center transition-colors">
                <item.icon className="w-4 h-4 text-craft-secondary group-hover:text-[color:var(--craft-accent)]" />
              </div>
              <div>
                <p className="text-[13px] font-medium text-craft-primary">{item.label}</p>
                <p className="text-[11px] text-craft-muted">{item.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-3 pt-4 border-t border-[var(--craft-border)]">
        <h4 className="text-[10px] font-bold text-craft-muted uppercase tracking-widest">
          Quick Insert
        </h4>
        <div className="flex flex-wrap gap-2">
          {[
            { icon: Calendar, label: 'Date' },
            { icon: Clock, label: 'Time' },
            { icon: Minus, label: 'Divider' },
            { icon: Hash, label: 'Tag' },
          ].map((item) => (
            <button
              key={item.label}
              className="flex items-center gap-2 px-3 py-2 rounded-lg border border-[var(--craft-border)] hover:border-[var(--craft-accent)] hover:bg-[var(--craft-accent-light)] transition-all text-[13px] text-craft-secondary hover:text-[color:var(--craft-accent)]"
            >
              <item.icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          ))}
        </div>
      </section>
    </>
  )
}
