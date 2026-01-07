import { supabase } from '../supabase-client'
import type { Database } from '../database.types'
import { prepareInsert, prepareUpdate } from '../supabase-helpers'

type Project = Database['public']['Tables']['projects']['Row']
type ProjectInsert = Database['public']['Tables']['projects']['Insert']
type ProjectUpdate = Database['public']['Tables']['projects']['Update']

export async function getProjects() {
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw error
  return data as Project[]
}

export async function getProject(id: string) {
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .eq('id', id)
    .single()

  if (error) throw error
  return data as Project
}

export async function createProject(project: Omit<ProjectInsert, 'user_id'>) {
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const insertData: Database['public']['Tables']['projects']['Insert'] = {
    name: project.name,
    description: project.description,
    type: project.type,
    status: project.status || 'planning',
    tech_stack: project.tech_stack || [],
    repository: project.repository,
    url: project.url,
    user_id: user.id,
  }

  const { data, error } = await supabase
    .from('projects')
    .insert(prepareInsert(insertData))
    .select()
    .single()

  if (error) throw error
  return data as Project
}

export async function updateProject(id: string, updates: ProjectUpdate) {
  const updateData: Database['public']['Tables']['projects']['Update'] = {
    name: updates.name,
    description: updates.description,
    type: updates.type,
    status: updates.status,
    tech_stack: updates.tech_stack,
    repository: updates.repository,
    url: updates.url,
  }

  const { data, error } = await supabase
    .from('projects')
    .update(prepareUpdate(updateData))
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data as Project
}

export async function deleteProject(id: string) {
  const { error } = await supabase.from('projects').delete().eq('id', id)

  if (error) throw error
}
