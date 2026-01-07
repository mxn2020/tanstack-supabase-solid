import { createFileRoute } from '@tanstack/react-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getProjects, createProject, deleteProject } from '../../../lib/api/projects'
import { Button, Card, Input, Select, Badge } from '@tanstack-app/ui/react'
import { Plus, Trash2, ExternalLink } from 'lucide-react'
import { useState } from 'react'
import toast from 'react-hot-toast'

export const Route = createFileRoute('/_authed/projects/')({
  component: ProjectsPage,
})

function ProjectsPage() {
  const [isCreating, setIsCreating] = useState(false)
  const [newProject, setNewProject] = useState({
    name: '',
    type: 'web-app' as const,
    priority: 'medium' as const,
  })

  const queryClient = useQueryClient()

  const { data: projects = [], isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: getProjects,
  })

  const createMutation = useMutation({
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
  })

  const deleteMutation = useMutation({
    mutationFn: deleteProject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      toast.success('Project deleted!')
    },
  })

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newProject.name.trim()) return

    createMutation.mutate({
      name: newProject.name,
      type: newProject.type,
      priority: newProject.priority,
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
    <div className="min-h-screen bg-neutral-950 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-neutral-50 mb-2">Projects</h1>
            <p className="text-neutral-400">Track your development projects</p>
          </div>
          {!isCreating && (
            <Button onClick={() => setIsCreating(true)}>
              <Plus className="w-4 h-4 mr-2" />
              New Project
            </Button>
          )}
        </div>

        {/* Create Form */}
        {isCreating && (
          <Card className="p-6 mb-6 bg-neutral-900 border-neutral-800">
            <form onSubmit={handleCreate} className="space-y-4">
              <Input
                value={newProject.name}
                onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                placeholder="Project name..."
                className="bg-neutral-950 border-neutral-800 text-neutral-50"
              />
              <div className="grid grid-cols-2 gap-4">
                <Select
                  value={newProject.type}
                  onValueChange={(value: any) =>
                    setNewProject({ ...newProject, type: value })
                  }
                >
                  <option value="web-app">Web App</option>
                  <option value="chrome-extension">Chrome Extension</option>
                  <option value="mobile-app">Mobile App</option>
                  <option value="website">Website</option>
                  <option value="other">Other</option>
                </Select>
                <Select
                  value={newProject.priority}
                  onValueChange={(value: any) =>
                    setNewProject({ ...newProject, priority: value })
                  }
                >
                  <option value="low">Low Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="high">High Priority</option>
                </Select>
              </div>
              <div className="flex gap-2">
                <Button type="submit" disabled={createMutation.isPending}>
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
        )}

        {/* Projects List */}
        {isLoading ? (
          <div className="text-center text-neutral-400 py-8">Loading projects...</div>
        ) : projects.length === 0 ? (
          <Card className="p-12 text-center bg-neutral-900 border-neutral-800">
            <p className="text-neutral-400 mb-4">No projects yet. Create your first project!</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.map((project) => (
              <Card
                key={project.id}
                className="p-6 bg-neutral-900 border-neutral-800 hover:border-neutral-700 transition-colors"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-neutral-50 mb-2">
                      {project.name}
                    </h3>
                    <div className="flex flex-wrap gap-2 mb-3">
                      <Badge className={statusColors[project.status]}>
                        {project.status}
                      </Badge>
                      <Badge className={priorityColors[project.priority]}>
                        {project.priority}
                      </Badge>
                      <Badge className="bg-purple-500/10 text-purple-500">
                        {project.type}
                      </Badge>
                    </div>
                  </div>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => deleteMutation.mutate(project.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
                {project.live_url && (
                  <a
                    href={project.live_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-blue-400 hover:text-blue-300 flex items-center gap-1"
                  >
                    <ExternalLink className="w-3 h-3" />
                    View Live
                  </a>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
