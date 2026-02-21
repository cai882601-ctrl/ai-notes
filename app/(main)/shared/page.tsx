'use client'

import { useState } from 'react'
import { Users, Link2, Globe, Lock, FileText } from 'lucide-react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useRouter } from 'next/navigation'

export default function SharedPage() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'shared-with-me' | 'my-shares'>('shared-with-me')

  interface SharedDoc {
    id: string
    title: string
  }

  // Placeholder data - in real app, this would come from API
  const sharedWithMe: SharedDoc[] = []
  const myShares: SharedDoc[] = []

  return (
    <div className="flex-1 min-w-0 bg-[var(--craft-bg-primary)] min-h-[calc(100vh-64px)]">
      {/* Page Header */}
      <div className="px-6 py-4 border-b border-[var(--craft-border)]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[var(--craft-accent-light)]">
              <Users className="h-5 w-5 text-[var(--craft-accent)]" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-[var(--craft-text-primary)]">Shared</h1>
              <p className="text-sm text-[var(--craft-text-secondary)]">
                Documents shared with you and by you
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Coming Soon Banner */}
      <div className="mx-6 mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 dark:border-amber-800 dark:bg-amber-950">
        <p className="text-sm font-medium text-amber-800 dark:text-amber-200">
          Shared Notes — Coming Soon
        </p>
        <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">
          Collaborative sharing is under development. Check back later for updates.
        </p>
      </div>

      {/* Tabs */}
      <div className="px-6 py-3 border-b border-[var(--craft-border)]">
        <div className="flex gap-1 p-1 bg-[var(--craft-bg-secondary)] rounded-lg w-fit">
          <button
            onClick={() => setActiveTab('shared-with-me')}
            className={cn(
              'px-4 py-1.5 text-sm font-medium rounded-md transition-all',
              activeTab === 'shared-with-me'
                ? 'bg-[var(--craft-bg-card)] shadow-sm text-[var(--craft-text-primary)]'
                : 'text-[var(--craft-text-secondary)] hover:text-[var(--craft-text-primary)]'
            )}
          >
            Shared With Me
          </button>
          <button
            onClick={() => setActiveTab('my-shares')}
            className={cn(
              'px-4 py-1.5 text-sm font-medium rounded-md transition-all',
              activeTab === 'my-shares'
                ? 'bg-[var(--craft-bg-card)] shadow-sm text-[var(--craft-text-primary)]'
                : 'text-[var(--craft-text-secondary)] hover:text-[var(--craft-text-primary)]'
            )}
          >
            My Shares
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {activeTab === 'shared-with-me' ? (
          sharedWithMe.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {/* Shared documents would be listed here */}
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center justify-center py-20 text-center"
            >
              <div className="mb-4 rounded-full bg-[var(--craft-bg-secondary)] p-6">
                <Users className="h-10 w-10 text-[var(--craft-text-muted)]" />
              </div>
              <h2 className="mb-2 text-lg font-medium text-[var(--craft-text-primary)]">
                No shared documents
              </h2>
              <p className="mb-6 max-w-sm text-sm text-[var(--craft-text-secondary)]">
                Documents shared with you by others will appear here.
              </p>
            </motion.div>
          )
        ) : (
          myShares.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {/* My shared documents would be listed here */}
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center justify-center py-20 text-center"
            >
              <div className="mb-4 rounded-full bg-[var(--craft-bg-secondary)] p-6">
                <Link2 className="h-10 w-10 text-[var(--craft-text-muted)]" />
              </div>
              <h2 className="mb-2 text-lg font-medium text-[var(--craft-text-primary)]">
                No shared documents
              </h2>
              <p className="mb-6 max-w-sm text-sm text-[var(--craft-text-secondary)]">
                Share a document by clicking the share button in the editor.
              </p>
              <Button onClick={() => router.push('/dashboard')} className="gap-2">
                <FileText className="h-4 w-4" />
                Go to Documents
              </Button>
            </motion.div>
          )
        )}
      </div>

      {/* How to Share Section */}
      <div className="px-6 pb-6">
        <div className="bg-[var(--craft-bg-secondary)] rounded-xl p-6">
          <h3 className="text-sm font-semibold text-[var(--craft-text-primary)] mb-4">How to share documents</h3>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="flex gap-3">
              <div className="p-2 h-fit rounded-lg bg-[var(--craft-bg-card)] border border-[var(--craft-border)]">
                <Link2 className="h-4 w-4 text-[var(--craft-text-secondary)]" />
              </div>
              <div>
                <p className="text-sm font-medium text-[var(--craft-text-primary)]">Share Link</p>
                <p className="text-xs text-[var(--craft-text-secondary)]">Generate a link anyone can access</p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="p-2 h-fit rounded-lg bg-[var(--craft-bg-card)] border border-[var(--craft-border)]">
                <Globe className="h-4 w-4 text-[var(--craft-text-secondary)]" />
              </div>
              <div>
                <p className="text-sm font-medium text-[var(--craft-text-primary)]">Public</p>
                <p className="text-xs text-[var(--craft-text-secondary)]">Make it visible to everyone</p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="p-2 h-fit rounded-lg bg-[var(--craft-bg-card)] border border-[var(--craft-border)]">
                <Lock className="h-4 w-4 text-[var(--craft-text-secondary)]" />
              </div>
              <div>
                <p className="text-sm font-medium text-[var(--craft-text-primary)]">Private</p>
                <p className="text-xs text-[var(--craft-text-secondary)]">Only you can access</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
