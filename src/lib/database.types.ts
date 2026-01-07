export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      tasks: {
        Row: {
          id: string
          user_id: string
          title: string
          description: string | null
          completed: boolean
          priority: 'low' | 'medium' | 'high' | 'urgent'
          status: 'todo' | 'in_progress' | 'blocked' | 'completed'
          due_date: string | null
          start_date: string | null
          completed_at: string | null
          tags: string[]
          project_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          description?: string | null
          completed?: boolean
          priority: 'low' | 'medium' | 'high' | 'urgent'
          status?: 'todo' | 'in_progress' | 'blocked' | 'completed'
          due_date?: string | null
          start_date?: string | null
          completed_at?: string | null
          tags?: string[]
          project_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          description?: string | null
          completed?: boolean
          priority?: 'low' | 'medium' | 'high' | 'urgent'
          status?: 'todo' | 'in_progress' | 'blocked' | 'completed'
          due_date?: string | null
          start_date?: string | null
          completed_at?: string | null
          tags?: string[]
          project_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      task_comments: {
        Row: {
          id: string
          task_id: string
          user_id: string
          content: string
          created_at: string
        }
        Insert: {
          id?: string
          task_id: string
          user_id: string
          content: string
          created_at?: string
        }
        Update: {
          id?: string
          task_id?: string
          user_id?: string
          content?: string
          created_at?: string
        }
      }
      prompts: {
        Row: {
          id: string
          user_id: string
          title: string
          content: string
          description: string | null
          category: string | null
          tags: string[]
          variables: Json | null
          favorite: boolean
          usage_count: number
          last_used_at: string | null
          is_public: boolean
          fork_count: number
          parent_prompt_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          content: string
          description?: string | null
          category?: string | null
          tags?: string[]
          variables?: Json | null
          favorite?: boolean
          usage_count?: number
          last_used_at?: string | null
          is_public?: boolean
          fork_count?: number
          parent_prompt_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          content?: string
          description?: string | null
          category?: string | null
          tags?: string[]
          variables?: Json | null
          favorite?: boolean
          usage_count?: number
          last_used_at?: string | null
          is_public?: boolean
          fork_count?: number
          parent_prompt_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      prompt_categories: {
        Row: {
          id: string
          user_id: string
          name: string
          description: string | null
          color: string
          icon: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          description?: string | null
          color: string
          icon?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          description?: string | null
          color?: string
          icon?: string | null
          created_at?: string
        }
      }
      projects: {
        Row: {
          id: string
          user_id: string
          name: string
          description: string | null
          type: 'web-app' | 'chrome-extension' | 'safari-extension' | 'website' | 'website-template' | 'shopify-plugin' | 'wordpress-plugin' | 'mobile-app' | 'other'
          status: 'planning' | 'in-progress' | 'on-hold' | 'completed' | 'archived'
          priority: 'low' | 'medium' | 'high'
          repository: Json | null
          live_url: string | null
          tech_stack: string[]
          start_date: string | null
          target_date: string | null
          completed_date: string | null
          tags: string[]
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          description?: string | null
          type: 'web-app' | 'chrome-extension' | 'safari-extension' | 'website' | 'website-template' | 'shopify-plugin' | 'wordpress-plugin' | 'mobile-app' | 'other'
          status?: 'planning' | 'in-progress' | 'on-hold' | 'completed' | 'archived'
          priority?: 'low' | 'medium' | 'high'
          repository?: Json | null
          live_url?: string | null
          tech_stack?: string[]
          start_date?: string | null
          target_date?: string | null
          completed_date?: string | null
          tags?: string[]
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          description?: string | null
          type?: 'web-app' | 'chrome-extension' | 'safari-extension' | 'website' | 'website-template' | 'shopify-plugin' | 'wordpress-plugin' | 'mobile-app' | 'other'
          status?: 'planning' | 'in-progress' | 'on-hold' | 'completed' | 'archived'
          priority?: 'low' | 'medium' | 'high'
          repository?: Json | null
          live_url?: string | null
          tech_stack?: string[]
          start_date?: string | null
          target_date?: string | null
          completed_date?: string | null
          tags?: string[]
          created_at?: string
          updated_at?: string
        }
      }
      content_posts: {
        Row: {
          id: string
          user_id: string
          title: string
          content: string
          platform: 'twitter' | 'linkedin' | 'instagram' | 'facebook' | 'blog' | 'youtube' | 'tiktok' | 'threads'
          status: 'idea' | 'draft' | 'review' | 'scheduled' | 'published' | 'archived'
          content_type: 'text' | 'image' | 'video' | 'carousel' | 'article'
          scheduled_date: string | null
          published_date: string | null
          tags: string[]
          category: string | null
          media: Json | null
          thread_posts: string[] | null
          campaign_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          content: string
          platform: 'twitter' | 'linkedin' | 'instagram' | 'facebook' | 'blog' | 'youtube' | 'tiktok' | 'threads'
          status?: 'idea' | 'draft' | 'review' | 'scheduled' | 'published' | 'archived'
          content_type: 'text' | 'image' | 'video' | 'carousel' | 'article'
          scheduled_date?: string | null
          published_date?: string | null
          tags?: string[]
          category?: string | null
          media?: Json | null
          thread_posts?: string[] | null
          campaign_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          content?: string
          platform?: 'twitter' | 'linkedin' | 'instagram' | 'facebook' | 'blog' | 'youtube' | 'tiktok' | 'threads'
          status?: 'idea' | 'draft' | 'review' | 'scheduled' | 'published' | 'archived'
          content_type?: 'text' | 'image' | 'video' | 'carousel' | 'article'
          scheduled_date?: string | null
          published_date?: string | null
          tags?: string[]
          category?: string | null
          media?: Json | null
          thread_posts?: string[] | null
          campaign_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      campaigns: {
        Row: {
          id: string
          user_id: string
          name: string
          description: string | null
          start_date: string | null
          end_date: string | null
          goal: string | null
          status: 'planning' | 'active' | 'completed'
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          description?: string | null
          start_date?: string | null
          end_date?: string | null
          goal?: string | null
          status?: 'planning' | 'active' | 'completed'
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          description?: string | null
          start_date?: string | null
          end_date?: string | null
          goal?: string | null
          status?: 'planning' | 'active' | 'completed'
          created_at?: string
        }
      }
    }
  }
}
