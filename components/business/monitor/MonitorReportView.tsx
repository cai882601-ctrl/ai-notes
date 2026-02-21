'use client'

import { FileText, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { formatRelativeTime } from '@/lib/utils'
import type { MonitorReport } from '@/lib/database.types'

interface MonitorReportViewProps {
  report: MonitorReport
  onConvert?: () => void
  isConverting?: boolean
  className?: string
}

export function MonitorReportView({
  report,
  onConvert,
  isConverting,
  className,
}: MonitorReportViewProps) {
  const periodStr = report.period_start && report.period_end
    ? `${new Date(report.period_start).toLocaleDateString()} - ${new Date(report.period_end).toLocaleDateString()}`
    : null

  return (
    <div
      className={cn(
        'rounded-2xl border border-white/20 p-6',
        'bg-gradient-to-br from-white/60 to-white/40 backdrop-blur-xl',
        'shadow-[0_8px_30px_rgb(0,0,0,0.04)]',
        className
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-1">AI Summary</h3>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            {periodStr && <span>{periodStr}</span>}
            <span>&middot;</span>
            <span>{report.item_count} sources</span>
            {report.created_at && (
              <>
                <span>&middot;</span>
                <span>{formatRelativeTime(new Date(report.created_at))}</span>
              </>
            )}
          </div>
        </div>
        {onConvert && !report.converted_note_id && (
          <Button
            variant="outline"
            size="sm"
            onClick={onConvert}
            disabled={isConverting}
            className="gap-1.5 rounded-lg shrink-0"
          >
            <FileText className="h-3.5 w-3.5" />
            {isConverting ? 'Converting...' : 'Convert to Note'}
            <ArrowRight className="h-3 w-3" />
          </Button>
        )}
        {report.converted_note_id && (
          <a
            href={`/note/${report.converted_note_id}`}
            className="text-xs text-blue-600 hover:underline flex items-center gap-1"
          >
            <FileText className="h-3.5 w-3.5" />
            View Note
          </a>
        )}
      </div>

      {/* AI Summary */}
      {report.ai_summary ? (
        <div className="prose prose-sm prose-gray max-w-none">
          <div
            dangerouslySetInnerHTML={{
              __html: report.ai_summary
                .replace(/\n\n/g, '</p><p>')
                .replace(/\n/g, '<br/>')
                .replace(/^/, '<p>')
                .replace(/$/, '</p>')
                .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                .replace(/\*(.*?)\*/g, '<em>$1</em>')
            }}
          />
        </div>
      ) : (
        <p className="text-sm text-gray-400 italic">No summary generated yet.</p>
      )}
    </div>
  )
}
