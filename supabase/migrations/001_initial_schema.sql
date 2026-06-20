-- HX Initial Schema
-- Includes: core entities, relationships, activity logs, memory pins, provenance

-- =============================================================================
-- ENUMS
-- =============================================================================

CREATE TYPE memory_importance AS ENUM ('critical', 'high', 'medium', 'low');
CREATE TYPE entity_status AS ENUM ('active', 'archived');
CREATE TYPE task_status AS ENUM ('todo', 'in_progress', 'done', 'cancelled');
CREATE TYPE task_priority AS ENUM ('low', 'medium', 'high', 'urgent');
CREATE TYPE decision_status AS ENUM ('active', 'superseded');
CREATE TYPE relationship_type AS ENUM (
  'owns', 'belongs_to', 'assigned_to', 'worked_on', 'affects', 'has', 'applies_to'
);
CREATE TYPE entity_kind AS ENUM (
  'person', 'organization', 'project', 'task', 'decision', 'goal',
  'knowledge_item', 'constraint', 'conversation'
);
CREATE TYPE constraint_kind AS ENUM ('constraint', 'priority', 'preference');
CREATE TYPE conversation_role AS ENUM ('user', 'assistant', 'system');
CREATE TYPE memory_source AS ENUM ('manual', 'chat', 'import', 'system');
CREATE TYPE activity_action AS ENUM (
  'project_created',
  'project_updated',
  'project_archived',
  'task_created',
  'task_updated',
  'task_completed',
  'task_archived',
  'decision_created',
  'decision_updated',
  'decision_superseded',
  'person_created',
  'person_updated',
  'relationship_created',
  'relationship_deleted',
  'person_assigned',
  'person_worked_on',
  'knowledge_created',
  'knowledge_updated',
  'constraint_created',
  'constraint_updated',
  'goal_created',
  'goal_updated',
  'founder_context_updated',
  'organization_created',
  'organization_updated'
);

-- =============================================================================
-- CORE TABLES
-- =============================================================================

CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE workspaces (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT 'HM Coding',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE founder_context (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL UNIQUE REFERENCES workspaces(id) ON DELETE CASCADE,
  founder_name TEXT NOT NULL DEFAULT 'Harmit',
  company_name TEXT NOT NULL DEFAULT 'HM Coding',
  company_description TEXT,
  mission TEXT,
  source memory_source NOT NULL DEFAULT 'system',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE founder_priorities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  importance memory_importance NOT NULL DEFAULT 'critical',
  pinned BOOLEAN NOT NULL DEFAULT false,
  source memory_source NOT NULL DEFAULT 'manual',
  sort_order INT NOT NULL DEFAULT 0,
  status entity_status NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  importance memory_importance NOT NULL DEFAULT 'high',
  pinned BOOLEAN NOT NULL DEFAULT false,
  source memory_source NOT NULL DEFAULT 'manual',
  status entity_status NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE people (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  role TEXT,
  skills TEXT[] NOT NULL DEFAULT '{}',
  notes TEXT,
  importance memory_importance NOT NULL DEFAULT 'medium',
  source memory_source NOT NULL DEFAULT 'manual',
  status entity_status NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  organization_id UUID REFERENCES organizations(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  description TEXT,
  importance memory_importance NOT NULL DEFAULT 'high',
  pinned BOOLEAN NOT NULL DEFAULT false,
  source memory_source NOT NULL DEFAULT 'manual',
  status entity_status NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  importance memory_importance NOT NULL DEFAULT 'high',
  source memory_source NOT NULL DEFAULT 'manual',
  status entity_status NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  status task_status NOT NULL DEFAULT 'todo',
  priority task_priority NOT NULL DEFAULT 'medium',
  importance memory_importance NOT NULL DEFAULT 'medium',
  source memory_source NOT NULL DEFAULT 'manual',
  due_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE decisions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  statement TEXT NOT NULL,
  rationale TEXT,
  status decision_status NOT NULL DEFAULT 'active',
  importance memory_importance NOT NULL DEFAULT 'high',
  pinned BOOLEAN NOT NULL DEFAULT false,
  source memory_source NOT NULL DEFAULT 'manual',
  superseded_by_id UUID REFERENCES decisions(id) ON DELETE SET NULL,
  source_conversation_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE constraints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  kind constraint_kind NOT NULL DEFAULT 'constraint',
  label TEXT NOT NULL,
  description TEXT,
  importance memory_importance NOT NULL DEFAULT 'critical',
  pinned BOOLEAN NOT NULL DEFAULT false,
  source memory_source NOT NULL DEFAULT 'manual',
  project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
  status entity_status NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE knowledge_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT NOT NULL DEFAULT '',
  importance memory_importance NOT NULL DEFAULT 'medium',
  pinned BOOLEAN NOT NULL DEFAULT false,
  source memory_source NOT NULL DEFAULT 'manual',
  project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
  person_id UUID REFERENCES people(id) ON DELETE SET NULL,
  tags TEXT[] NOT NULL DEFAULT '{}',
  status entity_status NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE relationships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  from_kind entity_kind NOT NULL,
  from_id UUID NOT NULL,
  to_kind entity_kind NOT NULL,
  to_id UUID NOT NULL,
  relationship_type relationship_type NOT NULL,
  source memory_source NOT NULL DEFAULT 'manual',
  metadata JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  title TEXT,
  project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  role conversation_role NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE ollama_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL UNIQUE REFERENCES workspaces(id) ON DELETE CASCADE,
  base_url TEXT NOT NULL DEFAULT 'http://localhost:11434',
  model TEXT NOT NULL DEFAULT 'qwen2.5',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =============================================================================
-- ACTIVITY LOG
-- =============================================================================

CREATE TABLE activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  actor_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  action activity_action NOT NULL,
  entity_kind entity_kind,
  entity_id UUID,
  summary TEXT NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}',
  source memory_source NOT NULL DEFAULT 'system',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =============================================================================
-- FOREIGN KEY: decisions.source_conversation_id
-- =============================================================================

ALTER TABLE decisions
  ADD CONSTRAINT decisions_source_conversation_id_fkey
  FOREIGN KEY (source_conversation_id) REFERENCES conversations(id) ON DELETE SET NULL;

-- =============================================================================
-- INDEXES
-- =============================================================================

CREATE INDEX idx_workspaces_owner ON workspaces(owner_id);

CREATE INDEX idx_founder_priorities_workspace ON founder_priorities(workspace_id);
CREATE INDEX idx_organizations_workspace ON organizations(workspace_id);
CREATE INDEX idx_people_workspace ON people(workspace_id);
CREATE INDEX idx_projects_workspace ON projects(workspace_id);
CREATE INDEX idx_goals_project ON goals(project_id);
CREATE INDEX idx_tasks_workspace ON tasks(workspace_id);
CREATE INDEX idx_tasks_project ON tasks(project_id);
CREATE INDEX idx_decisions_workspace ON decisions(workspace_id);
CREATE INDEX idx_constraints_workspace ON constraints(workspace_id);
CREATE INDEX idx_knowledge_workspace ON knowledge_items(workspace_id);
CREATE INDEX idx_relationships_workspace ON relationships(workspace_id);
CREATE INDEX idx_relationships_from ON relationships(from_kind, from_id);
CREATE INDEX idx_relationships_to ON relationships(to_kind, to_id);
CREATE INDEX idx_conversations_workspace ON conversations(workspace_id);
CREATE INDEX idx_messages_conversation ON messages(conversation_id);
CREATE INDEX idx_activity_logs_workspace ON activity_logs(workspace_id);
CREATE INDEX idx_activity_logs_created ON activity_logs(workspace_id, created_at DESC);
CREATE INDEX idx_activity_logs_entity ON activity_logs(entity_kind, entity_id);

-- Pinned memories fast lookup
CREATE INDEX idx_constraints_pinned ON constraints(workspace_id) WHERE pinned = true;
CREATE INDEX idx_decisions_pinned ON decisions(workspace_id) WHERE pinned = true;
CREATE INDEX idx_knowledge_pinned ON knowledge_items(workspace_id) WHERE pinned = true;
CREATE INDEX idx_projects_pinned ON projects(workspace_id) WHERE pinned = true;
CREATE INDEX idx_organizations_pinned ON organizations(workspace_id) WHERE pinned = true;
CREATE INDEX idx_founder_priorities_pinned ON founder_priorities(workspace_id) WHERE pinned = true;

-- =============================================================================
-- ROW LEVEL SECURITY
-- =============================================================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE founder_context ENABLE ROW LEVEL SECURITY;
ALTER TABLE founder_priorities ENABLE ROW LEVEL SECURITY;
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE people ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE decisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE constraints ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE relationships ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE ollama_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

-- Helper: workspace IDs owned by current user
CREATE OR REPLACE FUNCTION user_workspace_ids()
RETURNS SETOF UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id FROM workspaces WHERE owner_id = auth.uid();
$$;

-- Profiles
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT USING (id = auth.uid());
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE USING (id = auth.uid());
CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT WITH CHECK (id = auth.uid());

-- Workspaces
CREATE POLICY "Users can view own workspaces"
  ON workspaces FOR SELECT USING (owner_id = auth.uid());
CREATE POLICY "Users can create workspaces"
  ON workspaces FOR INSERT WITH CHECK (owner_id = auth.uid());
CREATE POLICY "Users can update own workspaces"
  ON workspaces FOR UPDATE USING (owner_id = auth.uid());

-- Generic workspace-scoped policy macro via individual policies
CREATE POLICY "Workspace access" ON founder_context
  FOR ALL USING (workspace_id IN (SELECT user_workspace_ids()));
CREATE POLICY "Workspace access" ON founder_priorities
  FOR ALL USING (workspace_id IN (SELECT user_workspace_ids()));
CREATE POLICY "Workspace access" ON organizations
  FOR ALL USING (workspace_id IN (SELECT user_workspace_ids()));
CREATE POLICY "Workspace access" ON people
  FOR ALL USING (workspace_id IN (SELECT user_workspace_ids()));
CREATE POLICY "Workspace access" ON projects
  FOR ALL USING (workspace_id IN (SELECT user_workspace_ids()));
CREATE POLICY "Workspace access" ON goals
  FOR ALL USING (workspace_id IN (SELECT user_workspace_ids()));
CREATE POLICY "Workspace access" ON tasks
  FOR ALL USING (workspace_id IN (SELECT user_workspace_ids()));
CREATE POLICY "Workspace access" ON decisions
  FOR ALL USING (workspace_id IN (SELECT user_workspace_ids()));
CREATE POLICY "Workspace access" ON constraints
  FOR ALL USING (workspace_id IN (SELECT user_workspace_ids()));
CREATE POLICY "Workspace access" ON knowledge_items
  FOR ALL USING (workspace_id IN (SELECT user_workspace_ids()));
CREATE POLICY "Workspace access" ON relationships
  FOR ALL USING (workspace_id IN (SELECT user_workspace_ids()));
CREATE POLICY "Workspace access" ON conversations
  FOR ALL USING (workspace_id IN (SELECT user_workspace_ids()));
CREATE POLICY "Workspace access" ON ollama_settings
  FOR ALL USING (workspace_id IN (SELECT user_workspace_ids()));
CREATE POLICY "Workspace access" ON activity_logs
  FOR ALL USING (workspace_id IN (SELECT user_workspace_ids()));

-- Messages: access via conversation workspace
CREATE POLICY "Messages via conversation workspace"
  ON messages FOR ALL
  USING (
    conversation_id IN (
      SELECT id FROM conversations
      WHERE workspace_id IN (SELECT user_workspace_ids())
    )
  );

-- =============================================================================
-- TRIGGERS: updated_at
-- =============================================================================

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER founder_context_updated_at
  BEFORE UPDATE ON founder_context
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER founder_priorities_updated_at
  BEFORE UPDATE ON founder_priorities
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER organizations_updated_at
  BEFORE UPDATE ON organizations
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER people_updated_at
  BEFORE UPDATE ON people
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER projects_updated_at
  BEFORE UPDATE ON projects
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER goals_updated_at
  BEFORE UPDATE ON goals
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER tasks_updated_at
  BEFORE UPDATE ON tasks
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER decisions_updated_at
  BEFORE UPDATE ON decisions
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER constraints_updated_at
  BEFORE UPDATE ON constraints
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER knowledge_items_updated_at
  BEFORE UPDATE ON knowledge_items
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER conversations_updated_at
  BEFORE UPDATE ON conversations
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER ollama_settings_updated_at
  BEFORE UPDATE ON ollama_settings
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO profiles (id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', NEW.email));
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
