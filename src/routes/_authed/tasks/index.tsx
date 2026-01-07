import { createFileRoute } from '@tanstack/solid-router'
import { dbQuery, dbMutation } from '@/library/adapters'
import { Button, Card, Input, Select, Badge } from '@tanstack-app/ui/solid'
import { Plus, Trash2, CheckCircle2, Circle } from 'lucide-solid'
import { createSignal } from 'solid-js'
import toast from 'solid-toast'

export const Route = createFileRoute('/_authed/tasks/')({
  component: TasksPage,
})

function TasksPage() {
  const [newTaskTitle, setNewTaskTitle] = createSignal('')
  const [newTaskPriority, setNewTaskPriority] = createSignal<'low' | 'medium' | 'high' | 'urgent'>('medium')

  const tasksQuery = dbQuery.tasks.list()
  const tasks = () => tasksQuery.data ?? []
  const isLoading = () => tasksQuery.isLoading

  const createMutation = dbMutation.tasks.create()
  const deleteMutation = dbMutation.tasks.remove()
  const toggleMutation = dbMutation.tasks.toggle()

  const handleCreateTask = (e: Event) => {
    e.preventDefault()
    if (!newTaskTitle().trim()) return

    createMutation.mutate({
      title: newTaskTitle(),
      priority: newTaskPriority(),
      completed: false,
      status: 'todo',
      tags: [],
    })
    setNewTaskTitle('')
    toast.success('Task created!')
  }

  const priorityColors = {
    low: 'bg-gray-500/10 text-gray-500',
    medium: 'bg-blue-500/10 text-blue-500',
    high: 'bg-orange-500/10 text-orange-500',
    urgent: 'bg-red-500/10 text-red-500',
  }

  const statusColors = {
    todo: 'bg-gray-500/10 text-gray-500',
    in_progress: 'bg-blue-500/10 text-blue-500',
    blocked: 'bg-red-500/10 text-red-500',
    completed: 'bg-green-500/10 text-green-500',
  }

  return (
    <div class="min-h-screen bg-neutral-950 p-8">
      <div class="max-w-6xl mx-auto">
        <div class="mb-8">
          <h1 class="text-4xl font-bold text-neutral-50 mb-2">Tasks</h1>
          <p class="text-neutral-400">Manage your tasks and todos</p>
        </div>

        {/* Create Task Form */}
        <Card class="p-6 mb-6 bg-neutral-900 border-neutral-800">
          <form onSubmit={handleCreateTask} class="flex gap-4">
            <Input
              value={newTaskTitle()}
              onInput={(e) => setNewTaskTitle(e.currentTarget.value)}
              placeholder="Add a new task..."
              class="flex-1 bg-neutral-950 border-neutral-800 text-neutral-50"
            />
            <Select
              value={newTaskPriority()}
              onChange={(value: any) => setNewTaskPriority(value)}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </Select>
            <Button type="submit" disabled={createMutation.isPending}>
              <Plus class="w-4 h-4 mr-2" />
              Add Task
            </Button>
          </form>
        </Card>

        {/* Tasks List */}
        {isLoading() ? (
          <div class="text-center text-neutral-400 py-8">Loading tasks...</div>
        ) : tasks().length === 0 ? (
          <Card class="p-12 text-center bg-neutral-900 border-neutral-800">
            <p class="text-neutral-400 mb-4">No tasks yet. Create your first task above!</p>
          </Card>
        ) : (
          <div class="space-y-3">
            {tasks().map((task) => (
              <Card
                key={task.id}
                class="p-4 bg-neutral-900 border-neutral-800 hover:border-neutral-700 transition-colors"
              >
                <div class="flex items-center gap-4">
                  <button
                    onClick={() => toggleMutation.mutate({ taskId: task.id })}
                    class="flex-shrink-0"
                  >
                    {task.completed ? (
                      <CheckCircle2 class="w-6 h-6 text-green-500" />
                    ) : (
                      <Circle class="w-6 h-6 text-neutral-600 hover:text-neutral-400" />
                    )}
                  </button>

                  <div class="flex-1 min-w-0">
                    <h3
                      class={`text-lg font-medium ${
                        task.completed
                          ? 'text-neutral-500 line-through'
                          : 'text-neutral-50'
                      }`}
                    >
                      {task.title}
                    </h3>
                    {task.description && (
                      <p class="text-sm text-neutral-400 mt-1">
                        {task.description}
                      </p>
                    )}
                  </div>

                  <div class="flex items-center gap-2">
                    <Badge class={priorityColors[task.priority]}>
                      {task.priority}
                    </Badge>
                    <Badge class={statusColors[task.status]}>
                      {task.status.replace('_', ' ')}
                    </Badge>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => deleteMutation.mutate({ taskId: task.id })}
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2 class="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
