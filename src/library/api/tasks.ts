import { supabase } from '../supabase-client'
import type { Database } from '../database.types'
import { prepareInsert, prepareUpdate } from '../supabase-helpers'

type Task = Database['public']['Tables']['tasks']['Row']
type TaskInsert = Database['public']['Tables']['tasks']['Insert']
type TaskUpdate = Database['public']['Tables']['tasks']['Update']

export async function getTasks() {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw error
  return data as Task[]
}

export async function getTask(id: string) {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('id', id)
    .single()

  if (error) throw error
  return data as Task
}

export async function createTask(task: Omit<TaskInsert, 'user_id'>) {
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const insertData: Database['public']['Tables']['tasks']['Insert'] = {
    title: task.title,
    description: task.description,
    priority: task.priority,
    status: task.status || 'todo',
    completed: task.completed || false,
    tags: task.tags || [],
    user_id: user.id,
    due_date: task.due_date ? new Date(task.due_date).toISOString() : null,
  }

  const { data, error } = await supabase
    .from('tasks')
    .insert(prepareInsert(insertData))
    .select()
    .single()

  if (error) throw error
  return data as Task
}

export async function updateTask(id: string, updates: TaskUpdate) {
  const updateData: Database['public']['Tables']['tasks']['Update'] = {
    title: updates.title,
    description: updates.description,
    priority: updates.priority,
    status: updates.status,
    completed: updates.completed,
    tags: updates.tags,
    due_date: updates.due_date ? new Date(updates.due_date).toISOString() : undefined,
  }

  const { data, error } = await supabase
    .from('tasks')
    .update(prepareUpdate(updateData))
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data as Task
}

export async function deleteTask(id: string) {
  const { error } = await supabase.from('tasks').delete().eq('id', id)

  if (error) throw error
}

export async function toggleTask(id: string) {
  const task = await getTask(id)

  const updateData: Database['public']['Tables']['tasks']['Update'] = {
    completed: !task.completed,
    completed_at: task.completed ? null : new Date().toISOString(),
  }

  const { data, error } = await supabase
    .from('tasks')
    .update(prepareUpdate(updateData))
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data as Task
}

// Task Comments
export async function getTaskComments(taskId: string) {
  const { data, error } = await supabase
    .from('task_comments')
    .select('*')
    .eq('task_id', taskId)
    .order('created_at', { ascending: true })

  if (error) throw error
  return data
}

export async function addTaskComment(taskId: string, content: string) {
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const insertData: Database['public']['Tables']['task_comments']['Insert'] = {
    task_id: taskId,
    user_id: user.id,
    content,
  }

  const { data, error } = await supabase
    .from('task_comments')
    .insert(prepareInsert(insertData))
    .select()
    .single()

  if (error) throw error
  return data
}

// Statistics
export async function getTaskStats() {
  const tasks = await getTasks()

  return {
    total: tasks.length,
    completed: tasks.filter((t) => t.completed).length,
    pending: tasks.filter((t) => !t.completed).length,
    urgent: tasks.filter((t) => t.priority === 'urgent').length,
    overdue: tasks.filter(
      (t) => t.due_date && new Date(t.due_date) < new Date() && !t.completed
    ).length,
  }
}
