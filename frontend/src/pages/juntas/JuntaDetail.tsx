import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { juntasService } from '@/services/juntasService'
import { participantesService } from '@/services/participantesService'
import { rondasService } from '@/services/rondasService'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  ArrowLeft, 
  Calendar, 
  DollarSign, 
  Users, 
  RotateCcw,
  CheckCircle2,
  Clock,
  RefreshCw,
  Sparkles,
  FileText,
  TrendingUp
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useToast } from '@/components/ui/use-toast'
import { useAuth } from '@/contexts/AuthContext'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { EstadoRonda } from '@/types'

export default function JuntaDetail() {
  const { id } = useParams<{ id: string }>()
  const juntaId = id ? parseInt(id) : 0
  const { isAdmin } = useAuth()
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const [isGenerateDialogOpen, setIsGenerateDialogOpen] = useState(false)

  const { data: junta, isLoading: loadingJunta } = useQuery({
    queryKey: ['junta', juntaId],
    queryFn: () => juntasService.getById(juntaId),
    enabled: !!juntaId,
  })

  const { data: participantes, isLoading: loadingParticipantes } = useQuery({
    queryKey: ['participantes', juntaId],
    queryFn: () => participantesService.getByJunta(juntaId),
    enabled: !!juntaId,
  })

  const { data: rondas, isLoading: loadingRondas } = useQuery({
    queryKey: ['rondas', juntaId],
    queryFn: () => rondasService.getByJunta(juntaId),
    enabled: !!juntaId,
  })

  const generateMutation = useMutation({
    mutationFn: () => rondasService.generateRondas(juntaId),
    onSuccess: (data) => {
      toast({
        title: 'Rondas generadas',
        description: `Se generaron ${data.length} rondas exitosamente`,
      })
      queryClient.invalidateQueries({ queryKey: ['rondas'] })
      queryClient.invalidateQueries({ queryKey: ['juntas'] })
      setIsGenerateDialogOpen(false)
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      })
    },
  })

  const updateEstadoMutation = useMutation({
    mutationFn: ({ id, estado }: { id: number; estado: EstadoRonda }) =>
      rondasService.updateEstado(id, estado),
    onSuccess: () => {
      toast({
        title: 'Estado actualizado',
        description: 'El estado de la ronda se actualizó correctamente',
      })
      queryClient.invalidateQueries({ queryKey: ['rondas'] })
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      })
    },
  })

  if (loadingJunta || loadingParticipantes || loadingRondas) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Cargando información...</p>
        </div>
      </div>
    )
  }

  if (!junta) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <p className="text-muted-foreground">Junta no encontrada</p>
        <Link to="/juntas">
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Volver a Juntas
          </Button>
        </Link>
      </div>
    )
  }

  const stats = {
    participantes: participantes?.length || 0,
    rondas: rondas?.length || 0,
    rondasCompletadas: rondas?.filter(r => r.estado === 'COMPLETADA').length || 0,
    rondasPendientes: rondas?.filter(r => r.estado === 'PENDIENTE').length || 0,
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="flex items-start gap-4">
          <Link to="/juntas">
            <Button variant="ghost" size="icon" className="mt-1">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">{junta.nombre}</h1>
            <p className="text-muted-foreground mt-2">
              Detalles y gestión de la junta de ahorro
            </p>
          </div>
        </div>
        {isAdmin && !rondas?.length && (
          <Button
            onClick={() => setIsGenerateDialogOpen(true)}
            size="lg"
            className="shadow-lg hover:shadow-xl transition-shadow"
          >
            <Sparkles className="mr-2 h-5 w-5" />
            <span className="hidden sm:inline">Generar Rondas</span>
            <span className="sm:hidden">Generar</span>
          </Button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Participantes</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.participantes}</div>
            <p className="text-xs text-muted-foreground">
              Registrados
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rondas</CardTitle>
            <RotateCcw className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.rondas}</div>
            <p className="text-xs text-muted-foreground">
              {stats.rondasCompletadas} completadas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pozo Total</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {junta.moneda} {junta.pozo_total.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">
              Capital acumulado
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Estado</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <Badge
              variant="outline"
              className={cn(
                'text-sm',
                junta.estado === 'ACTIVA'
                  ? 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-400'
                  : 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-900/30 dark:text-gray-400'
              )}
            >
              {junta.estado}
            </Badge>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Información General */}
        <Card>
          <CardHeader>
            <CardTitle>Información General</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Monto Base</p>
                <p className="text-lg font-semibold">
                  {junta.moneda} {junta.monto_base.toFixed(2)}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Frecuencia</p>
                <p className="text-lg font-semibold capitalize">{junta.frecuencia.toLowerCase()}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Fecha de Inicio</p>
                <p className="text-lg font-semibold">
                  {new Date(junta.fecha_inicio).toLocaleDateString('es-PE', {
                    day: '2-digit',
                    month: 'long',
                    year: 'numeric'
                  })}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Números</p>
                <p className="text-lg font-semibold">{junta.total_numeros}</p>
              </div>
            </div>
            {junta.descripcion && (
              <div className="pt-4 border-t">
                <p className="text-sm font-medium text-muted-foreground mb-2">Descripción</p>
                <p className="text-sm">{junta.descripcion}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Participantes */}
        <Card>
          <CardHeader>
            <CardTitle>Participantes</CardTitle>
            <CardDescription>
              {participantes?.length || 0} participantes registrados
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-[400px] overflow-y-auto">
              {participantes && participantes.length > 0 ? (
                participantes.map((participante) => (
                  <div
                    key={participante.id_participante}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent/50 transition-colors"
                  >
                    <div className="flex-1">
                      <p className="font-medium">
                        {participante.usuario?.nombre_completo || 'Sin nombre'}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {participante.cantidad_numeros} número(s)
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">
                        {participante.aporte_por_fecha?.toFixed(2) || '0.00'} {junta.moneda}
                      </p>
                      {participante.fecha_cobro && (
                        <p className="text-xs text-muted-foreground">
                          Cobra: {new Date(participante.fecha_cobro).toLocaleDateString('es-PE')}
                        </p>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No hay participantes registrados
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Rondas */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Rondas de Cobro</CardTitle>
            <CardDescription>
              {stats.rondas} ronda(s) - {stats.rondasCompletadas} completada(s), {stats.rondasPendientes} pendiente(s)
            </CardDescription>
          </div>
          {isAdmin && !rondas?.length && (
            <Button
              onClick={() => setIsGenerateDialogOpen(true)}
              variant="outline"
              size="sm"
            >
              <Sparkles className="mr-2 h-4 w-4" />
              Generar Rondas
            </Button>
          )}
        </CardHeader>
        <CardContent>
          {rondas && rondas.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="min-w-[80px]">Ronda</TableHead>
                    <TableHead className="min-w-[150px]">Fecha</TableHead>
                    <TableHead className="min-w-[200px]">Beneficiario</TableHead>
                    <TableHead className="min-w-[120px]">Monto</TableHead>
                    <TableHead className="min-w-[120px]">Estado</TableHead>
                    {isAdmin && <TableHead className="min-w-[100px] text-right">Acciones</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rondas.map((ronda) => (
                    <TableRow key={ronda.id_ronda}>
                      <TableCell className="font-medium">
                        Ronda {ronda.numero_ronda}
                      </TableCell>
                      <TableCell>
                        {ronda.fecha_ronda ? (
                          <span className="inline-flex items-center gap-1 text-sm">
                            <Calendar className="h-3 w-3" />
                            {new Date(ronda.fecha_ronda).toLocaleDateString('es-PE')}
                          </span>
                        ) : (
                          <span className="text-muted-foreground text-sm">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {ronda.participante?.usuario?.nombre_completo || 'N/A'}
                      </TableCell>
                      <TableCell>
                        <span className="font-medium">
                          {junta.moneda} {junta.pozo_total.toFixed(2)}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={cn(
                            getEstadoColor(ronda.estado)
                          )}
                        >
                          {getEstadoIcon(ronda.estado)}
                          {ronda.estado}
                        </Badge>
                      </TableCell>
                      {isAdmin && (
                        <TableCell className="text-right">
                          <Select
                            value={ronda.estado}
                            onValueChange={(value) =>
                              updateEstadoMutation.mutate({ id: ronda.id_ronda, estado: value as EstadoRonda })
                            }
                          >
                            <SelectTrigger className="w-[140px] h-8 text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="PENDIENTE">PENDIENTE</SelectItem>
                              <SelectItem value="EN_PROCESO">EN_PROCESO</SelectItem>
                              <SelectItem value="COMPLETADA">COMPLETADA</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-12">
              <RotateCcw className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No hay rondas generadas</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Genera las rondas para comenzar a registrar pagos
              </p>
              {isAdmin && (
                <Button onClick={() => setIsGenerateDialogOpen(true)}>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Generar Rondas
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialog para generar rondas */}
      <Dialog open={isGenerateDialogOpen} onOpenChange={setIsGenerateDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Generar Rondas</DialogTitle>
            <DialogDescription>
              Se generarán {junta.total_numeros || 0} rondas automáticamente (una por cada número)
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="p-4 bg-muted rounded-lg space-y-2 text-sm">
              <p className="font-medium">Información de la junta:</p>
              <p>• Monto base: {junta.moneda} {junta.monto_base.toFixed(2)}</p>
              <p>• Frecuencia: {junta.frecuencia}</p>
              <p>• Total números: {junta.total_numeros || 0}</p>
              <p>• Pozo total: {junta.moneda} {junta.pozo_total?.toFixed(2) || '0.00'}</p>
              <p className="text-amber-600 dark:text-amber-400 mt-2">
                Se generarán {junta.total_numeros || 0} rondas basadas en las fechas de cobro de los participantes
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsGenerateDialogOpen(false)}
            >
              Cancelar
            </Button>
            <Button
              onClick={() => generateMutation.mutate()}
              disabled={generateMutation.isPending}
            >
              {generateMutation.isPending ? 'Generando...' : 'Generar Rondas'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function getEstadoIcon(estado: EstadoRonda) {
  switch (estado) {
    case 'COMPLETADA':
      return <CheckCircle2 className="h-3 w-3" />
    case 'EN_PROCESO':
      return <RefreshCw className="h-3 w-3" />
    default:
      return <Clock className="h-3 w-3" />
  }
}

function getEstadoColor(estado: EstadoRonda) {
  switch (estado) {
    case 'COMPLETADA':
      return 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800'
    case 'EN_PROCESO':
      return 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800'
    default:
      return 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800'
  }
}
