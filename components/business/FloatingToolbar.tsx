'use client'

import { useState } from 'react'
import { FolderPlus, FilePlus } from 'lucide-react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { folderSchema } from '@/lib/validations'

interface FloatingToolbarProps {
    onCreateFolder?: (name: string) => Promise<void>
    onCreateNote?: () => void
    isCreatingNote?: boolean
    className?: string
}

export function FloatingToolbar({
    onCreateFolder,
    onCreateNote,
    isCreatingNote = false,
    className
}: FloatingToolbarProps) {
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [folderName, setFolderName] = useState('')
    const [isCreating, setIsCreating] = useState(false)

    const handleCreateFolder = async () => {
        if (!folderName.trim()) return
        const validation = folderSchema.safeParse({ name: folderName.trim() })
        if (!validation.success) {
            toast.error(validation.error.issues[0].message)
            return
        }
        setIsCreating(true)
        try {
            await onCreateFolder?.(validation.data.name)
            setFolderName('')
            setIsDialogOpen(false)
        } finally {
            setIsCreating(false)
        }
    }

    return (
        <>
            <div className={cn(
                'fixed bottom-6 left-1/2 -translate-x-1/2 z-[var(--z-floating)]',
                'flex items-center gap-3',
                className
            )}>
                {/* Container with blur effect */}
                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                    className={cn(
                        'flex items-center gap-1 p-1 px-2',
                        'bg-[color:var(--craft-bg-card)]/80 backdrop-blur-xl',
                        'border border-[var(--craft-border)] shadow-2xl shadow-black/10',
                        'rounded-full'
                    )}
                >
                    {/* New Document Button */}
                    <button
                        onClick={onCreateNote}
                        disabled={isCreatingNote}
                        className={cn(
                            'flex items-center gap-2 px-4 py-2 rounded-full',
                            'text-[13px] font-medium text-craft-secondary',
                            'hover:bg-craft-hover transition-colors duration-150',
                            'disabled:opacity-50 disabled:cursor-not-allowed',
                            'group'
                        )}
                    >
                        <div className="p-1 rounded-full bg-[var(--craft-accent-light)] text-[var(--craft-accent)] group-hover:scale-110 transition-transform">
                            <FilePlus className="w-4 h-4" />
                        </div>
                        <span>{isCreatingNote ? 'Creating...' : 'New Document'}</span>
                    </button>

                    {/* Separator */}
                    <div className="w-px h-5 bg-[var(--craft-border)]" />

                    {/* New Folder Button */}
                    <button
                        onClick={() => setIsDialogOpen(true)}
                        className={cn(
                            'flex items-center gap-2 px-4 py-2 rounded-full',
                            'text-[13px] font-medium text-craft-secondary',
                            'hover:bg-craft-hover transition-colors duration-150',
                            'group'
                        )}
                    >
                        <div className="p-1 rounded-full bg-[var(--craft-accent-light)] text-[var(--craft-accent)] group-hover:scale-110 transition-transform">
                            <FolderPlus className="w-4 h-4" />
                        </div>
                        <span>New Folder</span>
                    </button>
                </motion.div>
            </div>

            {/* Create Folder Dialog */}
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="sm:max-w-[400px]">
                    <DialogHeader>
                        <DialogTitle>Create New Folder</DialogTitle>
                        <DialogDescription>
                            Organize your documents by creating folders.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                        <Label htmlFor="folder-name" className="text-sm font-medium">
                            Folder Name
                        </Label>
                        <Input
                            id="folder-name"
                            value={folderName}
                            onChange={(e) => setFolderName(e.target.value)}
                            placeholder="My Folder"
                            className="mt-2"
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') handleCreateFolder()
                            }}
                            autoFocus
                        />
                    </div>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setIsDialogOpen(false)}
                            disabled={isCreating}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleCreateFolder}
                            disabled={!folderName.trim() || isCreating}
                        >
                            {isCreating ? 'Creating...' : 'Create Folder'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    )
}
