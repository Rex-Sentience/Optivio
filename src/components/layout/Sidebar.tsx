import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAppStore } from '@/store'
import {
  Home,
  FolderOpen,
  BarChart3,
  Menu,
  X,
  Plus,
  Trash2,
  Copy,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export const Sidebar: React.FC = () => {
  const location = useLocation()
  const { projects, isSidebarOpen, toggleSidebar, currentProjectId, setCurrentProjectId } = useAppStore()

  const navItems = [
    { path: '/', icon: Home, label: 'Dashboard' },
    { path: '/projects', icon: FolderOpen, label: 'Projects' },
  ]

  return (
    <>
      <button
        onClick={toggleSidebar}
        className="fixed top-4 left-4 z-50 lg:hidden p-2 rounded-lg bg-background border"
      >
        {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-64 bg-gray-900 border-r border-gray-700 transition-transform duration-300 lg:translate-x-0 lg:static",
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex flex-col h-full">
          <div className="p-6 border-b">
            <h1 className="text-xl font-bold bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">
              Optivio
            </h1>
            <p className="text-xs text-muted-foreground mt-1">Decision Support System</p>
          </div>

          <nav className="flex-1 p-4 space-y-2">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setCurrentProjectId(null)}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors",
                  location.pathname === item.path
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-muted"
                )}
              >
                <item.icon size={20} />
                <span className="font-medium">{item.label}</span>
              </Link>
            ))}

            <div className="mt-6">
              <div className="flex items-center justify-between px-4 py-2">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Recent Projects
                </span>
              </div>
              <div className="space-y-1">
                {projects.slice(0, 5).map((project) => (
                  <button
                    key={project.id}
                    onClick={() => {
                      setCurrentProjectId(project.id)
                    }}
                    className={cn(
                      "w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-colors text-left",
                      currentProjectId === project.id
                        ? "bg-primary/10 text-primary"
                        : "hover:bg-muted"
                    )}
                  >
                    <FolderOpen size={16} className="text-muted-foreground" />
                    <span className="text-sm truncate">{project.name}</span>
                  </button>
                ))}
                {projects.length === 0 && (
                  <div className="px-4 py-2 text-sm text-muted-foreground">
                    No projects yet
                  </div>
                )}
              </div>
            </div>
          </nav>

          <div className="p-4 border-t">
            <div className="text-xs text-muted-foreground">
              <p>SAW • WP • SMART</p>
            </div>
          </div>
        </div>
      </aside>

      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={toggleSidebar}
        />
      )}
    </>
  )
}