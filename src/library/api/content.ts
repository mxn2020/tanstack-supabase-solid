import { supabase } from '../supabase-client'
import type { Database } from '../database.types'
import { prepareInsert, prepareUpdate } from '../supabase-helpers'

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

  const insertData: Database['public']['Tables']['content_posts']['Insert'] = {
    title: post.title,
    content: post.content,
    platform: post.platform,
    content_type: post.content_type || 'text',
    status: post.status || 'draft',
    scheduled_date: post.scheduled_date,
    published_date: post.published_date,
    tags: post.tags || [],
    category: post.category,
    media: post.media,
    user_id: user.id,
  }

  const { data, error } = await supabase
    .from('content_posts')
    .insert(prepareInsert(insertData))
    .select()
    .single()

  if (error) throw error
  return data as ContentPost
}

export async function updateContentPost(id: string, updates: ContentPostUpdate) {
  const updateData: Database['public']['Tables']['content_posts']['Update'] = {
    title: updates.title,
    content: updates.content,
    platform: updates.platform,
    content_type: updates.content_type,
    status: updates.status,
    scheduled_date: updates.scheduled_date,
    published_date: updates.published_date,
    tags: updates.tags,
    category: updates.category,
    media: updates.media,
  }

  const { data, error } = await supabase
    .from('content_posts')
    .update(prepareUpdate(updateData))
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
