export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

// Document Styling Types (Craft.do style)
export type FontFamily = 'default' | 'serif' | 'mono' | 'round'
export type DividerStyle = 'line' | 'washi' | 'doodle'

// Backdrop Types (Canvas background layer)
export type BackdropType = 'solid' | 'texture' | 'image' | 'photo'
export type BackdropSolidColor = 'default' | 'sky' | 'lavender' | 'mint' | 'sand' | 'rose'
export type BackdropTexture = 'paper' | 'canvas' | 'linen' | 'grain' | 'marble'
export type BackdropPresetImage = 'gradient-mesh' | 'waves' | 'clouds' | 'aurora' | 'grid'
export type BackdropPhotoTheme = 'winter-forest' | 'ocean-sunset' | 'mountain-mist' | 'spring-garden' | 'night-sky'

export interface BackdropConfig {
  type: BackdropType
  solidColor?: BackdropSolidColor | string  // Preset or custom hex
  texture?: BackdropTexture
  presetImage?: BackdropPresetImage
  customImage?: string  // User uploaded image URL
  photoTheme?: BackdropPhotoTheme  // Craft.do style photo-realistic themes
}

// Legacy type alias for backward compatibility
export type BackgroundColor = BackdropSolidColor

// Extended style config for full Craft.do parity
export interface NoteStyleConfig {
  backdrop: BackdropConfig           // Canvas/backdrop layer
  documentColor: string              // Document card background
  textColor: string                  // Text color
  fontFamily: FontFamily
  dividerStyle: DividerStyle
}

export const DEFAULT_BACKDROP_CONFIG: BackdropConfig = {
  type: 'solid',
  solidColor: 'default',
}

export const DEFAULT_STYLE_CONFIG: NoteStyleConfig = {
  backdrop: DEFAULT_BACKDROP_CONFIG,
  documentColor: '#FFFFFF',
  textColor: '#1A1C1E',
  fontFamily: 'default',
  dividerStyle: 'line',
}

