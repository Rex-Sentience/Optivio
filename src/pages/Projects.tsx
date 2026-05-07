import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAppStore } from '@/store'
import { storage } from '@/lib/storage'
import { generateDummyData } from '@/lib/dummyData'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Plus,
  Edit,
  Trash2,
  Copy,
  FolderOpen,
  Calendar,
  ArrowRight,
  Download,
  Upload,
  Play,
} from 'lucide-react'
import { toast } from 'sonner'

export const Projects: React.FC = () => {
  const { projects, createProject, deleteProject, duplicateProject, setCurrentProjectId } = useAppStore()
  
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState<string | null>(null)
  const [newProjectName, setNewProjectName] = useState('')
  const [newProjectDescription, setNewProjectDescription] = useState('')

  const handleCreateProject = () => {
    if (!newProjectName.trim()) return
    createProject(newProjectName.trim(), newProjectDescription.trim())
    setNewProjectName('')
    setNewProjectDescription('')
    setIsCreateDialogOpen(false)
    toast.success('Project created successfully!')
  }

  const handleDeleteProject = (id: string) => {
    deleteProject(id)
    setIsDeleteDialogOpen(null)
    toast.success('Project deleted successfully!')
  }

  const handleDuplicateProject = (id: string) => {
    duplicateProject(id)
    toast.success('Project duplicated successfully!')
  }

  const handleGenerateDummyData = () => {
    const dummy = generateDummyData()
    const currentProjects = storage.getProjects()
    storage.saveProjects([...currentProjects, dummy])
    loadProjects()
    toast.success('Dummy data generated successfully!')
  }

  const handleExportJSON = () => {
    const data = JSON.stringify(storage.getProjects(), null, 2)
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `optivio-projects-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Projects exported successfully!')
  }

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string)
        storage.saveProjects(data)
        loadProjects()
        toast.success('Projects imported successfully!')
      } catch (err) {
        toast.error('Invalid JSON file')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Projects</h1>
          <p className="text-muted-foreground mt-1">
            Manage all your decision support projects
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            type="file"
            accept=".json"
            onChange={handleImportJSON}
            className="hidden"
            id="import-json"
          />
          <Button variant="secondary" onClick={() => document.getElementById('import-json')?.click()}>
            <Upload className="mr-2 h-4 w-4" />
            Import
          </Button>
          <Button variant="secondary" onClick={handleExportJSON} disabled={projects.length === 0}>
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
          <Button variant="secondary" onClick={handleGenerateDummyData}>
            <Play className="mr-2 h-4 w-4" />
            Demo Data
          </Button>
          <Button onClick={() => setIsCreateDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            New Project
          </Button>
        </div>
      </div>

      {projects.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <FolderOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No projects yet</h3>
            <p className="text-muted-foreground mb-4">
              Get started by creating your first project or generate demo data.
            </p>
            <div className="flex justify-center gap-2">
              <Button onClick={() => setIsCreateDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Create Project
              </Button>
              <Button variant="secondary" onClick={handleGenerateDummyData}>
                <Play className="mr-2 h-4 w-4" />
                Demo Data
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((project) => (
            <Card key={project.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="truncate">{project.name}</span>
                </CardTitle>
                <CardDescription className="flex items-center gap-2">
                  <Calendar className="h-3 w-3" />
                  {new Date(project.createdAt).toLocaleDateString('id-ID')}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-muted-foreground">Alternatives:</span>
                    <span className="ml-1 font-medium">{project.alternatives.length}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Criteria:</span>
                    <span className="ml-1 font-medium">{project.criteria.length}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Link
                    to={`/project/${project.id}`}
                    className="flex-1"
                    onClick={() => setCurrentProjectId(project.id)}
                  >
                    <Button className="w-full">
                      Open
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                  <Button
                    variant="secondary"
                    size="icon"
                    onClick={() => handleDuplicateProject(project.id)}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="destructive"
                    size="icon"
                    onClick={() => setIsDeleteDialogOpen(project.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Project</DialogTitle>
            <DialogDescription>
              Create a new decision support project. You can add criteria and alternatives later.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Project Name</Label>
              <Input
                id="name"
                placeholder="e.g., Pemilihan Laptop Terbaik"
                value={newProjectName}
                onChange={(e) => setNewProjectName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCreateProject()}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description (Optional)</Label>
              <Input
                id="description"
                placeholder="Describe your project..."
                value={newProjectDescription}
                onChange={(e) => setNewProjectDescription(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setIsCreateDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateProject} disabled={!newProjectName.trim()}>
              Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!isDeleteDialogOpen} onOpenChange={() => setIsDeleteDialogOpen(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Project</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this project? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setIsDeleteDialogOpen(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => isDeleteDialogOpen && handleDeleteProject(isDeleteDialogOpen)}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}