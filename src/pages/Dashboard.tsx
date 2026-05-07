import React, { useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useAppStore } from '@/store'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  FolderOpen,
  Plus,
  BarChart3,
  CheckSquare,
  TrendingUp,
  Zap,
} from 'lucide-react'
import Chart from 'react-apexcharts'

export const Dashboard: React.FC = () => {
  const { projects, loadProjects } = useAppStore()

  useEffect(() => {
    loadProjects()
  }, [])

  const stats = useMemo(() => {
    const totalAlternatives = projects.reduce(
      (sum, p) => sum + p.alternatives.length,
      0
    )
    const totalCriteria = projects.reduce(
      (sum, p) => sum + p.criteria.length,
      0
    )

    return {
      totalProjects: projects.length,
      totalAlternatives,
      totalCriteria,
      totalMethods: 3,
    }
  }, [projects])

  const chartOptions = {
    series: [
      {
        name: 'Projects',
        data: [stats.totalProjects],
      },
      {
        name: 'Alternatives',
        data: [stats.totalAlternatives],
      },
      {
        name: 'Criteria',
        data: [stats.totalCriteria],
      },
    ],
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
        enabled: false,
      },
      stroke: {
        show: true,
        width: 2,
        colors: ['transparent'],
      },
      xaxis: {
        categories: ['Stats'],
      },
      yaxis: {
        title: {
          text: 'Count',
        },
      },
      fill: {
        opacity: 1,
        colors: ['#3b82f6', '#8b5cf6', '#ec4899'],
      },
      tooltip: {
        theme: 'dark',
      },
    },
  }

  const pieOptions = {
    series: [
      stats.totalProjects,
      stats.totalAlternatives,
      stats.totalCriteria,
    ],
    options: {
      chart: {
        type: 'donut',
        background: 'transparent',
        foreColor: '#94a3b8',
      },
      labels: ['Projects', 'Alternatives', 'Criteria'],
      colors: ['#3b82f6', '#8b5cf6', '#ec4899'],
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Welcome to Optivio - Your Decision Support System
          </p>
        </div>
        <Link to="/projects">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            New Project
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Projects</CardTitle>
            <FolderOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalProjects}</div>
            <p className="text-xs text-muted-foreground">
              Active decision projects
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Alternatives</CardTitle>
            <CheckSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalAlternatives}</div>
            <p className="text-xs text-muted-foreground">
              Total options evaluated
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Criteria</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalCriteria}</div>
            <p className="text-xs text-muted-foreground">
              Evaluation factors
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Methods</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-muted-foreground">
              SAW, WP, SMART
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Statistics Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <Chart
              options={chartOptions.options}
              series={chartOptions.series}
              type="bar"
              height={300}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <Chart
              options={pieOptions.options}
              series={pieOptions.series}
              type="donut"
              height={300}
            />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Link to="/projects" className="block">
            <Button variant="secondary" className="w-full justify-start">
              <FolderOpen className="mr-2 h-4 w-4" />
              View All Projects
            </Button>
          </Link>
          <Link to="/projects" className="block">
            <Button variant="secondary" className="w-full justify-start">
              <Plus className="mr-2 h-4 w-4" />
              Create New Project
            </Button>
          </Link>
          <div className="block">
            <Button variant="secondary" className="w-full justify-start opacity-50 cursor-not-allowed">
              <TrendingUp className="mr-2 h-4 w-4" />
              View Reports (Coming Soon)
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}