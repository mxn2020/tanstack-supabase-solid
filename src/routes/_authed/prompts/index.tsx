import { createFileRoute } from '@tanstack/solid-router'
import { createQuery, createMutation, useQueryClient } from '@tanstack/solid-query'
import { getPrompts, createPrompt, deletePrompt, toggleFavorite } from '../../../library/api/prompts'
import { Button, Card, Input, Textarea } from '@tanstack-app/ui/solid'
import { Plus, Trash2, Star } from 'lucide-solid'
import { createSignal, Show, For } from 'solid-js'
import toast from 'solid-toast'

export const Route = createFileRoute('/_authed/prompts/')({
  component: PromptsPage,
})

function PromptsPage() {
  const [isCreating, setIsCreating] = createSignal(false)
  const [newPrompt, setNewPrompt] = createSignal({ title: '', content: '' })

  const queryClient = useQueryClient()

  const promptsQuery = createQuery(() => ({
    queryKey: ['prompts'],
    queryFn: getPrompts,
  }))

  const prompts = () => promptsQuery.data ?? []
  const isLoading = () => promptsQuery.isLoading

  const createMutation = createMutation(() => ({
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
  }))

  const deleteMutation = createMutation(() => ({
    mutationFn: deletePrompt,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['prompts'] })
      toast.success('Prompt deleted!')
    },
  }))

  const toggleFavoriteMutation = createMutation(() => ({
    mutationFn: toggleFavorite,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['prompts'] })
    },
  }))

  const handleCreate = (e: SubmitEvent) => {
    e.preventDefault()
    if (!newPrompt().title.trim() || !newPrompt().content.trim()) return

    createMutation.mutate({
      title: newPrompt().title,
      content: newPrompt().content,
      favorite: false,
      usage_count: 0,
      is_public: false,
      fork_count: 0,
      tags: [],
    })
  }

  return (
    <div class="min-h-screen bg-neutral-950 p-8">
      <div class="max-w-6xl mx-auto">
        <div class="mb-8 flex items-center justify-between">
          <div>
            <h1 class="text-4xl font-bold text-neutral-50 mb-2">Prompts</h1>
            <p class="text-neutral-400">Your AI prompt library</p>
          </div>
          <Show when={!isCreating()}>
            <Button onClick={() => setIsCreating(true)}>
              <Plus class="w-4 h-4 mr-2" />
              New Prompt
            </Button>
          </Show>
        </div>

        {/* Create Form */}
        <Show when={isCreating()}>
          <Card class="p-6 mb-6 bg-neutral-900 border-neutral-800">
            <form onSubmit={handleCreate} class="space-y-4">
              <Input
                value={newPrompt().title}
                onInput={(e) => setNewPrompt({ ...newPrompt(), title: e.currentTarget.value })}
                placeholder="Prompt title..."
                class="bg-neutral-950 border-neutral-800 text-neutral-50"
              />
              <Textarea
                value={newPrompt().content}
                onInput={(e) => setNewPrompt({ ...newPrompt(), content: e.currentTarget.value })}
                placeholder="Prompt content..."
                rows={6}
                class="bg-neutral-950 border-neutral-800 text-neutral-50"
              />
              <div class="flex gap-2">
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
        </Show>

        {/* Prompts List */}
        <Show
          when={!isLoading()}
          fallback={<div class="text-center text-neutral-400 py-8">Loading prompts...</div>}
        >
          <Show
            when={prompts().length > 0}
            fallback={
              <Card class="p-12 text-center bg-neutral-900 border-neutral-800">
                <p class="text-neutral-400 mb-4">No prompts yet. Create your first prompt!</p>
              </Card>
            }
          >
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <For each={prompts()}>
                {(prompt) => (
                  <Card
                    class="p-6 bg-neutral-900 border-neutral-800 hover:border-neutral-700 transition-colors"
                  >
                    <div class="flex items-start justify-between mb-3">
                      <h3 class="text-lg font-semibold text-neutral-50">{prompt.title}</h3>
                      <div class="flex items-center gap-2">
                        <button
                          onClick={() => toggleFavoriteMutation.mutate(prompt.id)}
                          class="text-neutral-400 hover:text-yellow-500 transition-colors"
                        >
                          <Star
                            class={`w-5 h-5 ${prompt.favorite ? 'fill-yellow-500 text-yellow-500' : ''}`}
                          />
                        </button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => deleteMutation.mutate(prompt.id)}
                        >
                          <Trash2 class="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    <p class="text-sm text-neutral-400 line-clamp-3">{prompt.content}</p>
                    <Show when={prompt.usage_count > 0}>
                      <p class="text-xs text-neutral-500 mt-3">
                        Used {prompt.usage_count} times
                      </p>
                    </Show>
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
