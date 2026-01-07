import { createFileRoute, Link } from '@tanstack/react-router'
import { useWorkspace } from '../../context/WorkspaceContext'
import { Card } from '@tanstack-app/ui/react'

export const Route = createFileRoute('/_authed/')({
  component: DashboardPage,
})

function DashboardPage() {
  const { workspaces } = useWorkspace()

  // Filter out dashboard itself
  const apps = workspaces.filter((w) => w.id !== 'dashboard')

  return (
    <div className="min-h-screen bg-neutral-950">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-neutral-50 mb-2">
            Dashboard
          </h1>
          <p className="text-neutral-400">
            Welcome to your workspace. Choose an app to get started.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {apps.map((workspace) => {
            const Icon = workspace.icon
            return (
              <Link
                key={workspace.id}
                to={workspace.path}
                className="group"
              >
                <Card className="p-6 bg-neutral-900 border-neutral-800 hover:border-neutral-700 transition-all hover:scale-105 cursor-pointer h-full">
                  <div className="flex flex-col items-center text-center">
                    <div
                      className={`${workspace.color} mb-4 group-hover:scale-110 transition-transform`}
                    >
                      <Icon className="w-12 h-12" />
                    </div>
                    <h3 className="text-xl font-semibold text-neutral-50 mb-2">
                      {workspace.name}
                    </h3>
                    <p className="text-sm text-neutral-400">
                      {workspace.description}
                    </p>
                  </div>
                </Card>
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}
