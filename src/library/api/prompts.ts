import { supabase } from '../supabase-client'
import type { Database } from '../database.types'
import { prepareInsert, prepareUpdate } from '../supabase-helpers'

type Prompt = Database['public']['Tables']['prompts']['Row']
type PromptInsert = Database['public']['Tables']['prompts']['Insert']
type PromptUpdate = Database['public']['Tables']['prompts']['Update']

export async function getPrompts() {
  const { data, error } = await supabase
    .from('prompts')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw error
  return data as Prompt[]
}

export async function getPrompt(id: string) {
  const { data, error } = await supabase
    .from('prompts')
    .select('*')
    .eq('id', id)
    .single()

  if (error) throw error
  return data as Prompt
}

export async function createPrompt(prompt: Omit<PromptInsert, 'user_id'>) {
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const insertData: Database['public']['Tables']['prompts']['Insert'] = {
    title: prompt.title,
    content: prompt.content,
    description: prompt.description,
    category: prompt.category,
    tags: prompt.tags || [],
    user_id: user.id,
  }

  const { data, error } = await supabase
    .from('prompts')
    .insert(prepareInsert(insertData))
    .select()
    .single()

  if (error) throw error
  return data as Prompt
}

export async function updatePrompt(id: string, updates: PromptUpdate) {
  const updateData: Database['public']['Tables']['prompts']['Update'] = {
    title: updates.title,
    content: updates.content,
    description: updates.description,
    category: updates.category,
    tags: updates.tags,
  }

  const { data, error } = await supabase
    .from('prompts')
    .update(prepareUpdate(updateData))
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data as Prompt
}

export async function deletePrompt(id: string) {
  const { error } = await supabase.from('prompts').delete().eq('id', id)

  if (error) throw error
}

export async function toggleFavorite(id: string) {
  const prompt = await getPrompt(id)

  return updatePrompt(id, {
    favorite: !prompt.favorite,
  })
}
