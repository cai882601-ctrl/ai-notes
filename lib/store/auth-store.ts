// Re-export the Supabase Auth hook as the main auth store
// This maintains backwards compatibility while using real authentication

export { useAuth as useAuthStore } from '@/lib/auth/hooks'
