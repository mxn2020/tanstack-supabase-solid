import { createFileRoute } from '@tanstack/solid-router'
import { createQuery, createMutation, useQueryClient } from '@tanstack/solid-query'
import { getContentPosts, createContentPost, deleteContentPost } from '../../../library/api/content'
import { Button, Card, Input, Select, Textarea, Badge } from '@tanstack-app/ui/solid'
import { Plus, Trash2 } from 'lucide-solid'
import { createSignal, Show, For } from 'solid-js'
import toast from 'solid-toast'

export const Route = createFileRoute('/_authed/content/')({
  component: ContentPage,
})

function ContentPage() {
  const [isCreating, setIsCreating] = createSignal(false)
  const [newPost, setNewPost] = createSignal({
    title: '',
    content: '',
    platform: 'twitter' as const,
    content_type: 'text' as const,
  })

  const queryClient = useQueryClient()

  const postsQuery = createQuery(() => ({
    queryKey: ['content-posts'],
    queryFn: getContentPosts,
  }))

  const posts = () => postsQuery.data ?? []
  const isLoading = () => postsQuery.isLoading

  const createPostMutation = createMutation(() => ({
    mutationFn: createContentPost,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['content-posts'] })
      setNewPost({ title: '', content: '', platform: 'twitter', content_type: 'text' })
      setIsCreating(false)
      toast.success('Post created!')
    },
    onError: () => {
      toast.error('Failed to create post')
    },
  }))

  const deletePostMutation = createMutation(() => ({
    mutationFn: deleteContentPost,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['content-posts'] })
      toast.success('Post deleted!')
    },
  }))

  const handleCreate = (e: SubmitEvent) => {
    e.preventDefault()
    if (!newPost().title.trim() || !newPost().content.trim()) return

    createPostMutation.mutate({
      title: newPost().title,
      content: newPost().content,
      platform: newPost().platform,
      content_type: newPost().content_type,
      status: 'draft',
      tags: [],
    })
  }

  const statusColors = {
    idea: 'bg-gray-500/10 text-gray-500',
    draft: 'bg-blue-500/10 text-blue-500',
    review: 'bg-yellow-500/10 text-yellow-500',
    scheduled: 'bg-purple-500/10 text-purple-500',
    published: 'bg-green-500/10 text-green-500',
    archived: 'bg-neutral-500/10 text-neutral-500',
  }

  const platformColors = {
    twitter: 'bg-blue-400/10 text-blue-400',
    linkedin: 'bg-blue-600/10 text-blue-600',
    instagram: 'bg-pink-500/10 text-pink-500',
    facebook: 'bg-blue-700/10 text-blue-700',
    blog: 'bg-green-500/10 text-green-500',
    youtube: 'bg-red-500/10 text-red-500',
    tiktok: 'bg-pink-600/10 text-pink-600',
    threads: 'bg-neutral-400/10 text-neutral-400',
  }

  return (
    <div class="min-h-screen bg-neutral-950 p-8">
      <div class="max-w-6xl mx-auto">
        <div class="mb-8 flex items-center justify-between">
          <div>
            <h1 class="text-4xl font-bold text-neutral-50 mb-2">Content</h1>
            <p class="text-neutral-400">Plan your social media content</p>
          </div>
          <Show when={!isCreating()}>
            <Button onClick={() => setIsCreating(true)}>
              <Plus class="w-4 h-4 mr-2" />
              New Post
            </Button>
          </Show>
        </div>

        {/* Create Form */}
        <Show when={isCreating()}>
          <Card class="p-6 mb-6 bg-neutral-900 border-neutral-800">
            <form onSubmit={handleCreate} class="space-y-4">
              <Input
                value={newPost().title}
                onInput={(e) => setNewPost({ ...newPost(), title: e.currentTarget.value })}
                placeholder="Post title..."
                class="bg-neutral-950 border-neutral-800 text-neutral-50"
              />
              <Textarea
                value={newPost().content}
                onInput={(e) => setNewPost({ ...newPost(), content: e.currentTarget.value })}
                placeholder="Post content..."
                rows={4}
                class="bg-neutral-950 border-neutral-800 text-neutral-50"
              />
              <div class="grid grid-cols-2 gap-4">
                <Select
                  value={newPost().platform}
                  onValueChange={(value: any) =>
                    setNewPost({ ...newPost(), platform: value })
                  }
                >
                  <option value="twitter">Twitter</option>
                  <option value="linkedin">LinkedIn</option>
                  <option value="instagram">Instagram</option>
                  <option value="facebook">Facebook</option>
                  <option value="blog">Blog</option>
                  <option value="youtube">YouTube</option>
                  <option value="tiktok">TikTok</option>
                  <option value="threads">Threads</option>
                </Select>
                <Select
                  value={newPost().content_type}
                  onValueChange={(value: any) =>
                    setNewPost({ ...newPost(), content_type: value })
                  }
                >
                  <option value="text">Text</option>
                  <option value="image">Image</option>
                  <option value="video">Video</option>
                  <option value="carousel">Carousel</option>
                  <option value="article">Article</option>
                </Select>
              </div>
              <div class="flex gap-2">
                <Button type="submit" disabled={createPostMutation.isPending}>
                  Create Post
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsCreating(false)
                    setNewPost({ title: '', content: '', platform: 'twitter', content_type: 'text' })
                  }}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </Card>
        </Show>

        {/* Posts List */}
        <Show
          when={!isLoading()}
          fallback={<div class="text-center text-neutral-400 py-8">Loading posts...</div>}
        >
          <Show
            when={posts().length > 0}
            fallback={
              <Card class="p-12 text-center bg-neutral-900 border-neutral-800">
                <p class="text-neutral-400 mb-4">No posts yet. Create your first post!</p>
              </Card>
            }
          >
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <For each={posts()}>
                {(post) => (
                  <Card
                    class="p-6 bg-neutral-900 border-neutral-800 hover:border-neutral-700 transition-colors"
                  >
                    <div class="flex items-start justify-between mb-3">
                      <div class="flex-1">
                        <h3 class="text-lg font-semibold text-neutral-50 mb-2">
                          {post.title}
                        </h3>
                        <div class="flex flex-wrap gap-2 mb-3">
                          <Badge class={statusColors[post.status]}>
                            {post.status}
                          </Badge>
                          <Badge class={platformColors[post.platform]}>
                            {post.platform}
                          </Badge>
                          <Badge class="bg-purple-500/10 text-purple-500">
                            {post.content_type}
                          </Badge>
                        </div>
                      </div>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => deletePostMutation.mutate(post.id)}
                      >
                        <Trash2 class="w-4 h-4" />
                      </Button>
                    </div>
                    <p class="text-sm text-neutral-400 line-clamp-2">{post.content}</p>
                  </Card>
                )}
              </For>
            </div>
          </Show>
        </Show>
      </div>
    </div>
  )
}
