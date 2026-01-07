import { supabase } from '../supabase-client'
import type { Database } from '../database.types'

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

  const { data, error } = await supabase
    .from('prompts')
    .insert({
      ...prompt,
      user_id: user.id,
    })
    .select()
    .single()

  if (error) throw error
  return data as Prompt
}

export async function updatePrompt(id: string, updates: PromptUpdate) {
  const { data, error } = await supabase
    .from('prompts')
    .update(updates)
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
