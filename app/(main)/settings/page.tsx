'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  ArrowLeft,
  User,
  Palette,
  Database,
  Shield,
  Sparkles,
  Save,
  Loader2,
  Trash2,
  AlertTriangle,
  Check,
  Moon,
  Sun,
  Monitor
} from 'lucide-react'
import { useTheme } from 'next-themes'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { profileSchema, type ProfileFormData } from '@/lib/validations'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ExportButton } from '@/components/business/ExportButton'
import { useAuthStore } from '@/lib/store/auth-store'
import { useNotesStore } from '@/lib/store/notes-store'
import { updateProfile, deleteAllNotes, deleteAccount } from '@/lib/settings/actions'

// AI Settings stored in localStorage
const AI_SETTINGS_KEY = 'ai-notes-ai-settings'

interface AISettings {
  enableAI: boolean
  enableSmartRecall: boolean
  enableKnowledgeGraph: boolean
}

const defaultAISettings: AISettings = {
  enableAI: true,
  enableSmartRecall: true,
  enableKnowledgeGraph: true
}

export default function SettingsPage() {
  const router = useRouter()
  const { user, profile, signOut } = useAuthStore()
  const { notes, loadNotes } = useNotesStore()
  const { theme, setTheme } = useTheme()

  // Profile form with validation
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: { displayName: '' },
  })
  const [profileSaved, setProfileSaved] = useState(false)

  // AI settings state
  const [aiSettings, setAISettings] = useState<AISettings>(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem(AI_SETTINGS_KEY)
        if (stored) {
          return JSON.parse(stored)
        }
      } catch (error) {
        console.error('Failed to load AI settings:', error)
      }
    }
    return defaultAISettings
  })

  // Dialog states
  const [showDeleteDataDialog, setShowDeleteDataDialog] = useState(false)
  const [showDeleteAccountDialog, setShowDeleteAccountDialog] = useState(false)
  const [deleteConfirmText, setDeleteConfirmText] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)

  // Load profile data into form
  useEffect(() => {
    const name = profile?.display_name ||
      user?.user_metadata?.full_name ||
      user?.email?.split('@')[0] || ''
    setValue('displayName', name)
  }, [profile, user, setValue])

  // Load notes for export
  useEffect(() => {
    loadNotes()
  }, [loadNotes])

  // Save AI settings to localStorage
  const saveAISettings = (newSettings: AISettings) => {
    setAISettings(newSettings)
    try {
      localStorage.setItem(AI_SETTINGS_KEY, JSON.stringify(newSettings))
    } catch (error) {
      console.error('Failed to save AI settings:', error)
    }
  }

  // Handle profile save with validation
  const onProfileSubmit = async (data: ProfileFormData) => {
    const result = await updateProfile(data.displayName)
    if (result.success) {
      setProfileSaved(true)
      setTimeout(() => setProfileSaved(false), 2000)
    }
  }

  // Handle delete all data
  const handleDeleteAllData = async () => {
    setIsDeleting(true)
    const result = await deleteAllNotes()
    setIsDeleting(false)

    if (result.success) {
      setShowDeleteDataDialog(false)
      loadNotes()
    }
  }

  // Handle delete account
  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== 'DELETE') return

    setIsDeleting(true)
    const result = await deleteAccount()
    setIsDeleting(false)

    if (result.success) {
      router.push('/')
    }
  }

  // Handle sign out
  const handleSignOut = async () => {
    await signOut()
    router.push('/login')
  }

  return (
    <div className="flex-1 min-w-0 bg-[color:var(--craft-bg-primary)] min-h-[calc(100vh-64px)]">
      <main className="container mx-auto px-4 py-8 max-w-3xl">
        {/* Back button */}
        <div className="mb-6">
          <Button variant="ghost" asChild className="gap-2">
            <Link href="/dashboard">
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Link>
          </Button>
        </div>

        {/* Page title */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Settings</h1>
          <p className="mt-1 text-muted-foreground">
            Manage your account and preferences
          </p>
        </div>

        <div className="space-y-6">
          {/* Profile Section */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                <CardTitle>Profile</CardTitle>
              </div>
              <CardDescription>
                Your personal information
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  value={user?.email || ''}
                  disabled
                  className="bg-muted"
                />
                <p className="text-xs text-muted-foreground">
                  Email is managed by your OAuth provider
                </p>
              </div>

              <form onSubmit={handleSubmit(onProfileSubmit)} className="space-y-2">
                <Label htmlFor="displayName">Display Name</Label>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <Input
                      id="displayName"
                      {...register('displayName')}
                      placeholder="Your name"
                      aria-invalid={!!errors.displayName}
                    />
                    {errors.displayName && (
                      <p className="text-sm text-destructive mt-1">
                        {errors.displayName.message}
                      </p>
                    )}
                  </div>
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="gap-2"
                  >
                    {isSubmitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : profileSaved ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Save className="h-4 w-4" />
                    )}
                    {profileSaved ? 'Saved' : 'Save'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Theme Section */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Palette className="h-5 w-5 text-primary" />
                <CardTitle>Appearance</CardTitle>
              </div>
              <CardDescription>
                Customize how AI Notes looks
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Label>Theme</Label>
                <Select value={theme} onValueChange={setTheme}>
                  <SelectTrigger className="w-full sm:w-[200px]">
                    <SelectValue placeholder="Select theme" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="light">
                      <div className="flex items-center gap-2">
                        <Sun className="h-4 w-4" />
                        Light
                      </div>
                    </SelectItem>
                    <SelectItem value="dark">
                      <div className="flex items-center gap-2">
                        <Moon className="h-4 w-4" />
                        Dark
                      </div>
                    </SelectItem>
                    <SelectItem value="system">
                      <div className="flex items-center gap-2">
                        <Monitor className="h-4 w-4" />
                        System
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* AI Settings Section */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                <CardTitle>AI Features</CardTitle>
              </div>
              <CardDescription>
                Configure AI-powered features
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>AI Assistant</Label>
                  <p className="text-sm text-muted-foreground">
                    Enable Ask Your Notes and AI chat
                  </p>
                </div>
                <Switch
                  checked={aiSettings.enableAI}
                  onCheckedChange={(checked) =>
                    saveAISettings({ ...aiSettings, enableAI: checked })
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Smart Recall</Label>
                  <p className="text-sm text-muted-foreground">
                    Show notes that need review
                  </p>
                </div>
                <Switch
                  checked={aiSettings.enableSmartRecall}
                  onCheckedChange={(checked) =>
                    saveAISettings({ ...aiSettings, enableSmartRecall: checked })
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Knowledge Graph</Label>
                  <p className="text-sm text-muted-foreground">
                    Visualize connections between notes
                  </p>
                </div>
                <Switch
                  checked={aiSettings.enableKnowledgeGraph}
                  onCheckedChange={(checked) =>
                    saveAISettings({ ...aiSettings, enableKnowledgeGraph: checked })
                  }
                />
              </div>
            </CardContent>
          </Card>

          {/* Data Management Section */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Database className="h-5 w-5 text-primary" />
                <CardTitle>Data Management</CardTitle>
              </div>
              <CardDescription>
                Export or delete your data
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Export All Notes</Label>
                  <p className="text-sm text-muted-foreground">
                    Download all {notes.length} notes as a ZIP file
                  </p>
                </div>
                <ExportButton
                  mode="bulk"
                  notes={notes}
                  variant="outline"
                />
              </div>

              <div className="border-t border-border pt-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-destructive">Delete All Notes</Label>
                    <p className="text-sm text-muted-foreground">
                      Permanently delete all your notes and tags
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    className="text-destructive hover:bg-destructive/10"
                    onClick={() => setShowDeleteDataDialog(true)}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete All
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Account Section */}
          <Card className="border-destructive/50">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-destructive" />
                <CardTitle className="text-destructive">Danger Zone</CardTitle>
              </div>
              <CardDescription>
                Irreversible account actions
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Sign Out</Label>
                  <p className="text-sm text-muted-foreground">
                    Sign out of your account
                  </p>
                </div>
                <Button variant="outline" onClick={handleSignOut}>
                  Sign Out
                </Button>
              </div>

              <div className="border-t border-border pt-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-destructive">Delete Account</Label>
                    <p className="text-sm text-muted-foreground">
                      Permanently delete your account and all data
                    </p>
                  </div>
                  <Button
                    variant="destructive"
                    onClick={() => setShowDeleteAccountDialog(true)}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete Account
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Delete Data Confirmation Dialog */}
      <Dialog open={showDeleteDataDialog} onOpenChange={setShowDeleteDataDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              Delete All Notes
            </DialogTitle>
            <DialogDescription>
              This will permanently delete all {notes.length} notes and their tags. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowDeleteDataDialog(false)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteAllData}
              disabled={isDeleting}
            >
              {isDeleting ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <Trash2 className="h-4 w-4 mr-2" />
              )}
              Delete All Notes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Account Confirmation Dialog */}
      <Dialog open={showDeleteAccountDialog} onOpenChange={setShowDeleteAccountDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              Delete Account
            </DialogTitle>
            <DialogDescription>
              This will permanently delete your account and all associated data. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="confirmDelete">
              Type <span className="font-mono font-bold">DELETE</span> to confirm
            </Label>
            <Input
              id="confirmDelete"
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
              placeholder="DELETE"
              className="mt-2"
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowDeleteAccountDialog(false)
                setDeleteConfirmText('')
              }}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteAccount}
              disabled={isDeleting || deleteConfirmText !== 'DELETE'}
            >
              {isDeleting ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <Trash2 className="h-4 w-4 mr-2" />
              )}
              Delete Account
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
