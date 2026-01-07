import { createFileRoute } from '@tanstack/react-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getPrompts, createPrompt, deletePrompt, toggleFavorite } from '../../../lib/api/prompts'
import { Button, Card, Input, Textarea } from '@tanstack-app/ui/react'
import { Plus, Trash2, Star } from 'lucide-react'
import { useState } from 'react'
import toast from 'react-hot-toast'

export const Route = createFileRoute('/_authed/prompts/')({
  component: PromptsPage,
})

function PromptsPage() {
  const [isCreating, setIsCreating] = useState(false)
  const [newPrompt, setNewPrompt] = useState({ title: '', content: '' })

  const queryClient = useQueryClient()

  const { data: prompts = [], isLoading } = useQuery({
    queryKey: ['prompts'],
    queryFn: getPrompts,
  })

  const createMutation = useMutation({
    mutationFn: createPrompt,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['prompts'] })
      setNewPrompt({ title: '', content: '' })
      setIsCreating(false)
      toast.success('Prompt created!')
    },
    onError: () => {
      toast.error('Failed to create prompt')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: deletePrompt,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['prompts'] })
      toast.success('Prompt deleted!')
    },
  })

  const toggleFavoriteMutation = useMutation({
    mutationFn: toggleFavorite,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['prompts'] })
    },
  })

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newPrompt.title.trim() || !newPrompt.content.trim()) return

    createMutation.mutate({
      title: newPrompt.title,
      content: newPrompt.content,
      favorite: false,
      usage_count: 0,
      is_public: false,
      fork_count: 0,
      tags: [],
    })
  }

  return (
    <div className="min-h-screen bg-neutral-950 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-neutral-50 mb-2">Prompts</h1>
            <p className="text-neutral-400">Your AI prompt library</p>
          </div>
          {!isCreating && (
            <Button onClick={() => setIsCreating(true)}>
              <Plus className="w-4 h-4 mr-2" />
              New Prompt
            </Button>
          )}
        </div>

        {/* Create Form */}
        {isCreating && (
          <Card className="p-6 mb-6 bg-neutral-900 border-neutral-800">
            <form onSubmit={handleCreate} className="space-y-4">
              <Input
                value={newPrompt.title}
                onChange={(e) => setNewPrompt({ ...newPrompt, title: e.target.value })}
                placeholder="Prompt title..."
                className="bg-neutral-950 border-neutral-800 text-neutral-50"
              />
              <Textarea
                value={newPrompt.content}
                onChange={(e) => setNewPrompt({ ...newPrompt, content: e.target.value })}
                placeholder="Prompt content..."
                rows={6}
                className="bg-neutral-950 border-neutral-800 text-neutral-50"
              />
              <div className="flex gap-2">
                <Button type="submit" disabled={createMutation.isPending}>
                  Create Prompt
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsCreating(false)
                    setNewPrompt({ title: '', content: '' })
                  }}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </Card>
        )}

        {/* Prompts List */}
        {isLoading ? (
          <div className="text-center text-neutral-400 py-8">Loading prompts...</div>
        ) : prompts.length === 0 ? (
          <Card className="p-12 text-center bg-neutral-900 border-neutral-800">
            <p className="text-neutral-400 mb-4">No prompts yet. Create your first prompt!</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {prompts.map((prompt) => (
              <Card
                key={prompt.id}
                className="p-6 bg-neutral-900 border-neutral-800 hover:border-neutral-700 transition-colors"
              >
                <div className="flex items-start justify-between mb-3">
                  <h3 className="text-lg font-semibold text-neutral-50">{prompt.title}</h3>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleFavoriteMutation.mutate(prompt.id)}
                      className="text-neutral-400 hover:text-yellow-500 transition-colors"
                    >
                      <Star
                        className={`w-5 h-5 ${prompt.favorite ? 'fill-yellow-500 text-yellow-500' : ''}`}
                      />
                    </button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => deleteMutation.mutate(prompt.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <p className="text-sm text-neutral-400 line-clamp-3">{prompt.content}</p>
                {prompt.usage_count > 0 && (
                  <p className="text-xs text-neutral-500 mt-3">
                    Used {prompt.usage_count} times
                  </p>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
