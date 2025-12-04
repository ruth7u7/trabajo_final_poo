import { useState, useMemo, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { pagosService } from '@/services/pagosService'
import { juntasService } from '@/services/juntasService'
import { rondasService } from '@/services/rondasService'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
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
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Plus,
  Search,
  DollarSign,
  Upload,
  Eye,
  MoreVertical,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileText,
  Calendar,
  Sparkles
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useToast } from '@/components/ui/use-toast'
import { useAuth } from '@/contexts/AuthContext'
import type { Pago, EstadoPago, Junta, Ronda } from '@/types'

const estados: EstadoPago[] = ['PENDIENTE', 'PUNTUAL', 'TARDE', 'MORA', 'EXONERADO']

export default function PagosList() {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedJunta, setSelectedJunta] = useState<number | 'all'>('all')
  const [selectedRonda, setSelectedRonda] = useState<number | 'all'>('all')
  const [filterEstado, setFilterEstado] = useState<EstadoPago | 'TODOS'>('TODOS')
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const queryClient = useQueryClient()
  const { toast } = useToast()

  // Obtener juntas
  const { data: juntas } = useQuery({
    queryKey: ['juntas'],
    queryFn: () => juntasService.getAll(),
  })

  // Obtener rondas de la junta seleccionada
  const { data: rondas } = useQuery({
    queryKey: ['rondas', selectedJunta],
    queryFn: async () => {
      if (selectedJunta === 'all' || !selectedJunta) return []
      return rondasService.getByJunta(selectedJunta)
    },
    enabled: selectedJunta !== 'all' && !!selectedJunta,
  })

  // Obtener pagos
  const { data: pagos, isLoading } = useQuery({
    queryKey: ['pagos', selectedJunta, selectedRonda, rondas],
    queryFn: async () => {
      // Si hay una ronda específica seleccionada, obtener pagos de esa ronda
      if (selectedRonda !== 'all' && selectedRonda) {
        return pagosService.getByRonda(selectedRonda)
      }

      // Si hay una junta seleccionada
      if (selectedJunta !== 'all' && selectedJunta) {
        // Si no hay rondas generadas, obtener pagos directamente por junta
        if (!rondas || rondas.length === 0) {
          return pagosService.getByJunta(selectedJunta)
        }
        // Si hay rondas, obtener pagos de todas las rondas de la junta
        const allPagos = await Promise.all(
          rondas.map(ronda => pagosService.getByRonda(ronda.id_ronda))
        )
        return allPagos.flat()
      }

      // Si no hay junta seleccionada, obtener todos los pagos
      return pagosService.getAll()
    },
  })

  const filteredPagos = useMemo(() => {
    if (!pagos) return []
    
    return pagos.filter(pago => {
      const participanteNombre = pago.participante?.usuario?.nombre_completo || ''
      const juntaNombre = pago.junta?.nombre || ''
      
      const matchesSearch = participanteNombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           juntaNombre.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesEstado = filterEstado === 'TODOS' || pago.estado === filterEstado
      
      return matchesSearch && matchesEstado
    })
  }, [pagos, searchTerm, filterEstado])

  const stats = useMemo(() => {
    if (!pagos) return { total: 0, totalPagado: 0, pendientes: 0, puntuales: 0 }
    
    const totalPagado = pagos.reduce((acc, p) => acc + (p.monto_pagado || 0), 0)
    const pendientes = pagos.filter(p => p.estado === 'PENDIENTE').length
    const puntuales = pagos.filter(p => p.estado === 'PUNTUAL').length
    
    return {
      total: pagos.length,
      totalPagado,
      pendientes,
      puntuales,
    }
  }, [pagos])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Cargando pagos...</p>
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
            <h1 className="text-4xl font-bold tracking-tight">Operaciones - Pagos</h1>
            <p className="text-muted-foreground mt-2">
              Registra y gestiona los pagos de las rondas
            </p>
          </div>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button size="lg" className="shadow-lg hover:shadow-xl transition-shadow">
                <Plus className="mr-2 h-5 w-5" />
                Registrar Pago
              </Button>
            </DialogTrigger>
            <CreatePagoDialog
              juntas={juntas || []}
              rondas={rondas || []}
              onSuccess={() => {
                setIsCreateDialogOpen(false)
                queryClient.invalidateQueries({ queryKey: ['pagos'] })
              }}
            />
          </Dialog>
        </div>

        {/* Estadísticas */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card className="border-l-4 border-l-blue-500 bg-gradient-to-br from-blue-50/50 to-transparent dark:from-blue-950/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Pagos</CardTitle>
              <FileText className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
              <p className="text-xs text-muted-foreground">
                Registrados
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500 bg-gradient-to-br from-green-50/50 to-transparent dark:from-green-950/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Monto Total</CardTitle>
              <DollarSign className="h-4 w-4 text-green-600 dark:text-green-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                S/ {stats.totalPagado.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
              </div>
              <p className="text-xs text-muted-foreground">
                Recaudado
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-yellow-500 bg-gradient-to-br from-yellow-50/50 to-transparent dark:from-yellow-950/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pendientes</CardTitle>
              <Clock className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.pendientes}</div>
              <p className="text-xs text-muted-foreground">
                Por procesar
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-emerald-500 bg-gradient-to-br from-emerald-50/50 to-transparent dark:from-emerald-950/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Puntuales</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.puntuales}</div>
              <p className="text-xs text-muted-foreground">
                A tiempo
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Filtros */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por participante o junta..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 h-11"
          />
        </div>
        <Select
          value={selectedJunta === 'all' ? 'all' : selectedJunta.toString()}
          onValueChange={(value) => {
            setSelectedJunta(value === 'all' ? 'all' : parseInt(value))
            setSelectedRonda('all')
          }}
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
          value={selectedRonda === 'all' ? 'all' : selectedRonda.toString()}
          onValueChange={(value) => setSelectedRonda(value === 'all' ? 'all' : parseInt(value))}
          disabled={selectedJunta === 'all'}
        >
          <SelectTrigger className="w-full sm:w-[200px] h-11">
            <SelectValue placeholder="Ronda" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las rondas</SelectItem>
            {rondas?.map(ronda => (
              <SelectItem key={ronda.id_ronda} value={ronda.id_ronda.toString()}>
                Ronda {ronda.numero_ronda}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={filterEstado}
          onValueChange={(value) => setFilterEstado(value as EstadoPago | 'TODOS')}
        >
          <SelectTrigger className="w-full sm:w-[180px] h-11">
            <SelectValue placeholder="Estado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="TODOS">Todos</SelectItem>
            {estados.map(estado => (
              <SelectItem key={estado} value={estado}>
                {estado}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Tabla de pagos */}
      {filteredPagos.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="flex flex-col items-center gap-4">
            <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center">
              <DollarSign className="h-8 w-8 text-muted-foreground" />
            </div>
            <div>
              <h3 className="text-lg font-semibold">No se encontraron pagos</h3>
              <p className="text-sm text-muted-foreground mt-1">
                {searchTerm || filterEstado !== 'TODOS'
                  ? 'Intenta ajustar los filtros de búsqueda'
                  : 'Registra el primer pago para comenzar'}
              </p>
            </div>
          </div>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Lista de Pagos</CardTitle>
            <CardDescription>
              {filteredPagos.length} pago(s) encontrado(s)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Participante</TableHead>
                  <TableHead>Junta</TableHead>
                  <TableHead>Ronda</TableHead>
                  <TableHead>Monto Esperado</TableHead>
                  <TableHead>Monto Pagado</TableHead>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Método</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPagos.map((pago) => (
                  <PagoRow key={pago.id_pago} pago={pago} />
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function PagoRow({ pago }: { pago: Pago }) {
  const getEstadoIcon = (estado: EstadoPago) => {
    switch (estado) {
      case 'PUNTUAL':
        return <CheckCircle2 className="h-4 w-4 text-green-600" />
      case 'PENDIENTE':
        return <Clock className="h-4 w-4 text-yellow-600" />
      case 'TARDE':
      case 'MORA':
        return <AlertCircle className="h-4 w-4 text-red-600" />
      default:
        return <FileText className="h-4 w-4 text-muted-foreground" />
    }
  }

  const getEstadoColor = (estado: EstadoPago) => {
    switch (estado) {
      case 'PUNTUAL':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-green-200 dark:border-green-800'
      case 'PENDIENTE':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800'
      case 'TARDE':
      case 'MORA':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400'
    }
  }

  return (
    <TableRow>
      <TableCell className="font-medium">
        {pago.participante?.usuario?.nombre_completo || '-'}
      </TableCell>
      <TableCell>{pago.junta?.nombre || '-'}</TableCell>
      <TableCell>
        Ronda {pago.ronda?.numero_ronda || '-'}
      </TableCell>
      <TableCell>
        {pago.junta?.moneda} {pago.monto_esperado.toFixed(2)}
      </TableCell>
      <TableCell>
        <span className="font-medium">
          {pago.junta?.moneda} {pago.monto_pagado.toFixed(2)}
        </span>
      </TableCell>
      <TableCell>
        {pago.fecha_pago ? (
          <span className="inline-flex items-center gap-1 text-sm">
            <Calendar className="h-3 w-3" />
            {new Date(pago.fecha_pago).toLocaleDateString('es-PE')}
          </span>
        ) : (
          <span className="text-muted-foreground text-sm">-</span>
        )}
      </TableCell>
      <TableCell>
        <span className="text-sm">
          {pago.metodo_pago?.nombre || '-'}
        </span>
      </TableCell>
      <TableCell>
        <span className={cn(
          "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border",
          getEstadoColor(pago.estado)
        )}>
          {getEstadoIcon(pago.estado)}
          {pago.estado}
        </span>
      </TableCell>
      <TableCell className="text-right">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {pago.comprobante_url && (
              <DropdownMenuItem asChild>
                <a href={pago.comprobante_url} target="_blank" rel="noopener noreferrer">
                  <Eye className="mr-2 h-4 w-4" />
                  Ver Comprobante
                </a>
              </DropdownMenuItem>
            )}
            <DropdownMenuItem>
              <Upload className="mr-2 h-4 w-4" />
              Subir Comprobante
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  )
}

function CreatePagoDialog({
  juntas,
  rondas,
  onSuccess,
}: {
  juntas: Junta[]
  rondas: Ronda[]
  onSuccess: () => void
}) {
  const { isAdmin } = useAuth()
  const [formData, setFormData] = useState({
    id_ronda: '',
    id_participante: '',
    id_junta: '',
    monto_pagado: '',
    fecha_pago: new Date().toISOString().split('T')[0],
    id_metodo_pago: '',
    observaciones: '',
  })
  const { toast } = useToast()
  const queryClient = useQueryClient()

  // Obtener métodos de pago
  const { data: metodosPago } = useQuery({
    queryKey: ['metodos-pago'],
    queryFn: () => pagosService.getMetodosPago(),
  })

  // Obtener participantes de la junta seleccionada
  const { data: participantes } = useQuery({
    queryKey: ['participantes', formData.id_junta],
    queryFn: async () => {
      if (!formData.id_junta) return []
      const { participantesService } = await import('@/services/participantesService')
      return participantesService.getByJunta(parseInt(formData.id_junta))
    },
    enabled: !!formData.id_junta,
  })

  // Filtrar rondas de la junta seleccionada
  const rondasFiltradas = useMemo(() => {
    if (!formData.id_junta) return []
    return rondas.filter(r => r.id_junta === parseInt(formData.id_junta))
  }, [rondas, formData.id_junta])

  // Resetear campos dependientes cuando cambia la junta
  useEffect(() => {
    if (formData.id_junta) {
      setFormData(prev => ({
        ...prev,
        id_ronda: '',
        id_participante: '',
      }))
    }
  }, [formData.id_junta])

  const validateForm = (): string | null => {
    if (!formData.id_junta) {
      return 'Debes seleccionar una junta'
    }
    if (!formData.id_ronda) {
      return 'Debes seleccionar una ronda. Si no hay rondas disponibles, primero genera las rondas para esta junta.'
    }
    if (!formData.id_participante) {
      return 'Debes seleccionar un participante'
    }
    if (!formData.monto_pagado || parseFloat(formData.monto_pagado) <= 0) {
      return 'Debes ingresar un monto válido mayor a 0'
    }
    return null
  }

  const createMutation = useMutation({
    mutationFn: () => {
      const error = validateForm()
      if (error) {
        throw new Error(error)
      }
      return pagosService.create({
        id_ronda: parseInt(formData.id_ronda),
        id_participante: parseInt(formData.id_participante),
        id_junta: parseInt(formData.id_junta),
        monto_pagado: parseFloat(formData.monto_pagado),
      fecha_pago: formData.fecha_pago,
      estado: 'PENDIENTE',
      id_metodo_pago: formData.id_metodo_pago ? parseInt(formData.id_metodo_pago) : undefined,
      observaciones: formData.observaciones || undefined,
      })
    },
    onSuccess: () => {
      toast({
        title: 'Pago registrado',
        description: 'El pago ha sido registrado correctamente',
      })
      queryClient.invalidateQueries({ queryKey: ['pagos'] })
      onSuccess()
    },
    onError: (error: Error) => {
      toast({
        title: 'Error al registrar pago',
        description: error.message,
        variant: 'destructive',
        duration: 5000,
      })
    },
  })

  return (
    <DialogContent className="sm:max-w-[500px]">
      <DialogHeader>
        <DialogTitle>Registrar Pago</DialogTitle>
        <DialogDescription>
          Registra un nuevo pago para una ronda
        </DialogDescription>
      </DialogHeader>
      <div className="space-y-4 py-4">
        <div className="space-y-2">
          <Label htmlFor="junta">Junta *</Label>
          <Select
            value={formData.id_junta}
            onValueChange={(value) => setFormData({ ...formData, id_junta: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecciona una junta" />
            </SelectTrigger>
            <SelectContent>
              {juntas.map(junta => (
                <SelectItem key={junta.id_junta} value={junta.id_junta.toString()}>
                  {junta.nombre}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="ronda">Ronda *</Label>
          <Select
            value={formData.id_ronda}
            onValueChange={(value) => {
              if (value === 'generate') {
                // Redirigir a rondas o abrir diálogo
                window.location.href = '/rondas'
                return
              }
              setFormData({ ...formData, id_ronda: value })
            }}
            disabled={!formData.id_junta}
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecciona una ronda" />
            </SelectTrigger>
            <SelectContent>
              {rondasFiltradas.length === 0 ? (
                <>
                  <div className="px-2 py-1.5 text-sm text-muted-foreground border-b">
                    No hay rondas disponibles
                  </div>
                  {isAdmin && (
                    <SelectItem value="generate" className="text-primary font-medium">
                      <div className="flex items-center gap-2">
                        <Sparkles className="h-4 w-4" />
                        Generar rondas para esta junta
                      </div>
                    </SelectItem>
                  )}
                </>
              ) : (
                <>
                  {rondasFiltradas.map(ronda => (
                    <SelectItem key={ronda.id_ronda} value={ronda.id_ronda.toString()}>
                      Ronda {ronda.numero_ronda} - {new Date(ronda.fecha_ronda).toLocaleDateString('es-PE')}
                    </SelectItem>
                  ))}
                </>
              )}
            </SelectContent>
          </Select>
          {formData.id_junta && rondasFiltradas.length === 0 && (
            <p className="text-xs text-amber-600 dark:text-amber-400 flex items-center gap-1">
              <AlertCircle className="h-3 w-3" />
              No hay rondas generadas para esta junta. {isAdmin && 'Selecciona "Generar rondas" en el dropdown o ve a la sección de Rondas.'}
            </p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="participante">Participante *</Label>
          <Select
            value={formData.id_participante}
            onValueChange={(value) => setFormData({ ...formData, id_participante: value })}
            disabled={!formData.id_junta}
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecciona un participante" />
            </SelectTrigger>
            <SelectContent>
              {!formData.id_junta ? (
                <div className="px-2 py-1.5 text-sm text-muted-foreground">
                  Primero selecciona una junta
                </div>
              ) : participantes && participantes.length > 0 ? (
                participantes.map(participante => (
                  <SelectItem 
                    key={participante.id_participante} 
                    value={participante.id_participante.toString()}
                  >
                    {participante.usuario?.nombre_completo || `Participante ${participante.id_participante}`}
                    {participante.cantidad_numeros > 1 && ` (${participante.cantidad_numeros} números)`}
                  </SelectItem>
                ))
              ) : (
                <div className="px-2 py-1.5 text-sm text-muted-foreground">
                  No hay participantes en esta junta
                </div>
              )}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="monto">Monto Pagado *</Label>
          <Input
            id="monto"
            type="number"
            step="0.01"
            value={formData.monto_pagado}
            onChange={(e) => setFormData({ ...formData, monto_pagado: e.target.value })}
            placeholder="0.00"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="fecha">Fecha de Pago</Label>
          <div className="relative">
            <Input
              id="fecha"
              type="date"
              value={formData.fecha_pago}
              onChange={(e) => setFormData({ ...formData, fecha_pago: e.target.value })}
              className="pr-10"
            />
            <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground dark:text-foreground/80 pointer-events-none" />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="metodo">Método de Pago</Label>
          <Select
            value={formData.id_metodo_pago}
            onValueChange={(value) => setFormData({ ...formData, id_metodo_pago: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecciona un método de pago" />
            </SelectTrigger>
            <SelectContent>
              {metodosPago && metodosPago.length > 0 ? (
                metodosPago.map(metodo => (
                  <SelectItem key={metodo.id_metodo_pago} value={metodo.id_metodo_pago.toString()}>
                    {metodo.nombre}
                    {metodo.descripcion && ` - ${metodo.descripcion}`}
                  </SelectItem>
                ))
              ) : (
                <div className="px-2 py-1.5 text-sm text-muted-foreground">
                  Cargando métodos de pago...
                </div>
              )}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="observaciones">Observaciones</Label>
          <Input
            id="observaciones"
            value={formData.observaciones}
            onChange={(e) => setFormData({ ...formData, observaciones: e.target.value })}
            placeholder="Notas adicionales..."
          />
        </div>
      </div>
      <DialogFooter>
        <Button
          onClick={() => {
            const error = validateForm()
            if (error) {
              toast({
                title: 'Campos incompletos',
                description: error,
                variant: 'destructive',
                duration: 5000,
              })
              return
            }
            createMutation.mutate()
          }}
          disabled={createMutation.isPending}
        >
          {createMutation.isPending ? 'Registrando...' : 'Registrar Pago'}
        </Button>
      </DialogFooter>
    </DialogContent>
  )
}
