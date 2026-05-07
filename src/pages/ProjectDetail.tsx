import React, { useState, useEffect, useMemo } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useAppStore } from '@/store'
import { calculateSAW, calculateWP, calculateSMART } from '@/lib/calculations'
import { cn } from '@/lib/utils'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Slider } from '@/components/ui/slider'
import { Badge } from '@/components/ui/badge'
import {
  Plus,
  Edit,
  Trash2,
  GripVertical,
  ArrowUp,
  ArrowDown,
  BarChart3,
  Download,
  Activity,
  ArrowLeft,
  RefreshCw,
} from 'lucide-react'
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragOverlay } from '@dnd-kit/core'
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import Chart from 'react-apexcharts'
import { jsPDF } from 'jspdf'
import { toast } from 'sonner'

interface SortableCriterionProps {
  id: string
  children: (props: { listeners: any; attributes: any }) => React.ReactNode
}

const SortableCriterion = ({ id, children }: SortableCriterionProps) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id })
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 999 : 'auto',
  }

  return (
    <tr ref={setNodeRef} style={style}>
      {children({ listeners, attributes })}
    </tr>
  )
}

export const ProjectDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const {
    projects,
    loadProjects,
    updateProject,
    addCriterion,
    updateCriterion,
    deleteCriterion,
    reorderCriteria,
    addAlternative,
    updateAlternative,
    deleteAlternative,
    updateScore,
    currentProjectId,
    setCurrentProjectId,
  } = useAppStore()

  const project = projects.find((p) => p.id === id)

  useEffect(() => {
    loadProjects()
    if (id && !currentProjectId) {
      setCurrentProjectId(id)
    }
  }, [id])

  const [activeTab, setActiveTab] = useState('overview')
  const [isCriterionDialogOpen, setIsCriterionDialogOpen] = useState(false)
  const [isAlternativeDialogOpen, setIsAlternativeDialogOpen] = useState(false)
  const [editingCriterionId, setEditingCriterionId] = useState<string | null>(null)
  const [editingAlternativeId, setEditingAlternativeId] = useState<string | null>(null)
  const [criterionName, setCriterionName] = useState('')
  const [criterionWeight, setCriterionWeight] = useState(0)
  const [criterionType, setCriterionType] = useState<'benefit' | 'cost'>('benefit')
  const [alternativeName, setAlternativeName] = useState('')
  const [activeMethod, setActiveMethod] = useState<'SAW' | 'WP' | 'SMART'>('SAW')
  const [simulationWeights, setSimulationWeights] = useState<Record<string, number>>({})

  useEffect(() => {
    if (project) {
      const weights: Record<string, number> = {}
      project.criteria.forEach((c) => {
        weights[c.id] = c.weight
      })
      setSimulationWeights(weights)
    }
  }, [project?.id])

  const calculations = useMemo(() => {
    if (!project || project.criteria.length === 0 || project.alternatives.length === 0) {
      return null
    }

    const simCriteria = project.criteria.map((c) => ({
      ...c,
      weight: simulationWeights[c.id] || c.weight,
    }))

    return {
      SAW: calculateSAW(simCriteria, project.alternatives),
      WP: calculateWP(simCriteria, project.alternatives),
      SMART: calculateSMART(simCriteria, project.alternatives),
    }
  }, [project, simulationWeights])

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const handleDragEnd = (event: any) => {
    const { active, over } = event
    if (active.id !== over.id && project) {
      const oldIndex = project.criteria.findIndex((c) => c.id === active.id)
      const newIndex = project.criteria.findIndex((c) => c.id === over.id)
      const newOrder = arrayMove(project.criteria.map((c) => c.id), oldIndex, newIndex)
      reorderCriteria(project.id, newOrder)
    }
  }

  const handleAddCriterion = () => {
    if (!project || !criterionName.trim() || criterionWeight <= 0) return
    addCriterion(project.id, {
      name: criterionName.trim(),
      weight: criterionWeight,
      type: criterionType,
    })
    resetCriterionForm()
    setIsCriterionDialogOpen(false)
    toast.success('Criterion added successfully!')
  }

  const handleEditCriterion = () => {
    if (!project || !editingCriterionId || !criterionName.trim() || criterionWeight <= 0) return
    updateCriterion(project.id, editingCriterionId, {
      name: criterionName.trim(),
      weight: criterionWeight,
      type: criterionType,
    })
    resetCriterionForm()
    setIsCriterionDialogOpen(false)
    toast.success('Criterion updated successfully!')
  }

  const handleDeleteCriterion = (criterionId: string) => {
    if (!project) return
    deleteCriterion(project.id, criterionId)
    toast.success('Criterion deleted successfully!')
  }

  const resetCriterionForm = () => {
    setCriterionName('')
    setCriterionWeight(0)
    setCriterionType('benefit')
    setEditingCriterionId(null)
  }

  const handleAddAlternative = () => {
    if (!project || !alternativeName.trim()) return
    addAlternative(project.id, { name: alternativeName.trim() })
    setAlternativeName('')
    setIsAlternativeDialogOpen(false)
    toast.success('Alternative added successfully!')
  }

  const handleEditAlternative = () => {
    if (!project || !editingAlternativeId || !alternativeName.trim()) return
    updateAlternative(project.id, editingAlternativeId, { name: alternativeName.trim() })
    setAlternativeName('')
    setEditingAlternativeId(null)
    setIsAlternativeDialogOpen(false)
    toast.success('Alternative updated successfully!')
  }

  const handleDeleteAlternative = (alternativeId: string) => {
    if (!project) return
    deleteAlternative(project.id, alternativeId)
    toast.success('Alternative deleted successfully!')
  }

  const handleExportPDF = () => {
    if (!project || !calculations) return
    const doc = new jsPDF()
    
    doc.setFontSize(20)
    doc.text('Optivio - Decision Support System Report', 20, 20)
    
    doc.setFontSize(14)
    doc.text(`Project: ${project.name}`, 20, 40)
    doc.text(`Date: ${new Date().toLocaleDateString('id-ID')}`, 20, 50)
    
    let y = 70
    ;(['SAW', 'WP', 'SMART'] as const).forEach((method) => {
      doc.setFontSize(12)
      doc.text(`${method} Ranking:`, 20, y)
      y += 10
      
      const result = calculations[method]
      result.rankings.forEach((r, i) => {
        const alt = project.alternatives.find((a) => a.id === r.alternativeId)
        doc.setFontSize(10)
        doc.text(`${i + 1}. ${alt?.name} - Score: ${r.score.toFixed(4)}`, 25, y)
        y += 8
      })
      y += 10
    })
    
    doc.save(`${project.name.replace(/\s+/g, '_')}_report.pdf`)
    toast.success('PDF exported successfully!')
  }

  const handleExportJSON = () => {
    if (!project) return
    const data = JSON.stringify(project, null, 2)
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${project.name.replace(/\s+/g, '_')}.json`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Project exported successfully!')
  }

  const totalWeight = useMemo(() => {
    if (!project) return 0
    return Object.values(simulationWeights).reduce((sum, w) => sum + w, 0)
  }, [project, simulationWeights])

  const comparisonData = useMemo(() => {
    if (!project || !calculations) return []
    return project.alternatives.map((alt) => {
      const sawRank = calculations.SAW.rankings.find((r) => r.alternativeId === alt.id)?.rank || 0
      const wpRank = calculations.WP.rankings.find((r) => r.alternativeId === alt.id)?.rank || 0
      const smartRank = calculations.SMART.rankings.find((r) => r.alternativeId === alt.id)?.rank || 0
      return {
        id: alt.id,
        name: alt.name,
        sawRank,
        wpRank,
        smartRank,
        avgRank: (sawRank + wpRank + smartRank) / 3,
      }
    }).sort((a, b) => a.avgRank - b.avgRank)
  }, [project, calculations])

  const chartData = useMemo(() => {
    if (!project || !calculations) return null
    const rankings = calculations[activeMethod].rankings
    return {
      series: [{
        name: 'Score',
        data: rankings.map((r) => parseFloat(r.score.toFixed(4))),
      }],
      options: {
        chart: {
          type: 'bar',
          height: 350,
          toolbar: { show: false },
          background: 'transparent',
          foreColor: '#94a3b8',
        },
        plotOptions: {
          bar: {
            borderRadius: 4,
            horizontal: false,
            columnWidth: '55%',
          },
        },
        dataLabels: {
          enabled: true,
        },
        xaxis: {
          categories: rankings.map((r) => {
            const alt = project.alternatives.find((a) => a.id === r.alternativeId)
            return alt?.name || ''
          }),
        },
        fill: {
          opacity: 1,
          colors: ['#3b82f6'],
        },
        tooltip: {
          theme: 'dark',
        },
      },
    }
  }, [project, calculations, activeMethod])

  const radarChartData = useMemo(() => {
    if (!project || !calculations) return null
    const maxValues: Record<string, number> = {}
    const minValues: Record<string, number> = {}
    project.criteria.forEach((c) => {
      const values = project.alternatives.map((a) => a.scores[c.id] || 0)
      maxValues[c.id] = Math.max(...values)
      minValues[c.id] = Math.min(...values)
    })

    return {
      series: project.alternatives.map((alt) => ({
        name: alt.name,
        data: project.criteria.map((c) => {
          const val = alt.scores[c.id] || 0
          const max = maxValues[c.id]
          const min = minValues[c.id]
          if (max === min) return 50
          return ((val - min) / (max - min)) * 100
        }),
      })),
      options: {
        chart: {
          type: 'radar',
          background: 'transparent',
          foreColor: '#94a3b8',
        },
        xaxis: {
          categories: project.criteria.map((c) => c.name),
        },
        yaxis: {
          show: false,
        },
        markers: {
          size: 4,
        },
        tooltip: {
          theme: 'dark',
        },
      },
    }
  }, [project])

  const pieChartData = useMemo(() => {
    if (!project) return null
    return {
      series: project.criteria.map((c) => simulationWeights[c.id] || c.weight),
      options: {
        chart: {
          type: 'donut',
          background: 'transparent',
          foreColor: '#94a3b8',
        },
        labels: project.criteria.map((c) => c.name),
        legend: {
          position: 'bottom' as const,
        },
        dataLabels: {
          enabled: true,
        },
        tooltip: {
          theme: 'dark',
        },
      },
    }
  }, [project, simulationWeights])

  if (!project) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Project not found</h2>
          <Link to="/projects">
            <Button>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Projects
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link to="/projects">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold">{project.name}</h1>
            {project.description && (
              <p className="text-muted-foreground mt-1">{project.description}</p>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={handleExportJSON}>
            <Download className="mr-2 h-4 w-4" />
            Export JSON
          </Button>
          {calculations && (
            <Button variant="secondary" onClick={handleExportPDF}>
              <Download className="mr-2 h-4 w-4" />
              Export PDF
            </Button>
          )}
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="criteria">Criteria</TabsTrigger>
          <TabsTrigger value="alternatives">Alternatives</TabsTrigger>
          <TabsTrigger value="matrix">Matrix</TabsTrigger>
          <TabsTrigger value="results">Results</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Alternatives</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{project.alternatives.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Criteria</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{project.criteria.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Total Weight</CardTitle>
              </CardHeader>
              <CardContent>
                <div className={cn(
                  "text-2xl font-bold",
                  totalWeight !== 100 ? "text-red-500" : "text-green-500"
                )}>
                  {totalWeight.toFixed(0)}
                </div>
                {totalWeight !== 100 && (
                  <p className="text-xs text-red-500 mt-1">Should be 100</p>
                )}
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Status</CardTitle>
              </CardHeader>
              <CardContent>
                <Badge variant={calculations ? "default" : "secondary"}>
                  {calculations ? "Ready" : "Needs Data"}
                </Badge>
              </CardContent>
            </Card>
          </div>

          {project.criteria.length > 0 && project.alternatives.length > 0 && (
            <>
              {pieChartData && (
                <Card>
                  <CardHeader>
                    <CardTitle>Criteria Weights</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Chart
                      options={pieChartData.options}
                      series={pieChartData.series}
                      type="donut"
                      height={300}
                    />
                  </CardContent>
                </Card>
              )}
              {radarChartData && (
                <Card>
                  <CardHeader>
                    <CardTitle>Alternatives Comparison</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Chart
                      options={radarChartData.options}
                      series={radarChartData.series}
                      type="radar"
                      height={400}
                    />
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </TabsContent>

        <TabsContent value="criteria" className="space-y-6 mt-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Criteria Management</h2>
            <Button
              onClick={() => {
                resetCriterionForm()
                setIsCriterionDialogOpen(true)
              }}
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Criterion
            </Button>
          </div>

          {project.criteria.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <BarChart3 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No criteria yet</h3>
                <p className="text-muted-foreground mb-4">
                  Add criteria to start evaluating your alternatives.
                </p>
                <Button
                  onClick={() => {
                    resetCriterionForm()
                    setIsCriterionDialogOpen(true)
                  }}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add First Criterion
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-0">
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleDragEnd}
                >
                  <SortableContext
                    items={project.criteria.map((c) => c.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-10"></TableHead>
                          <TableHead>Name</TableHead>
                          <TableHead>Weight</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead className="w-32">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {project.criteria
                          .sort((a, b) => a.order - b.order)
                          .map((criterion) => (
                            <SortableCriterion key={criterion.id} id={criterion.id}>
                              {({ listeners, attributes }) => (
                                <TableRow>
                                  <TableCell>
                                    <div {...listeners} {...attributes} className="cursor-grab">
                                      <GripVertical className="h-4 w-4 text-gray-400" />
                                    </div>
                                  </TableCell>
                                  <TableCell className="font-medium">{criterion.name}</TableCell>
                                  <TableCell>{criterion.weight}</TableCell>
                                  <TableCell>
                                    <Badge variant={criterion.type === 'benefit' ? 'default' : 'secondary'}>
                                      {criterion.type}
                                    </Badge>
                                  </TableCell>
                                  <TableCell>
                                    <div className="flex gap-2">
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => {
                                          setEditingCriterionId(criterion.id)
                                          setCriterionName(criterion.name)
                                          setCriterionWeight(criterion.weight)
                                          setCriterionType(criterion.type)
                                          setIsCriterionDialogOpen(true)
                                        }}
                                      >
                                        <Edit className="h-4 w-4" />
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => handleDeleteCriterion(criterion.id)}
                                      >
                                        <Trash2 className="h-4 w-4 text-red-500" />
                                      </Button>
                                    </div>
                                  </TableCell>
                                </TableRow>
                              )}
                            </SortableCriterion>
                          ))}
                      </TableBody>
                    </Table>
                  </SortableContext>
                </DndContext>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="alternatives" className="space-y-6 mt-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Alternatives Management</h2>
            <Button
              onClick={() => {
                setAlternativeName('')
                setEditingAlternativeId(null)
                setIsAlternativeDialogOpen(true)
              }}
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Alternative
            </Button>
          </div>

          {project.alternatives.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <Activity className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No alternatives yet</h3>
                <p className="text-muted-foreground mb-4">
                  Add alternatives to evaluate.
                </p>
                <Button
                  onClick={() => {
                    setAlternativeName('')
                    setEditingAlternativeId(null)
                    setIsAlternativeDialogOpen(true)
                  }}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add First Alternative
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead className="w-32">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {project.alternatives.map((alternative) => (
                      <TableRow key={alternative.id}>
                        <TableCell className="font-medium">{alternative.name}</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                setEditingAlternativeId(alternative.id)
                                setAlternativeName(alternative.name)
                                setIsAlternativeDialogOpen(true)
                              }}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDeleteAlternative(alternative.id)}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="matrix" className="space-y-6 mt-6">
          <h2 className="text-xl font-semibold">Evaluation Matrix</h2>

          {project.criteria.length === 0 || project.alternatives.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <RefreshCw className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">Add criteria and alternatives first</h3>
                <p className="text-muted-foreground">
                  You need to add both criteria and alternatives to use the matrix.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="overflow-x-auto">
              <Card>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="sticky left-0 bg-background z-10">Alternative</TableHead>
                        {project.criteria.map((criterion) => (
                          <TableHead key={criterion.id}>
                            {criterion.name}
                            <div className="text-xs text-muted-foreground">
                              ({criterion.type})
                            </div>
                          </TableHead>
                        ))}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {project.alternatives.map((alternative) => (
                        <TableRow key={alternative.id}>
                          <TableCell className="font-medium sticky left-0 bg-background z-10">
                            {alternative.name}
                          </TableCell>
                          {project.criteria.map((criterion) => (
                            <TableCell key={criterion.id}>
                              <Input
                                type="number"
                                value={alternative.scores[criterion.id] || 0}
                                onChange={(e) =>
                                  updateScore(
                                    project.id,
                                    alternative.id,
                                    criterion.id,
                                    parseFloat(e.target.value) || 0
                                  )
                                }
                                className="w-32"
                              />
                            </TableCell>
                          ))}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        <TabsContent value="results" className="space-y-6 mt-6">
          {!calculations ? (
            <Card className="text-center py-12">
              <CardContent>
                <BarChart3 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No results yet</h3>
                <p className="text-muted-foreground">
                  Add criteria, alternatives, and fill in the matrix to see results.
                </p>
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2 items-center">
                  <span className="text-sm font-medium">Method:</span>
                  <Button
                    variant={activeMethod === 'SAW' ? 'default' : 'secondary'}
                    size="sm"
                    onClick={() => setActiveMethod('SAW')}
                  >
                    SAW
                  </Button>
                  <Button
                    variant={activeMethod === 'WP' ? 'default' : 'secondary'}
                    size="sm"
                    onClick={() => setActiveMethod('WP')}
                  >
                    WP
                  </Button>
                  <Button
                    variant={activeMethod === 'SMART' ? 'default' : 'secondary'}
                    size="sm"
                    onClick={() => setActiveMethod('SMART')}
                  >
                    SMART
                  </Button>
                </div>

                {chartData && (
                  <Card>
                    <CardHeader>
                      <CardTitle>{activeMethod} - Ranking Chart</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Chart
                        options={chartData.options}
                        series={chartData.series}
                        type="bar"
                        height={350}
                      />
                    </CardContent>
                  </Card>
                )}

                <Card>
                  <CardHeader>
                    <CardTitle>{activeMethod} - Final Ranking</CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-16">Rank</TableHead>
                          <TableHead>Alternative</TableHead>
                          <TableHead>Score</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {calculations[activeMethod].rankings.map((r) => {
                          const alt = project.alternatives.find((a) => a.id === r.alternativeId)
                          return (
                            <TableRow key={r.alternativeId}>
                              <TableCell className="font-bold">
                                {r.rank === 1 ? (
                                  <span className="text-yellow-500">🏆 {r.rank}</span>
                                ) : r.rank === 2 ? (
                                  <span className="text-gray-400">🥈 {r.rank}</span>
                                ) : r.rank === 3 ? (
                                  <span className="text-orange-600">🥉 {r.rank}</span>
                                ) : (
                                  r.rank
                                )}
                              </TableCell>
                              <TableCell className="font-medium">{alt?.name}</TableCell>
                              <TableCell>{r.score.toFixed(6)}</TableCell>
                            </TableRow>
                          )
                        })}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Calculation Steps</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {calculations[activeMethod].steps.map((step, i) => (
                      <div key={i} className="space-y-2">
                        <h4 className="font-semibold text-lg">{step.title}</h4>
                        {step.description && (
                          <p className="text-muted-foreground">{step.description}</p>
                        )}
                        <div className="overflow-x-auto">
                          <Table>
                            <TableHeader>
                              <TableRow>
                                {Object.keys(Array.isArray(step.data) && step.data[0] ? step.data[0] : {}).map((key) => (
                                  <TableHead key={key}>{key}</TableHead>
                                ))}
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {Array.isArray(step.data) && step.data.map((row, j) => (
                                <TableRow key={j}>
                                  {Object.values(row).map((value, k) => (
                                    <TableCell key={k}>
                                      {typeof value === 'number' ? value.toFixed(6) : String(value)}
                                    </TableCell>
                                  ))}
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Multi-Method Comparison</CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Alternative</TableHead>
                          <TableHead>SAW Rank</TableHead>
                          <TableHead>WP Rank</TableHead>
                          <TableHead>SMART Rank</TableHead>
                          <TableHead>Avg Rank</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {comparisonData.map((row) => (
                          <TableRow key={row.id}>
                            <TableCell className="font-medium">{row.name}</TableCell>
                            <TableCell>{row.sawRank}</TableCell>
                            <TableCell>{row.wpRank}</TableCell>
                            <TableCell>{row.smartRank}</TableCell>
                            <TableCell>{row.avgRank.toFixed(2)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Weight Simulation</CardTitle>
                    <CardDescription>
                      Adjust weights in real-time to see how rankings change
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className={cn(
                      "p-4 rounded-lg border",
                      totalWeight !== 100 ? "border-red-500 bg-red-500/10" : "border-green-500 bg-green-500/10"
                    )}>
                      <div className="flex items-center justify-between">
                        <span className="font-medium">Total Weight</span>
                        <span className={cn(
                          "font-bold",
                          totalWeight !== 100 ? "text-red-500" : "text-green-500"
                        )}>
                          {totalWeight.toFixed(0)}
                        </span>
                      </div>
                    </div>

                    {project.criteria.map((criterion) => (
                      <div key={criterion.id} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <div>
                            <span className="font-medium">{criterion.name}</span>
                            <Badge variant="secondary" className="ml-2">
                              {criterion.type}
                            </Badge>
                          </div>
                          <span className="font-mono text-lg">
                            {simulationWeights[criterion.id] || criterion.weight}
                          </span>
                        </div>
                        <Slider
                          value={[simulationWeights[criterion.id] || criterion.weight]}
                          onValueChange={(value) =>
                            setSimulationWeights({
                              ...simulationWeights,
                              [criterion.id]: value[0],
                            })
                          }
                          min={0}
                          max={100}
                          step={1}
                        />
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            </>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={isCriterionDialogOpen} onOpenChange={setIsCriterionDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingCriterionId ? 'Edit Criterion' : 'Add Criterion'}
            </DialogTitle>
            <DialogDescription>
              {editingCriterionId
                ? 'Update the criterion details'
                : 'Add a new evaluation criterion'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="criterion-name">Name</Label>
              <Input
                id="criterion-name"
                placeholder="e.g., Harga, Kualitas, etc."
                value={criterionName}
                onChange={(e) => setCriterionName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (editingCriterionId ? handleEditCriterion : handleAddCriterion)()}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="criterion-weight">Weight</Label>
              <Input
                id="criterion-weight"
                type="number"
                min={0}
                max={100}
                placeholder="0-100"
                value={criterionWeight}
                onChange={(e) => setCriterionWeight(parseFloat(e.target.value) || 0)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="criterion-type">Type</Label>
              <Select
                id="criterion-type"
                value={criterionType}
                onChange={(e) => setCriterionType(e.target.value as 'benefit' | 'cost')}
              >
                <option value="benefit">Benefit (Higher is better)</option>
                <option value="cost">Cost (Lower is better)</option>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setIsCriterionDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={editingCriterionId ? handleEditCriterion : handleAddCriterion}
              disabled={!criterionName.trim() || criterionWeight <= 0}
            >
              {editingCriterionId ? 'Update' : 'Add'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isAlternativeDialogOpen} onOpenChange={setIsAlternativeDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingAlternativeId ? 'Edit Alternative' : 'Add Alternative'}
            </DialogTitle>
            <DialogDescription>
              {editingAlternativeId
                ? 'Update the alternative name'
                : 'Add a new alternative to evaluate'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="alternative-name">Name</Label>
              <Input
                id="alternative-name"
                placeholder="e.g., Laptop A, Candidate B, etc."
                value={alternativeName}
                onChange={(e) => setAlternativeName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (editingAlternativeId ? handleEditAlternative : handleAddAlternative)()}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setIsAlternativeDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={editingAlternativeId ? handleEditAlternative : handleAddAlternative}
              disabled={!alternativeName.trim()}
            >
              {editingAlternativeId ? 'Update' : 'Add'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}