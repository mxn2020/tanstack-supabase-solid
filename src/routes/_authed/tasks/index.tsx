import { createFileRoute } from '@tanstack/react-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getTasks, createTask, deleteTask, toggleTask } from '../../../lib/api/tasks'
import { Button, Card, Input, Select, Badge } from '@tanstack-app/ui/react'
import { Plus, Trash2, CheckCircle2, Circle } from 'lucide-react'
import { useState } from 'react'
import toast from 'react-hot-toast'

export const Route = createFileRoute('/_authed/tasks/')({
  component: TasksPage,
})

function TasksPage() {
  const [newTaskTitle, setNewTaskTitle] = useState('')
  const [newTaskPriority, setNewTaskPriority] = useState<'low' | 'medium' | 'high' | 'urgent'>('medium')

  const queryClient = useQueryClient()

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ['tasks'],
    queryFn: getTasks,
  })

  const createMutation = useMutation({
    mutationFn: createTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
      setNewTaskTitle('')
      toast.success('Task created!')
    },
    onError: () => {
      toast.error('Failed to create task')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: deleteTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
      toast.success('Task deleted!')
    },
    onError: () => {
      toast.error('Failed to delete task')
    },
  })

  const toggleMutation = useMutation({
    mutationFn: toggleTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
    },
  })

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTaskTitle.trim()) return

    createMutation.mutate({
      title: newTaskTitle,
      priority: newTaskPriority,
      completed: false,
      status: 'todo',
      tags: [],
    })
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
    <div className="min-h-screen bg-neutral-950 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-neutral-50 mb-2">Tasks</h1>
          <p className="text-neutral-400">Manage your tasks and todos</p>
        </div>

        {/* Create Task Form */}
        <Card className="p-6 mb-6 bg-neutral-900 border-neutral-800">
          <form onSubmit={handleCreateTask} className="flex gap-4">
            <Input
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="Add a new task..."
              className="flex-1 bg-neutral-950 border-neutral-800 text-neutral-50"
            />
            <Select
              value={newTaskPriority}
              onValueChange={(value: any) => setNewTaskPriority(value)}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </Select>
            <Button type="submit" disabled={createMutation.isPending}>
              <Plus className="w-4 h-4 mr-2" />
              Add Task
            </Button>
          </form>
        </Card>

        {/* Tasks List */}
        {isLoading ? (
          <div className="text-center text-neutral-400 py-8">Loading tasks...</div>
        ) : tasks.length === 0 ? (
          <Card className="p-12 text-center bg-neutral-900 border-neutral-800">
            <p className="text-neutral-400 mb-4">No tasks yet. Create your first task above!</p>
          </Card>
        ) : (
          <div className="space-y-3">
            {tasks.map((task) => (
              <Card
                key={task.id}
                className="p-4 bg-neutral-900 border-neutral-800 hover:border-neutral-700 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => toggleMutation.mutate(task.id)}
                    className="flex-shrink-0"
                  >
                    {task.completed ? (
                      <CheckCircle2 className="w-6 h-6 text-green-500" />
                    ) : (
                      <Circle className="w-6 h-6 text-neutral-600 hover:text-neutral-400" />
                    )}
                  </button>

                  <div className="flex-1 min-w-0">
                    <h3
                      className={`text-lg font-medium ${
                        task.completed
                          ? 'text-neutral-500 line-through'
                          : 'text-neutral-50'
                      }`}
                    >
                      {task.title}
                    </h3>
                    {task.description && (
                      <p className="text-sm text-neutral-400 mt-1">
                        {task.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <Badge className={priorityColors[task.priority]}>
                      {task.priority}
                    </Badge>
                    <Badge className={statusColors[task.status]}>
                      {task.status.replace('_', ' ')}
                    </Badge>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => deleteMutation.mutate(task.id)}
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2 className="w-4 h-4" />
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
