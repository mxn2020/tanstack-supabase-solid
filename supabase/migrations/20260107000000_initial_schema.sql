-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- ENUMS
-- ============================================================================

CREATE TYPE priority AS ENUM ('low', 'medium', 'high', 'urgent');
CREATE TYPE task_status AS ENUM ('todo', 'in_progress', 'blocked', 'completed');
CREATE TYPE project_type AS ENUM (
  'web-app',
  'chrome-extension',
  'safari-extension',
  'website',
  'website-template',
  'shopify-plugin',
  'wordpress-plugin',
  'mobile-app',
  'other'
);
CREATE TYPE project_status AS ENUM ('planning', 'in-progress', 'on-hold', 'completed', 'archived');
CREATE TYPE platform AS ENUM ('twitter', 'linkedin', 'instagram', 'facebook', 'blog', 'youtube', 'tiktok', 'threads');
CREATE TYPE content_status AS ENUM ('idea', 'draft', 'review', 'scheduled', 'published', 'archived');
CREATE TYPE content_type AS ENUM ('text', 'image', 'video', 'carousel', 'article');
CREATE TYPE campaign_status AS ENUM ('planning', 'active', 'completed');

-- ============================================================================
-- TASKS APP TABLES
-- ============================================================================

-- Tasks
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  completed BOOLEAN DEFAULT FALSE NOT NULL,
  priority priority NOT NULL,
  status task_status DEFAULT 'todo' NOT NULL,
  due_date TIMESTAMP WITH TIME ZONE,
  start_date TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  tags TEXT[] DEFAULT '{}',
  project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Task Comments
CREATE TABLE task_comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- ============================================================================
-- PROMPTS APP TABLES
-- ============================================================================