// Page Width Types (Phase 3)
export type PageWidth = 'normal' | 'wide'

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      note_keywords: {
        Row: {
          id: string
          note_id: string
          keyword: string
          weight: number
          created_at: string | null
        }
        Insert: {
          id?: string
          note_id: string
          keyword: string
          weight?: number
          created_at?: string | null
        }
        Update: {
          id?: string
          note_id?: string
          keyword?: string
          weight?: number
          created_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "note_keywords_note_id_fkey"
            columns: ["note_id"]
            isOneToOne: false
            referencedRelation: "notes"
            referencedColumns: ["id"]
          }
        ]
      }
      note_relations: {
        Row: {
          id: string
          note_a_id: string
          note_b_id: string
          strength: number
          common_keywords: string[]
          updated_at: string | null
        }
        Insert: {
          id?: string
          note_a_id: string
          note_b_id: string
          strength?: number
          common_keywords?: string[]
          updated_at?: string | null
        }
        Update: {
          id?: string
          note_a_id?: string
          note_b_id?: string
          strength?: number
          common_keywords?: string[]
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "note_relations_note_a_id_fkey"
            columns: ["note_a_id"]
            isOneToOne: false
            referencedRelation: "notes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "note_relations_note_b_id_fkey"
            columns: ["note_b_id"]
            isOneToOne: false
            referencedRelation: "notes"
            referencedColumns: ["id"]
          }
        ]
      }
      note_tags: {
        Row: {
          note_id: string
          tag_id: string
          created_at: string | null
        }
        Insert: {
          note_id: string
          tag_id: string
          created_at?: string | null
        }
        Update: {
          note_id?: string
          tag_id?: string
          created_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "note_tags_note_id_fkey"
            columns: ["note_id"]
            isOneToOne: false
            referencedRelation: "notes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "note_tags_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "tags"
            referencedColumns: ["id"]
          }
        ]
      }
      monitor_tasks: {
        Row: {
          id: string
          user_id: string
          keyword: string
          status: string
          sources: Json
          source_config: Json
          schedule_type: string
          cron_expression: string | null
          item_count: number
          last_collected_at: string | null
          next_run_at: string | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          keyword: string
          status?: string
          sources?: Json
          source_config?: Json
          schedule_type?: string
          cron_expression?: string | null
          item_count?: number
          last_collected_at?: string | null
          next_run_at?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          keyword?: string
          status?: string
          sources?: Json
          source_config?: Json
          schedule_type?: string
          cron_expression?: string | null
          item_count?: number
          last_collected_at?: string | null
          next_run_at?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "monitor_tasks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      monitor_items: {
        Row: {
          id: string
          task_id: string
          user_id: string
          title: string
          url: string
          source_name: string | null
          source_type: string
          summary: string | null
          image_url: string | null
          url_hash: string
          title_normalized: string | null
          is_duplicate: boolean
          duplicate_of: string | null
          published_at: string | null
          collected_at: string | null
          created_at: string | null
        }
        Insert: {
          id?: string
          task_id: string
          user_id: string
          title: string
          url: string
          source_name?: string | null
          source_type?: string
          summary?: string | null
          image_url?: string | null
          url_hash: string
          title_normalized?: string | null
          is_duplicate?: boolean
          duplicate_of?: string | null
          published_at?: string | null
          collected_at?: string | null
          created_at?: string | null
        }
        Update: {
          id?: string
          task_id?: string
          user_id?: string
          title?: string
          url?: string
          source_name?: string | null
          source_type?: string
          summary?: string | null
          image_url?: string | null
          url_hash?: string
          title_normalized?: string | null
          is_duplicate?: boolean
          duplicate_of?: string | null
          published_at?: string | null
          collected_at?: string | null
          created_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "monitor_items_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "monitor_tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "monitor_items_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "monitor_items_duplicate_of_fkey"
            columns: ["duplicate_of"]
            isOneToOne: false
            referencedRelation: "monitor_items"
            referencedColumns: ["id"]
          }
        ]
      }
      monitor_reports: {
        Row: {
          id: string
          task_id: string
          user_id: string
          ai_summary: string | null
          item_count: number
          period_start: string | null
          period_end: string | null
          converted_note_id: string | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          task_id: string
          user_id: string
          ai_summary?: string | null
          item_count?: number
          period_start?: string | null
          period_end?: string | null
          converted_note_id?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          task_id?: string
          user_id?: string
          ai_summary?: string | null
          item_count?: number
          period_start?: string | null
          period_end?: string | null
          converted_note_id?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "monitor_reports_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "monitor_tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "monitor_reports_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "monitor_reports_converted_note_id_fkey"
            columns: ["converted_note_id"]
            isOneToOne: false
            referencedRelation: "notes"
            referencedColumns: ["id"]
          }
        ]
      }
      folders: {
        Row: {
          id: string
          user_id: string
          name: string
          parent_id: string | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          parent_id?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          parent_id?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "folders_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "folders_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "folders"
            referencedColumns: ["id"]
          }
        ]
      }
      note_versions: {
        Row: {
          id: string
          note_id: string
          user_id: string
          title: string
          content: string | null
          version_number: number
          created_at: string | null
        }
        Insert: {
          id?: string
          note_id: string
          user_id: string
          title?: string
          content?: string | null
          version_number?: number
          created_at?: string | null
        }
        Update: {
          id?: string
          note_id?: string
          user_id?: string
          title?: string
          content?: string | null
          version_number?: number
          created_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "note_versions_note_id_fkey"
            columns: ["note_id"]
            isOneToOne: false
            referencedRelation: "notes"
            referencedColumns: ["id"]
          }
        ]
      }
      notes: {
        Row: {
          content: string | null
          cover_image: string | null
          deleted_at: string | null
          created_at: string | null
          embedding: string | null
          embedding_updated_at: string | null
          folder_id: string | null
          id: string
          is_starred: boolean
          last_viewed_at: string | null
          parent_note_id: string | null
          page_width: string | null
          style_config: Json | null
          title: string
          updated_at: string | null
          user_id: string
          view_count: number
        }
        Insert: {
          content?: string | null
          cover_image?: string | null
          deleted_at?: string | null
          created_at?: string | null
          embedding?: string | null
          embedding_updated_at?: string | null
          folder_id?: string | null
          id?: string
          is_starred?: boolean
          last_viewed_at?: string | null
          parent_note_id?: string | null
          page_width?: string | null
          style_config?: Json | null
          title?: string
          updated_at?: string | null
          user_id: string
          view_count?: number
        }
        Update: {
          content?: string | null
          cover_image?: string | null
          deleted_at?: string | null
          created_at?: string | null
          embedding?: string | null
          embedding_updated_at?: string | null
          folder_id?: string | null
          id?: string
          is_starred?: boolean
          last_viewed_at?: string | null
          parent_note_id?: string | null
          page_width?: string | null
          style_config?: Json | null
          title?: string
          updated_at?: string | null
          user_id?: string
          view_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "notes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notes_folder_id_fkey"
            columns: ["folder_id"]
            isOneToOne: false
            referencedRelation: "folders"
            referencedColumns: ["id"]
          }
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          display_name: string | null
          email: string | null
          id: string
          updated_at: string | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          display_name?: string | null
          email?: string | null
          id: string
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          display_name?: string | null
          email?: string | null
          id?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      tags: {
        Row: {
          id: string
          user_id: string
          name: string
          color: string
          created_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          color?: string
          created_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          color?: string
          created_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tags_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      match_notes: {
        Args: {
          query_embedding: string
          match_count: number
          match_threshold: number
          target_user_id: string
        }
        Returns: {
          id: string
          title: string
          content: string
          similarity: number
          updated_at: string
        }[]
      }
      search_notes_fulltext: {
        Args: {
          query: string
          p_user_id: string
          p_limit?: number
        }
        Returns: {
          id: string
          title: string
          content: string
          updated_at: string
          rank: number
        }[]
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

// Helper types for easier usage
export type Note = Tables<"notes">
export type NoteInsert = TablesInsert<"notes">
export type NoteUpdate = TablesUpdate<"notes">

export type Profile = Tables<"profiles">
export type ProfileInsert = TablesInsert<"profiles">
export type ProfileUpdate = TablesUpdate<"profiles">

export type NoteKeyword = Tables<"note_keywords">
export type NoteKeywordInsert = TablesInsert<"note_keywords">
export type NoteKeywordUpdate = TablesUpdate<"note_keywords">

export type NoteRelation = Tables<"note_relations">
export type NoteRelationInsert = TablesInsert<"note_relations">
export type NoteRelationUpdate = TablesUpdate<"note_relations">

export type Tag = Tables<"tags">
export type TagInsert = TablesInsert<"tags">
export type TagUpdate = TablesUpdate<"tags">

export type NoteTag = Tables<"note_tags">
export type NoteTagInsert = TablesInsert<"note_tags">
export type NoteTagUpdate = TablesUpdate<"note_tags">

export type Folder = Tables<"folders">
export type FolderInsert = TablesInsert<"folders">
export type FolderUpdate = TablesUpdate<"folders">

export type MonitorTask = Tables<"monitor_tasks">
export type MonitorTaskInsert = TablesInsert<"monitor_tasks">
export type MonitorTaskUpdate = TablesUpdate<"monitor_tasks">

export type MonitorItem = Tables<"monitor_items">
export type MonitorItemInsert = TablesInsert<"monitor_items">
export type MonitorItemUpdate = TablesUpdate<"monitor_items">

export type MonitorReport = Tables<"monitor_reports">
export type MonitorReportInsert = TablesInsert<"monitor_reports">
export type MonitorReportUpdate = TablesUpdate<"monitor_reports">

export type NoteVersion = Tables<"note_versions">
export type NoteVersionInsert = TablesInsert<"note_versions">
export type NoteVersionUpdate = TablesUpdate<"note_versions">
