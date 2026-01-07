import { supabase } from '../supabase-client'
import type { Database } from '../database.types'

type ContentPost = Database['public']['Tables']['content_posts']['Row']
type ContentPostInsert = Database['public']['Tables']['content_posts']['Insert']
type ContentPostUpdate = Database['public']['Tables']['content_posts']['Update']
type Campaign = Database['public']['Tables']['campaigns']['Row']

export async function getContentPosts() {
  const { data, error } = await supabase
    .from('content_posts')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw error
  return data as ContentPost[]
}

export async function getContentPost(id: string) {
  const { data, error } = await supabase
    .from('content_posts')
    .select('*')
    .eq('id', id)
    .single()

  if (error) throw error
  return data as ContentPost
}

export async function createContentPost(
  post: Omit<ContentPostInsert, 'user_id'>
) {
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const { data, error } = await supabase
    .from('content_posts')
    .insert({
      ...post,
      user_id: user.id,
    })
    .select()
    .single()

  if (error) throw error
  return data as ContentPost
}

export async function updateContentPost(id: string, updates: ContentPostUpdate) {
  const { data, error } = await supabase
    .from('content_posts')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data as ContentPost
}

export async function deleteContentPost(id: string) {
  const { error } = await supabase.from('content_posts').delete().eq('id', id)

  if (error) throw error
}

// Campaigns
export async function getCampaigns() {
  const { data, error } = await supabase
    .from('campaigns')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw error
  return data as Campaign[]
}
