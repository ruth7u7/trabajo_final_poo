import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { juntasService } from '@/services/juntasService'
import { reportesService } from '@/services/reportesService'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  BarChart3,
  TrendingUp,
  Users,
  DollarSign,
  FileText,
  Download,
  Calendar,
  Hash
} from 'lucide-react'
import type { Junta } from '@/types'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts'

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6']

export default function Reportes() {
  const [selectedJunta, setSelectedJunta] = useState<number | null>(null)

  const { data: juntas } = useQuery({
    queryKey: ['juntas'],
    queryFn: () => juntasService.getAll(),
  })

  const { data: estadisticas, isLoading } = useQuery({
    queryKey: ['estadisticas', selectedJunta],
    queryFn: () => reportesService.getEstadisticasJunta(selectedJunta!),
    enabled: !!selectedJunta,
  })

  const chartData = estadisticas ? [
    {
      name: 'Completadas',
      value: estadisticas.rondas_completadas,
    },
    {
      name: 'Pendientes',
      value: estadisticas.rondas_pendientes,
    },
  ] : []

  if (isLoading && selectedJunta) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Cargando reportes...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold tracking-tight">Reportes y Análisis</h1>
            <p className="text-muted-foreground mt-2">
              Visualiza estadísticas y métricas de las juntas de ahorro
            </p>
          </div>
          <Button variant="outline" size="sm">
            <Download className="mr-2 h-4 w-4" />
            Exportar Reporte
          </Button>
        </div>

        {/* Selector de junta */}
        <Card>
          <CardHeader>
            <CardTitle>Seleccionar Junta</CardTitle>
            <CardDescription>
              Elige una junta para ver sus reportes detallados
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Select
              value={selectedJunta?.toString() || ''}
              onValueChange={(value) => setSelectedJunta(parseInt(value))}
            >
              <SelectTrigger className="w-full sm:w-[400px]">
                <SelectValue placeholder="Selecciona una junta" />
              </SelectTrigger>
              <SelectContent>
                {juntas?.map(junta => (
                  <SelectItem key={junta.id_junta} value={junta.id_junta.toString()}>
                    {junta.nombre} - {junta.estado}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      </div>

      {!selectedJunta ? (
        <Card className="p-12 text-center">
          <div className="flex flex-col items-center gap-4">
            <BarChart3 className="h-16 w-16 text-muted-foreground" />
            <div>
              <h3 className="text-lg font-semibold">Selecciona una junta</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Elige una junta de ahorro para ver sus reportes y estadísticas
              </p>
            </div>
          </div>
        </Card>
      ) : estadisticas ? (
        <>
          {/* Estadísticas principales */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card className="border-l-4 border-l-blue-500 bg-gradient-to-br from-blue-50/50 to-transparent dark:from-blue-950/20">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Participantes</CardTitle>
                <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{estadisticas.total_participantes}</div>
                <p className="text-xs text-muted-foreground">
                  Total registrados
                </p>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-green-500 bg-gradient-to-br from-green-50/50 to-transparent dark:from-green-950/20">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Números</CardTitle>
                <Hash className="h-4 w-4 text-green-600 dark:text-green-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{estadisticas.total_numeros}</div>
                <p className="text-xs text-muted-foreground">
                  Números asignados
                </p>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-purple-500 bg-gradient-to-br from-purple-50/50 to-transparent dark:from-purple-950/20">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pozo Total</CardTitle>
                <DollarSign className="h-4 w-4 text-purple-600 dark:text-purple-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  S/ {estadisticas.pozo_total.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                </div>
                <p className="text-xs text-muted-foreground">
                  Capital acumulado
                </p>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-orange-500 bg-gradient-to-br from-orange-50/50 to-transparent dark:from-orange-950/20">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Monto Aportado</CardTitle>
                <TrendingUp className="h-4 w-4 text-orange-600 dark:text-orange-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  S/ {estadisticas.monto_total_aportado.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                </div>
                <p className="text-xs text-muted-foreground">
                  Total recaudado
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Gráficos */}
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Estado de Rondas</CardTitle>
                <CardDescription>
                  Rondas completadas vs pendientes
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Resumen de Rondas</CardTitle>
                <CardDescription>
                  Distribución de rondas
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="value" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Información detallada */}
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Progreso de Rondas
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Rondas Completadas</span>
                  <span className="text-lg font-bold text-green-600">
                    {estadisticas.rondas_completadas}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Rondas Pendientes</span>
                  <span className="text-lg font-bold text-yellow-600">
                    {estadisticas.rondas_pendientes}
                  </span>
                </div>
                <div className="pt-4 border-t">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Progreso Total</span>
                    <span className="text-sm text-muted-foreground">
                      {estadisticas.rondas_completadas + estadisticas.rondas_pendientes > 0
                        ? Math.round(
                            (estadisticas.rondas_completadas /
                              (estadisticas.rondas_completadas + estadisticas.rondas_pendientes)) *
                              100
                          )
                        : 0}
                      %
                    </span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div
                      className="bg-primary h-2 rounded-full transition-all"
                      style={{
                        width: `${
                          estadisticas.rondas_completadas + estadisticas.rondas_pendientes > 0
                            ? Math.round(
                                (estadisticas.rondas_completadas /
                                  (estadisticas.rondas_completadas + estadisticas.rondas_pendientes)) *
                                  100
                              )
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Información Financiera
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Pozo Total</span>
                  <span className="text-lg font-bold">
                    S/ {estadisticas.pozo_total.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Monto Aportado</span>
                  <span className="text-lg font-bold text-green-600">
                    S/ {estadisticas.monto_total_aportado.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="pt-4 border-t">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Por Aportar</span>
                    <span className="text-lg font-bold text-orange-600">
                      S/ {(estadisticas.pozo_total - estadisticas.monto_total_aportado).toLocaleString('es-PE', {
                        minimumFractionDigits: 2,
                      })}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      ) : null}
    </div>
  )
}

