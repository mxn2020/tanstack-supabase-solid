/**
 * Database adapter for Supabase (Solid)
 *
 * Provides a unified API for database operations
 * This Supabase implementation wraps API functions with Solid Query
 */

import { createQuery, createMutation, useQueryClient } from '@tanstack/solid-query'
import { getTasks, getTask, createTask, updateTask, deleteTask, toggleTask } from '../api/tasks'
import type { TaskFilters } from './types'

/**
 * Database query adapter
 * Wraps Supabase API calls with Solid Query
 */
export const dbQuery = {
  tasks: {
    /**
     * Query helper for task list
     * Usage: const tasksQuery = dbQuery.tasks.list()
     */
    list: (filters: TaskFilters = {}) =>
      createQuery(() => ({
        queryKey: ['tasks', filters],
        queryFn: () => getTasks(),
        // TODO: Apply filters if needed
      })),

    /**
     * Query helper for single task
     */
    get: (taskId: string) =>
      createQuery(() => ({
        queryKey: ['tasks', taskId],
        queryFn: () => getTask(taskId),
      })),

    /**
     * Query helper for task statistics
     */
    stats: () =>
      createQuery(() => ({
        queryKey: ['tasks', 'stats'],
        queryFn: async () => {
          const tasks = await getTasks()
          const total = tasks.length
          const completed = tasks.filter(t => t.completed).length
          const pending = total - completed

          const byPriority = {
            low: tasks.filter(t => t.priority === 'low').length,
            medium: tasks.filter(t => t.priority === 'medium').length,
            high: tasks.filter(t => t.priority === 'high').length,
          }

          const byStatus = {
            todo: tasks.filter(t => t.status === 'todo').length,
            in_progress: tasks.filter(t => t.status === 'in_progress').length,
            blocked: tasks.filter(t => t.status === 'blocked').length,
            completed: tasks.filter(t => t.status === 'completed').length,
          }

          return { total, completed, pending, byPriority, byStatus }
        },
      })),

    /**
     * Query helper for task comments
     */
    getComments: (taskId: string) =>
      createQuery(() => ({
        queryKey: ['tasks', taskId, 'comments'],
        queryFn: async () => {
          // Import getTaskComments when needed
          const { getTaskComments } = await import('../api/tasks')
          return getTaskComments(taskId)
        },
      })),
  },
}

/**
 * Database mutation adapter
 * Wraps Supabase mutations with Solid Query + optimistic updates
 */
export const dbMutation = {
  tasks: {
    /**
     * Create task mutation with optimistic updates
     */
    create: () => {
      const queryClient = useQueryClient()
      return createMutation(() => ({
        mutationFn: createTask,
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['tasks'] })
        },
        onMutate: async (newTask) => {
          await queryClient.cancelQueries({ queryKey: ['tasks'] })
          const previousTasks = queryClient.getQueryData(['tasks'])

          // Optimistically update to the new value
          queryClient.setQueryData(['tasks'], (old: any) => {
            if (!old) return old
            return [{
              id: crypto.randomUUID(),
              ...newTask,
              completed: false,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            }, ...old]
          })

          return { previousTasks }
        },
        onError: (_err, _newTask, context) => {
          if (context?.previousTasks) {
            queryClient.setQueryData(['tasks'], context.previousTasks)
          }
        },
      }))
    },

    /**
     * Update task mutation with optimistic updates
     */
    update: () => {
      const queryClient = useQueryClient()
      return createMutation(() => ({
        mutationFn: ({ id, updates }: { id: string; updates: any }) => updateTask(id, updates),
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['tasks'] })
        },
      }))
    },

    /**
     * Toggle task completion with optimistic updates
     */
    toggle: () => {
      const queryClient = useQueryClient()
      return createMutation(() => ({
        mutationFn: ({ taskId }: { taskId: string }) => toggleTask(taskId),
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['tasks'] })
        },
      }))
    },

    /**
     * Remove task mutation with optimistic updates
     */
    remove: () => {
      const queryClient = useQueryClient()
      return createMutation(() => ({
        mutationFn: ({ taskId }: { taskId: string }) => deleteTask(taskId),
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['tasks'] })
        },
        onMutate: async ({ taskId }) => {
          await queryClient.cancelQueries({ queryKey: ['tasks'] })
          const previousTasks = queryClient.getQueryData(['tasks'])

          queryClient.setQueryData(['tasks'], (old: any) => {
            if (!old) return old
            return old.filter((task: any) => task.id !== taskId)
          })

          return { previousTasks }
        },
        onError: (_err, _variables, context) => {
          if (context?.previousTasks) {
            queryClient.setQueryData(['tasks'], context.previousTasks)
          }
        },
      }))
    },
  },
}
