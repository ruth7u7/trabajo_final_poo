import { useState, useMemo } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { juntasService } from '@/services/juntasService'
import { rondasService } from '@/services/rondasService'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { 
  Search, 
  RefreshCw,
  PlayCircle,
  CheckCircle2,
  Clock,
  AlertCircle,
  Calendar,
  DollarSign,
  User,
  Sparkles
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useToast } from '@/components/ui/use-toast'
import { useAuth } from '@/contexts/AuthContext'
import type { Ronda, Junta, EstadoRonda } from '@/types'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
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
import { Badge } from '@/components/ui/badge'

const estados: EstadoRonda[] = ['PENDIENTE', 'EN_PROCESO', 'COMPLETADA']

export default function RondasList() {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedJunta, setSelectedJunta] = useState<number | 'all'>('all')
  const [filterEstado, setFilterEstado] = useState<EstadoRonda | 'TODAS'>('TODAS')
  const [isGenerateDialogOpen, setIsGenerateDialogOpen] = useState(false)
  const [selectedJuntaForGenerate, setSelectedJuntaForGenerate] = useState<number | null>(null)
  const queryClient = useQueryClient()
  const { toast } = useToast()
  const { isAdmin } = useAuth()

  // Obtener juntas
  const { data: juntas } = useQuery({
    queryKey: ['juntas'],
    queryFn: () => juntasService.getAll(),
  })

  // Obtener rondas
  const { data: rondas, isLoading } = useQuery({
    queryKey: ['rondas', selectedJunta],
    queryFn: async () => {
      if (selectedJunta === 'all' || !selectedJunta) {
        if (!juntas) return []
        const allRondas = await Promise.all(
          juntas.map(junta => rondasService.getByJunta(junta.id_junta))
        )
        return allRondas.flat()
      }
      return rondasService.getByJunta(selectedJunta)
    },
    enabled: !!juntas || selectedJunta !== 'all',
  })

  const filteredRondas = useMemo(() => {
    if (!rondas) return []
    
    return rondas.filter(ronda => {
      const participanteNombre = ronda.participante?.usuario?.nombre_completo || ''
      const juntaNombre = ronda.junta?.nombre || ''
      
      const matchesSearch = participanteNombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           juntaNombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           `ronda ${ronda.numero_ronda}`.includes(searchTerm.toLowerCase())
      const matchesEstado = filterEstado === 'TODAS' || ronda.estado === filterEstado
      
      return matchesSearch && matchesEstado
    })
  }, [rondas, searchTerm, filterEstado])

  const stats = useMemo(() => {
    if (!rondas) return { total: 0, pendientes: 0, enProceso: 0, completadas: 0 }
    
    return {
      total: rondas.length,
      pendientes: rondas.filter(r => r.estado === 'PENDIENTE').length,
      enProceso: rondas.filter(r => r.estado === 'EN_PROCESO').length,
      completadas: rondas.filter(r => r.estado === 'COMPLETADA').length,
    }
  }, [rondas])

  const generateMutation = useMutation({
    mutationFn: (juntaId: number) => rondasService.generateRondas(juntaId),
    onSuccess: (data, juntaId) => {
      toast({
        title: 'Rondas generadas',
        description: `Se generaron ${data.length} rondas exitosamente`,
      })
      queryClient.invalidateQueries({ queryKey: ['rondas'] })
      queryClient.invalidateQueries({ queryKey: ['juntas'] })
      setIsGenerateDialogOpen(false)
      setSelectedJuntaForGenerate(null)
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

  const getEstadoIcon = (estado: EstadoRonda) => {
    switch (estado) {
      case 'COMPLETADA':
        return <CheckCircle2 className="h-4 w-4" />
      case 'EN_PROCESO':
        return <RefreshCw className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  const getEstadoColor = (estado: EstadoRonda) => {
    switch (estado) {
      case 'COMPLETADA':
        return 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800'
      case 'EN_PROCESO':
        return 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800'
      default:
        return 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800'
    }
  }

  // Juntas sin rondas generadas
  const juntasSinRondas = useMemo(() => {
    if (!juntas || !rondas) return []
    const juntasConRondas = new Set(rondas.map(r => r.id_junta))
    return juntas.filter(j => !juntasConRondas.has(j.id_junta) && j.estado === 'ACTIVA')
  }, [juntas, rondas])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Cargando rondas...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">Gestión de Rondas</h1>
          <p className="text-muted-foreground mt-2">
            Administra las rondas de cobro de las juntas
          </p>
        </div>
        {isAdmin && (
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

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Rondas</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pendientes</CardTitle>
            <Clock className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">{stats.pendientes}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">En Proceso</CardTitle>
            <RefreshCw className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.enProceso}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completadas</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.completadas}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filtros */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por participante, junta o número de ronda..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 h-11"
          />
        </div>
        <Select
          value={selectedJunta === 'all' ? 'all' : selectedJunta.toString()}
          onValueChange={(value) => setSelectedJunta(value === 'all' ? 'all' : parseInt(value))}
        >
          <SelectTrigger className="w-full sm:w-[200px] h-11">
            <SelectValue placeholder="Junta" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las juntas</SelectItem>
            {juntas?.map(junta => (
              <SelectItem key={junta.id_junta} value={junta.id_junta.toString()}>
                {junta.nombre}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={filterEstado}
          onValueChange={(value) => setFilterEstado(value as EstadoRonda | 'TODAS')}
        >
          <SelectTrigger className="w-full sm:w-[180px] h-11">
            <SelectValue placeholder="Estado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="TODAS">Todos</SelectItem>
            {estados.map(estado => (
              <SelectItem key={estado} value={estado}>
                {estado}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Alerta de juntas sin rondas */}
      {isAdmin && juntasSinRondas.length > 0 && (
        <Card className="border-amber-200 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-800">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400 mt-0.5" />
              <div className="flex-1">
                <h3 className="font-semibold text-amber-900 dark:text-amber-100">
                  Juntas sin rondas generadas
                </h3>
                <p className="text-sm text-amber-700 dark:text-amber-300 mt-1">
                  {juntasSinRondas.length} junta(s) activa(s) aún no tienen rondas. 
                  Genera las rondas para comenzar a registrar pagos.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {juntasSinRondas.map(junta => (
                    <Badge
                      key={junta.id_junta}
                      variant="outline"
                      className="bg-white dark:bg-amber-950/40"
                    >
                      {junta.nombre}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tabla de rondas */}
      {filteredRondas.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="flex flex-col items-center gap-4">
            <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center">
              <Calendar className="h-8 w-8 text-muted-foreground" />
            </div>
            <div>
              <h3 className="text-lg font-semibold">No se encontraron rondas</h3>
              <p className="text-sm text-muted-foreground mt-1">
                {searchTerm || filterEstado !== 'TODAS' || selectedJunta !== 'all'
                  ? 'Intenta ajustar los filtros de búsqueda'
                  : isAdmin
                  ? 'Genera las primeras rondas para comenzar'
                  : 'No hay rondas disponibles'}
              </p>
            </div>
          </div>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Lista de Rondas</CardTitle>
            <CardDescription>
              {filteredRondas.length} ronda(s) encontrada(s)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="min-w-[80px]">Ronda</TableHead>
                    <TableHead className="min-w-[150px]">Fecha</TableHead>
                    <TableHead className="min-w-[200px]">Beneficiario</TableHead>
                    <TableHead className="min-w-[150px]">Junta</TableHead>
                    <TableHead className="min-w-[120px]">Monto</TableHead>
                    <TableHead className="min-w-[120px]">Estado</TableHead>
                    {isAdmin && <TableHead className="min-w-[100px] text-right">Acciones</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRondas.map((ronda) => (
                    <RondaRow
                      key={ronda.id_ronda}
                      ronda={ronda}
                      onUpdateEstado={(estado) =>
                        updateEstadoMutation.mutate({ id: ronda.id_ronda, estado })
                      }
                      isAdmin={isAdmin}
                    />
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Dialog para generar rondas */}
      <Dialog open={isGenerateDialogOpen} onOpenChange={setIsGenerateDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Generar Rondas</DialogTitle>
            <DialogDescription>
              Selecciona una junta para generar sus rondas automáticamente
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Junta</label>
              <Select
                value={selectedJuntaForGenerate?.toString() || ''}
                onValueChange={(value) => setSelectedJuntaForGenerate(parseInt(value))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona una junta" />
                </SelectTrigger>
                <SelectContent>
                  {juntas?.filter(j => j.estado === 'ACTIVA').map(junta => (
                    <SelectItem key={junta.id_junta} value={junta.id_junta.toString()}>
                      {junta.nombre} ({junta.total_numeros || 0} números)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {selectedJuntaForGenerate && (
              <div className="p-4 bg-muted rounded-lg space-y-2 text-sm">
                <p className="font-medium">Información de la junta:</p>
                {(() => {
                  const junta = juntas?.find(j => j.id_junta === selectedJuntaForGenerate)
                  return junta ? (
                    <>
                      <p>• Monto base: {junta.moneda} {junta.monto_base.toFixed(2)}</p>
                      <p>• Frecuencia: {junta.frecuencia}</p>
                      <p>• Total números: {junta.total_numeros || 0}</p>
                      <p>• Pozo total: {junta.moneda} {junta.pozo_total?.toFixed(2) || '0.00'}</p>
                      <p className="text-amber-600 dark:text-amber-400 mt-2">
                        Se generarán {junta.total_numeros || 0} rondas (una por cada número)
                      </p>
                    </>
                  ) : null
                })()}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsGenerateDialogOpen(false)
                setSelectedJuntaForGenerate(null)
              }}
            >
              Cancelar
            </Button>
            <Button
              onClick={() => {
                if (selectedJuntaForGenerate) {
                  generateMutation.mutate(selectedJuntaForGenerate)
                }
              }}
              disabled={!selectedJuntaForGenerate || generateMutation.isPending}
            >
              {generateMutation.isPending ? 'Generando...' : 'Generar Rondas'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function RondaRow({
  ronda,
  onUpdateEstado,
  isAdmin,
}: {
  ronda: Ronda
  onUpdateEstado: (estado: EstadoRonda) => void
  isAdmin: boolean
}) {
  const getEstadoIcon = (estado: EstadoRonda) => {
    switch (estado) {
      case 'COMPLETADA':
        return <CheckCircle2 className="h-4 w-4" />
      case 'EN_PROCESO':
        return <RefreshCw className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  const getEstadoColor = (estado: EstadoRonda) => {
    switch (estado) {
      case 'COMPLETADA':
        return 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800'
      case 'EN_PROCESO':
        return 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800'
      default:
        return 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800'
    }
  }

  return (
    <TableRow>
      <TableCell className="font-medium">
        Ronda {ronda.numero_ronda}
      </TableCell>
      <TableCell>
        {ronda.fecha_ronda ? (
          <span className="inline-flex items-center gap-1 text-sm">
            <Calendar className="h-3 w-3" />
            {new Date(ronda.fecha_ronda).toLocaleDateString('es-PE', {
              day: '2-digit',
              month: 'short',
              year: 'numeric'
            })}
          </span>
        ) : (
          <span className="text-muted-foreground text-sm">-</span>
        )}
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-2">
          <User className="h-4 w-4 text-muted-foreground" />
          <span>{ronda.participante?.usuario?.nombre_completo || 'N/A'}</span>
        </div>
      </TableCell>
      <TableCell>{ronda.junta?.nombre || '-'}</TableCell>
      <TableCell>
        <span className="inline-flex items-center gap-1 font-medium">
          <DollarSign className="h-4 w-4" />
          {ronda.junta?.moneda || 'PEN'} {ronda.junta?.pozo_total?.toFixed(2) || '0.00'}
        </span>
      </TableCell>
      <TableCell>
        <Badge
          variant="outline"
          className={cn('inline-flex items-center gap-1.5', getEstadoColor(ronda.estado))}
        >
          {getEstadoIcon(ronda.estado)}
          {ronda.estado}
        </Badge>
      </TableCell>
      {isAdmin && (
        <TableCell className="text-right">
          <Select
            value={ronda.estado}
            onValueChange={(value) => onUpdateEstado(value as EstadoRonda)}
          >
            <SelectTrigger className="w-[140px] h-8 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {estados.map(estado => (
                <SelectItem key={estado} value={estado}>
                  {estado}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </TableCell>
      )}
    </TableRow>
  )
}