-- Prompts
CREATE TABLE prompts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  description TEXT,
  category TEXT,
  tags TEXT[] DEFAULT '{}',
  variables JSONB,
  favorite BOOLEAN DEFAULT FALSE NOT NULL,
  usage_count INTEGER DEFAULT 0 NOT NULL,
  last_used_at TIMESTAMP WITH TIME ZONE,
  is_public BOOLEAN DEFAULT FALSE NOT NULL,
  fork_count INTEGER DEFAULT 0 NOT NULL,
  parent_prompt_id UUID REFERENCES prompts(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Prompt Categories
CREATE TABLE prompt_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  color TEXT NOT NULL,
  icon TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Prompt Versions
CREATE TABLE prompt_versions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  prompt_id UUID NOT NULL REFERENCES prompts(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  version_number INTEGER NOT NULL,
  change_note TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- ============================================================================
-- PROJECTS APP TABLES
-- ============================================================================

-- Projects
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  type project_type NOT NULL,
  status project_status DEFAULT 'planning' NOT NULL,
  priority priority DEFAULT 'medium' NOT NULL,
  repository JSONB,
  live_url TEXT,
  tech_stack TEXT[] DEFAULT '{}',
  start_date TIMESTAMP WITH TIME ZONE,
  target_date TIMESTAMP WITH TIME ZONE,
  completed_date TIMESTAMP WITH TIME ZONE,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Project Milestones
CREATE TABLE project_milestones (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  due_date TIMESTAMP WITH TIME ZONE,
  completed BOOLEAN DEFAULT FALSE NOT NULL,
  completed_at TIMESTAMP WITH TIME ZONE,
  order_num INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Project Notes
CREATE TABLE project_notes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- ============================================================================
-- CONTENT APP TABLES
-- ============================================================================

-- Content Posts
CREATE TABLE content_posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  platform platform NOT NULL,
  status content_status DEFAULT 'idea' NOT NULL,
  content_type content_type NOT NULL,
  scheduled_date TIMESTAMP WITH TIME ZONE,
  published_date TIMESTAMP WITH TIME ZONE,
  tags TEXT[] DEFAULT '{}',
  category TEXT,
  media JSONB,
  thread_posts TEXT[],
  campaign_id UUID REFERENCES campaigns(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Campaigns
CREATE TABLE campaigns (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  start_date TIMESTAMP WITH TIME ZONE,
  end_date TIMESTAMP WITH TIME ZONE,
  goal TEXT,
  status campaign_status DEFAULT 'planning' NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Content Ideas
CREATE TABLE content_ideas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  platform TEXT,
  category TEXT,
  priority priority DEFAULT 'medium' NOT NULL,
  converted BOOLEAN DEFAULT FALSE NOT NULL,
  converted_post_id UUID REFERENCES content_posts(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- ============================================================================
-- INDEXES
-- ============================================================================

-- Tasks indexes
CREATE INDEX tasks_user_id_idx ON tasks(user_id);
CREATE INDEX tasks_user_id_status_idx ON tasks(user_id, status);
CREATE INDEX tasks_user_id_due_date_idx ON tasks(user_id, due_date);
CREATE INDEX tasks_project_id_idx ON tasks(project_id);

-- Task Comments indexes
CREATE INDEX task_comments_task_id_idx ON task_comments(task_id);

-- Prompts indexes
CREATE INDEX prompts_user_id_idx ON prompts(user_id);
CREATE INDEX prompts_category_idx ON prompts(category);
CREATE INDEX prompts_user_id_category_idx ON prompts(user_id, category);
CREATE INDEX prompts_user_id_favorite_idx ON prompts(user_id, favorite);
CREATE INDEX prompts_is_public_idx ON prompts(is_public);

-- Prompt Categories indexes
CREATE INDEX prompt_categories_user_id_idx ON prompt_categories(user_id);
CREATE INDEX prompt_categories_user_id_name_idx ON prompt_categories(user_id, name);

-- Prompt Versions indexes
CREATE INDEX prompt_versions_prompt_id_idx ON prompt_versions(prompt_id);

-- Projects indexes
CREATE INDEX projects_user_id_idx ON projects(user_id);
CREATE INDEX projects_user_id_type_idx ON projects(user_id, type);
CREATE INDEX projects_user_id_status_idx ON projects(user_id, status);

-- Project Milestones indexes
CREATE INDEX project_milestones_project_id_idx ON project_milestones(project_id);

-- Project Notes indexes
CREATE INDEX project_notes_project_id_idx ON project_notes(project_id);

-- Content Posts indexes
CREATE INDEX content_posts_user_id_idx ON content_posts(user_id);
CREATE INDEX content_posts_user_id_status_idx ON content_posts(user_id, status);
CREATE INDEX content_posts_user_id_platform_idx ON content_posts(user_id, platform);
CREATE INDEX content_posts_user_id_scheduled_date_idx ON content_posts(user_id, scheduled_date);
CREATE INDEX content_posts_campaign_id_idx ON content_posts(campaign_id);

-- Campaigns indexes
CREATE INDEX campaigns_user_id_idx ON campaigns(user_id);

-- Content Ideas indexes
CREATE INDEX content_ideas_user_id_idx ON content_ideas(user_id);
CREATE INDEX content_ideas_user_id_converted_idx ON content_ideas(user_id, converted);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE task_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE prompts ENABLE ROW LEVEL SECURITY;
ALTER TABLE prompt_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE prompt_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_ideas ENABLE ROW LEVEL SECURITY;

-- Tasks policies
CREATE POLICY "Users can view their own tasks" ON tasks FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own tasks" ON tasks FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own tasks" ON tasks FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own tasks" ON tasks FOR DELETE USING (auth.uid() = user_id);

-- Task Comments policies
CREATE POLICY "Users can view comments on their tasks" ON task_comments FOR SELECT
  USING (EXISTS (SELECT 1 FROM tasks WHERE tasks.id = task_comments.task_id AND tasks.user_id = auth.uid()));
CREATE POLICY "Users can insert comments on their tasks" ON task_comments FOR INSERT
  WITH CHECK (auth.uid() = user_id AND EXISTS (SELECT 1 FROM tasks WHERE tasks.id = task_comments.task_id AND tasks.user_id = auth.uid()));
CREATE POLICY "Users can delete their own comments" ON task_comments FOR DELETE USING (auth.uid() = user_id);

-- Prompts policies
CREATE POLICY "Users can view their own prompts or public prompts" ON prompts FOR SELECT
  USING (auth.uid() = user_id OR is_public = TRUE);
CREATE POLICY "Users can insert their own prompts" ON prompts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own prompts" ON prompts FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own prompts" ON prompts FOR DELETE USING (auth.uid() = user_id);

-- Prompt Categories policies
CREATE POLICY "Users can view their own prompt categories" ON prompt_categories FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own prompt categories" ON prompt_categories FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own prompt categories" ON prompt_categories FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own prompt categories" ON prompt_categories FOR DELETE USING (auth.uid() = user_id);

-- Prompt Versions policies
CREATE POLICY "Users can view versions of their prompts" ON prompt_versions FOR SELECT
  USING (EXISTS (SELECT 1 FROM prompts WHERE prompts.id = prompt_versions.prompt_id AND prompts.user_id = auth.uid()));
CREATE POLICY "Users can insert versions of their prompts" ON prompt_versions FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM prompts WHERE prompts.id = prompt_versions.prompt_id AND prompts.user_id = auth.uid()));

-- Projects policies
CREATE POLICY "Users can view their own projects" ON projects FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own projects" ON projects FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own projects" ON projects FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own projects" ON projects FOR DELETE USING (auth.uid() = user_id);

-- Project Milestones policies
CREATE POLICY "Users can view milestones of their projects" ON project_milestones FOR SELECT
  USING (EXISTS (SELECT 1 FROM projects WHERE projects.id = project_milestones.project_id AND projects.user_id = auth.uid()));
CREATE POLICY "Users can insert milestones for their projects" ON project_milestones FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM projects WHERE projects.id = project_milestones.project_id AND projects.user_id = auth.uid()));
CREATE POLICY "Users can update milestones of their projects" ON project_milestones FOR UPDATE
  USING (EXISTS (SELECT 1 FROM projects WHERE projects.id = project_milestones.project_id AND projects.user_id = auth.uid()));
CREATE POLICY "Users can delete milestones of their projects" ON project_milestones FOR DELETE
  USING (EXISTS (SELECT 1 FROM projects WHERE projects.id = project_milestones.project_id AND projects.user_id = auth.uid()));

-- Project Notes policies
CREATE POLICY "Users can view notes on their projects" ON project_notes FOR SELECT
  USING (EXISTS (SELECT 1 FROM projects WHERE projects.id = project_notes.project_id AND projects.user_id = auth.uid()));
CREATE POLICY "Users can insert notes on their projects" ON project_notes FOR INSERT
  WITH CHECK (auth.uid() = user_id AND EXISTS (SELECT 1 FROM projects WHERE projects.id = project_notes.project_id AND projects.user_id = auth.uid()));
CREATE POLICY "Users can update their own project notes" ON project_notes FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own project notes" ON project_notes FOR DELETE USING (auth.uid() = user_id);

-- Content Posts policies
CREATE POLICY "Users can view their own content posts" ON content_posts FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own content posts" ON content_posts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own content posts" ON content_posts FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own content posts" ON content_posts FOR DELETE USING (auth.uid() = user_id);

-- Campaigns policies
CREATE POLICY "Users can view their own campaigns" ON campaigns FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own campaigns" ON campaigns FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own campaigns" ON campaigns FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own campaigns" ON campaigns FOR DELETE USING (auth.uid() = user_id);

-- Content Ideas policies
CREATE POLICY "Users can view their own content ideas" ON content_ideas FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own content ideas" ON content_ideas FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own content ideas" ON content_ideas FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own content ideas" ON content_ideas FOR DELETE USING (auth.uid() = user_id);

-- ============================================================================
-- TRIGGERS FOR UPDATED_AT
-- ============================================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON tasks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_prompts_updated_at BEFORE UPDATE ON prompts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_project_notes_updated_at BEFORE UPDATE ON project_notes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_content_posts_updated_at BEFORE UPDATE ON content_posts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
