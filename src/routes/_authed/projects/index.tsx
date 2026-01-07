import { createFileRoute } from '@tanstack/solid-router'
import { createQuery, createMutation, useQueryClient } from '@tanstack/solid-query'
import { getProjects, createProject, deleteProject } from '../../../library/api/projects'
import { Button, Card, Input, Select, Badge } from '@tanstack-app/ui/solid'
import { Plus, Trash2, ExternalLink } from 'lucide-solid'
import { createSignal, Show, For } from 'solid-js'
import toast from 'solid-toast'

export const Route = createFileRoute('/_authed/projects/')({
  component: ProjectsPage,
})

function ProjectsPage() {
  const [isCreating, setIsCreating] = createSignal(false)
  const [newProject, setNewProject] = createSignal({
    name: '',
    type: 'web-app' as const,
    priority: 'medium' as const,
  })

  const queryClient = useQueryClient()

  const projectsQuery = createQuery(() => ({
    queryKey: ['projects'],
    queryFn: getProjects,
  }))

  const projects = () => projectsQuery.data ?? []
  const isLoading = () => projectsQuery.isLoading

  const createMut = createMutation(() => ({
    mutationFn: createProject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      setNewProject({ name: '', type: 'web-app', priority: 'medium' })
      setIsCreating(false)
      toast.success('Project created!')
    },
    onError: () => {
      toast.error('Failed to create project')
    },
  }))

  const deleteMut = createMutation(() => ({
    mutationFn: deleteProject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      toast.success('Project deleted!')
    },
  }))

  const handleCreate = (e: SubmitEvent) => {
    e.preventDefault()
    if (!newProject().name.trim()) return

    createMut.mutate({
      name: newProject().name,
      type: newProject().type,
      priority: newProject().priority,
      status: 'planning',
      tech_stack: [],
      tags: [],
    })
  }

  const statusColors = {
    planning: 'bg-gray-500/10 text-gray-500',
    'in-progress': 'bg-blue-500/10 text-blue-500',
    'on-hold': 'bg-yellow-500/10 text-yellow-500',
    completed: 'bg-green-500/10 text-green-500',
    archived: 'bg-neutral-500/10 text-neutral-500',
  }

  const priorityColors = {
    low: 'bg-gray-500/10 text-gray-500',
    medium: 'bg-blue-500/10 text-blue-500',
    high: 'bg-orange-500/10 text-orange-500',
  }

  return (
    <div class="min-h-screen bg-neutral-950 p-8">
      <div class="max-w-6xl mx-auto">
        <div class="mb-8 flex items-center justify-between">
          <div>
            <h1 class="text-4xl font-bold text-neutral-50 mb-2">Projects</h1>
            <p class="text-neutral-400">Track your development projects</p>
          </div>
          <Show when={!isCreating()}>
            <Button onClick={() => setIsCreating(true)}>
              <Plus class="w-4 h-4 mr-2" />
              New Project
            </Button>
          </Show>
        </div>

        {/* Create Form */}
        <Show when={isCreating()}>
          <Card class="p-6 mb-6 bg-neutral-900 border-neutral-800">
            <form onSubmit={handleCreate} class="space-y-4">
              <Input
                value={newProject().name}
                onInput={(e) => setNewProject({ ...newProject(), name: e.currentTarget.value })}
                placeholder="Project name..."
                class="bg-neutral-950 border-neutral-800 text-neutral-50"
              />
              <div class="grid grid-cols-2 gap-4">
                <Select
                  value={newProject().type}
                  onValueChange={(value: any) =>
                    setNewProject({ ...newProject(), type: value })
                  }
                >
                  <option value="web-app">Web App</option>
                  <option value="chrome-extension">Chrome Extension</option>
                  <option value="mobile-app">Mobile App</option>
                  <option value="website">Website</option>
                  <option value="other">Other</option>
                </Select>
                <Select
                  value={newProject().priority}
                  onValueChange={(value: any) =>
                    setNewProject({ ...newProject(), priority: value })
                  }
                >
                  <option value="low">Low Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="high">High Priority</option>
                </Select>
              </div>
              <div class="flex gap-2">
                <Button type="submit" disabled={createMut.isPending}>
                  Create Project
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsCreating(false)
                    setNewProject({ name: '', type: 'web-app', priority: 'medium' })
                  }}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </Card>
        </Show>

        {/* Projects List */}
        <Show
          when={!isLoading()}
          fallback={
            <div class="text-center text-neutral-400 py-8">Loading projects...</div>
          }
        >
          <Show
            when={projects().length > 0}
            fallback={
              <Card class="p-12 text-center bg-neutral-900 border-neutral-800">
                <p class="text-neutral-400 mb-4">No projects yet. Create your first project!</p>
              </Card>
            }
          >
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <For each={projects()}>
                {(project) => (
                  <Card
                    class="p-6 bg-neutral-900 border-neutral-800 hover:border-neutral-700 transition-colors"
                  >
                    <div class="flex items-start justify-between mb-3">
                      <div class="flex-1">
                        <h3 class="text-lg font-semibold text-neutral-50 mb-2">
                          {project.name}
                        </h3>
                        <div class="flex flex-wrap gap-2 mb-3">
                          <Badge class={statusColors[project.status]}>
                            {project.status}
                          </Badge>
                          <Badge class={priorityColors[project.priority]}>
                            {project.priority}
                          </Badge>
                          <Badge class="bg-purple-500/10 text-purple-500">
                            {project.type}
                          </Badge>
                        </div>
                      </div>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => deleteMut.mutate(project.id)}
                      >
                        <Trash2 class="w-4 h-4" />
                      </Button>
                    </div>
                    <Show when={project.live_url}>
                      <a
                        href={project.live_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        class="text-sm text-blue-400 hover:text-blue-300 flex items-center gap-1"
                      >
                        <ExternalLink class="w-3 h-3" />
                        View Live
                      </a>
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
