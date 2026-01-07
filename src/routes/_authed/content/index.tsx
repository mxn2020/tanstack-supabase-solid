import { createFileRoute } from '@tanstack/react-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getContentPosts, createContentPost, deleteContentPost } from '../../../lib/api/content'
import { Button, Card, Input, Select, Textarea, Badge } from '@tanstack-app/ui/react'
import { Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import toast from 'react-hot-toast'

export const Route = createFileRoute('/_authed/content/')({
  component: ContentPage,
})

function ContentPage() {
  const [isCreating, setIsCreating] = useState(false)
  const [newPost, setNewPost] = useState({
    title: '',
    content: '',
    platform: 'twitter' as const,
    content_type: 'text' as const,
  })

  const queryClient = useQueryClient()

  const { data: posts = [], isLoading } = useQuery({
    queryKey: ['content-posts'],
    queryFn: getContentPosts,
  })

  const createMutation = useMutation({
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
  })

  const deleteMutation = useMutation({
    mutationFn: deleteContentPost,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['content-posts'] })
      toast.success('Post deleted!')
    },
  })

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newPost.title.trim() || !newPost.content.trim()) return

    createMutation.mutate({
      title: newPost.title,
      content: newPost.content,
      platform: newPost.platform,
      content_type: newPost.content_type,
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
    <div className="min-h-screen bg-neutral-950 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-neutral-50 mb-2">Content</h1>
            <p className="text-neutral-400">Plan your social media content</p>
          </div>
          {!isCreating && (
            <Button onClick={() => setIsCreating(true)}>
              <Plus className="w-4 h-4 mr-2" />
              New Post
            </Button>
          )}
        </div>

        {/* Create Form */}
        {isCreating && (
          <Card className="p-6 mb-6 bg-neutral-900 border-neutral-800">
            <form onSubmit={handleCreate} className="space-y-4">
              <Input
                value={newPost.title}
                onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                placeholder="Post title..."
                className="bg-neutral-950 border-neutral-800 text-neutral-50"
              />
              <Textarea
                value={newPost.content}
                onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
                placeholder="Post content..."
                rows={4}
                className="bg-neutral-950 border-neutral-800 text-neutral-50"
              />
              <div className="grid grid-cols-2 gap-4">
                <Select
                  value={newPost.platform}
                  onValueChange={(value: any) =>
                    setNewPost({ ...newPost, platform: value })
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
                  value={newPost.content_type}
                  onValueChange={(value: any) =>
                    setNewPost({ ...newPost, content_type: value })
                  }
                >
                  <option value="text">Text</option>
                  <option value="image">Image</option>
                  <option value="video">Video</option>
                  <option value="carousel">Carousel</option>
                  <option value="article">Article</option>
                </Select>
              </div>
              <div className="flex gap-2">
                <Button type="submit" disabled={createMutation.isPending}>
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
        )}

        {/* Posts List */}
        {isLoading ? (
          <div className="text-center text-neutral-400 py-8">Loading posts...</div>
        ) : posts.length === 0 ? (
          <Card className="p-12 text-center bg-neutral-900 border-neutral-800">
            <p className="text-neutral-400 mb-4">No posts yet. Create your first post!</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {posts.map((post) => (
              <Card
                key={post.id}
                className="p-6 bg-neutral-900 border-neutral-800 hover:border-neutral-700 transition-colors"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-neutral-50 mb-2">
                      {post.title}
                    </h3>
                    <div className="flex flex-wrap gap-2 mb-3">
                      <Badge className={statusColors[post.status]}>
                        {post.status}
                      </Badge>
                      <Badge className={platformColors[post.platform]}>
                        {post.platform}
                      </Badge>
                      <Badge className="bg-purple-500/10 text-purple-500">
                        {post.content_type}
                      </Badge>
                    </div>
                  </div>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => deleteMutation.mutate(post.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
                <p className="text-sm text-neutral-400 line-clamp-2">{post.content}</p>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
