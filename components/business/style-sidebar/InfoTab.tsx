import {
  FileText,
  Type,
  Clock,
  Calendar,
  User,
  Share2,
  Download,
} from 'lucide-react'

export function InfoTab() {
  return (
    <>
      <section className="space-y-3">
        <h4 className="text-[10px] font-bold text-craft-muted uppercase tracking-widest">
          Document Stats
        </h4>
        <div className="space-y-2 bg-[color:var(--craft-bg-secondary)] rounded-xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-[13px] text-craft-secondary flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Words
            </span>
            <span className="text-[13px] font-medium text-craft-primary">--</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[13px] text-craft-secondary flex items-center gap-2">
              <Type className="w-4 h-4" />
              Characters
            </span>
            <span className="text-[13px] font-medium text-craft-primary">--</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[13px] text-craft-secondary flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Reading Time
            </span>
            <span className="text-[13px] font-medium text-craft-primary">~1 min</span>
          </div>
        </div>
      </section>

      <section className="space-y-3 pt-4 border-t border-[var(--craft-border)]">
        <h4 className="text-[10px] font-bold text-craft-muted uppercase tracking-widest">
          Metadata
        </h4>
        <div className="space-y-3">
          <div className="flex items-start justify-between">
            <span className="text-[13px] text-craft-secondary flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Created
            </span>
            <span className="text-[13px] font-medium text-craft-primary text-right">--</span>
          </div>
          <div className="flex items-start justify-between">
            <span className="text-[13px] text-craft-secondary flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Modified
            </span>
            <span className="text-[13px] font-medium text-craft-primary text-right">--</span>
          </div>
          <div className="flex items-start justify-between">
            <span className="text-[13px] text-craft-secondary flex items-center gap-2">
              <User className="w-4 h-4" />
              Author
            </span>
            <span className="text-[13px] font-medium text-craft-primary text-right">You</span>
          </div>
        </div>
      </section>

      <section className="space-y-3 pt-4 border-t border-[var(--craft-border)]">
        <h4 className="text-[10px] font-bold text-craft-muted uppercase tracking-widest">
          Actions
        </h4>
        <div className="space-y-2">
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-[var(--craft-border)] hover:border-[var(--craft-accent)] hover:bg-[var(--craft-accent-light)] transition-all text-left group">
            <Share2 className="w-4 h-4 text-craft-muted group-hover:text-[color:var(--craft-accent)]" />
            <span className="text-[13px] text-craft-secondary group-hover:text-[color:var(--craft-accent)]">Share Document</span>
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-[var(--craft-border)] hover:border-[var(--craft-accent)] hover:bg-[var(--craft-accent-light)] transition-all text-left group">
            <Download className="w-4 h-4 text-craft-muted group-hover:text-[color:var(--craft-accent)]" />
            <span className="text-[13px] text-craft-secondary group-hover:text-[color:var(--craft-accent)]">Export as PDF</span>
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-[var(--craft-border)] hover:border-[var(--craft-accent)] hover:bg-[var(--craft-accent-light)] transition-all text-left group">
            <Download className="w-4 h-4 text-craft-muted group-hover:text-[color:var(--craft-accent)]" />
            <span className="text-[13px] text-craft-secondary group-hover:text-[color:var(--craft-accent)]">Export as Markdown</span>
          </button>
        </div>
      </section>

      <section className="space-y-3 pt-4 border-t border-[var(--craft-border)]">
        <h4 className="text-[10px] font-bold text-craft-muted uppercase tracking-widest">
          Version History
        </h4>
        <div className="text-center py-6 text-craft-muted">
          <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p className="text-[13px]">Coming soon</p>
          <p className="text-[11px]">Track changes and restore previous versions</p>
        </div>
      </section>
    </>
  )
}
