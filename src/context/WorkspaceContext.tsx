import { createContext, useContext, type JSX } from 'solid-js'
import {
  CheckSquare,
  Sparkles,
  FolderKanban,
  Megaphone,
  LayoutDashboard,
  type LucideProps,
} from 'lucide-solid'

type LucideIcon = (props: LucideProps) => JSX.Element

export type WorkspaceId =
  | 'dashboard'
  | 'tasks'
  | 'prompts'
  | 'projects'
  | 'content'

export interface Workspace {
  id: WorkspaceId
  name: string
  description: string
  icon: LucideIcon
  color: string
  path: string
}

export const workspaces: Workspace[] = [
  {
    id: 'dashboard',
    name: 'Dashboard',
    description: 'Overview of all your workspaces',
    icon: LayoutDashboard,
    color: 'text-neutral-500',
    path: '/',
  },
  {
    id: 'tasks',
    name: 'Tasks',
    description: 'Manage your tasks and todos',
    icon: CheckSquare,
    color: 'text-blue-500',
    path: '/tasks',
  },
  {
    id: 'prompts',
    name: 'Prompts',
    description: 'Your AI prompt library',
    icon: Sparkles,
    color: 'text-purple-500',
    path: '/prompts',
  },
  {
    id: 'projects',
    name: 'Projects',
    description: 'Track your development projects',
    icon: FolderKanban,
    color: 'text-green-500',
    path: '/projects',
  },
  {
    id: 'content',
    name: 'Content',
    description: 'Plan your social media content',
    icon: Megaphone,
    color: 'text-orange-500',
    path: '/content',
  },
]

interface WorkspaceContextType {
  workspaces: Workspace[]
  getWorkspace: (id: WorkspaceId) => Workspace | undefined
}

const WorkspaceContext = createContext<WorkspaceContextType | undefined>(
  undefined
)

export function WorkspaceProvider(props: { children: JSX.Element }) {
  const getWorkspace = (id: WorkspaceId) => {
    return workspaces.find((w) => w.id === id)
  }

  return (
    <WorkspaceContext.Provider value={{ workspaces, getWorkspace }}>
      {props.children}
    </WorkspaceContext.Provider>
  )
}

export const useWorkspace = () => {
  const context = useContext(WorkspaceContext)
  if (context === undefined) {
    throw new Error('useWorkspace must be used within a WorkspaceProvider')
  }
  return context
}
