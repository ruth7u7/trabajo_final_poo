import { useState, useMemo } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { participantesService } from '@/services/participantesService'
import { juntasService } from '@/services/juntasService'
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
  Filter,
  Users,
  Edit,
  Trash2,
  MoreVertical,
  Calendar,
  Hash,
  DollarSign,
  TrendingUp,
  FileText
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useToast } from '@/components/ui/use-toast'
import type { Participante, Junta } from '@/types'

export default function ParticipantesList() {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedJunta, setSelectedJunta] = useState<number | 'all'>('all')
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const queryClient = useQueryClient()
  const { toast } = useToast()

  // Obtener todas las juntas para el filtro
  const { data: juntas } = useQuery({
    queryKey: ['juntas'],
    queryFn: () => juntasService.getAll(),
  })

  // Obtener participantes
  const { data: participantes, isLoading } = useQuery({
    queryKey: ['participantes', selectedJunta],
    queryFn: async () => {
      if (selectedJunta === 'all' || !selectedJunta) {
        // Si no hay junta seleccionada, obtener todos los participantes de todas las juntas
        if (!juntas) return []
        const allParticipants = await Promise.all(
          juntas.map(junta => participantesService.getByJunta(junta.id_junta))
        )
        return allParticipants.flat()
      }
      return participantesService.getByJunta(selectedJunta)
    },
    enabled: !!juntas || selectedJunta !== 'all',
  })

  const filteredParticipantes = useMemo(() => {
    if (!participantes) return []
    
    return participantes.filter(p => {
      const nombre = p.usuario?.nombre_completo || ''
      const dni = p.usuario?.dni || ''
      const juntaNombre = p.junta?.nombre || ''
      
      return nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
             dni.includes(searchTerm) ||
             juntaNombre.toLowerCase().includes(searchTerm.toLowerCase())
    })
  }, [participantes, searchTerm])

  const stats = useMemo(() => {
    if (!participantes) return { total: 0, totalNumeros: 0, juntasActivas: 0 }
    
    const totalNumeros = participantes.reduce((acc, p) => acc + (p.cantidad_numeros || 0), 0)
    const juntasUnicas = new Set(participantes.map(p => p.id_junta))
    
    return {
      total: participantes.length,
      totalNumeros,
      juntasActivas: juntasUnicas.size
    }
  }, [participantes])

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      // TODO: Implementar endpoint de eliminación en el backend
      throw new Error('Endpoint de eliminación no implementado')
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['participantes'] })
      toast({
        title: 'Participante eliminado',
        description: 'El participante ha sido eliminado correctamente',
      })
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      })
    },
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Cargando participantes...</p>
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
            <h1 className="text-4xl font-bold tracking-tight">Participantes</h1>
            <p className="text-muted-foreground mt-2">
              Gestiona los participantes de todas las juntas de ahorro
            </p>
          </div>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button size="lg" className="shadow-lg hover:shadow-xl transition-shadow">
                <Plus className="mr-2 h-5 w-5" />
                Nuevo Participante
              </Button>
            </DialogTrigger>
            <CreateParticipanteDialog
              juntas={juntas || []}
              onSuccess={() => {
                setIsCreateDialogOpen(false)
                queryClient.invalidateQueries({ queryKey: ['participantes'] })
              }}
            />
          </Dialog>
        </div>

        {/* Estadísticas */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="border-l-4 border-l-blue-500 bg-gradient-to-br from-blue-50/50 to-transparent dark:from-blue-950/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Participantes</CardTitle>
              <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
              <p className="text-xs text-muted-foreground">
                Registrados en el sistema
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500 bg-gradient-to-br from-green-50/50 to-transparent dark:from-green-950/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Números</CardTitle>
              <Hash className="h-4 w-4 text-green-600 dark:text-green-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalNumeros}</div>
              <p className="text-xs text-muted-foreground">
                Números asignados
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-purple-500 bg-gradient-to-br from-purple-50/50 to-transparent dark:from-purple-950/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Juntas Activas</CardTitle>
              <FileText className="h-4 w-4 text-purple-600 dark:text-purple-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.juntasActivas}</div>
              <p className="text-xs text-muted-foreground">
                Con participantes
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
            placeholder="Buscar por nombre, DNI o junta..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 h-11"
          />
        </div>
        <Select
          value={selectedJunta === 'all' ? 'all' : selectedJunta.toString()}
          onValueChange={(value) => setSelectedJunta(value === 'all' ? 'all' : parseInt(value))}
        >
          <SelectTrigger className="w-full sm:w-[250px] h-11">
            <SelectValue placeholder="Filtrar por junta" />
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
      </div>

      {/* Tabla de participantes */}
      {filteredParticipantes.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="flex flex-col items-center gap-4">
            <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center">
              <Users className="h-8 w-8 text-muted-foreground" />
            </div>
            <div>
              <h3 className="text-lg font-semibold">No se encontraron participantes</h3>
              <p className="text-sm text-muted-foreground mt-1">
                {searchTerm || selectedJunta !== 'all'
                  ? 'Intenta ajustar los filtros de búsqueda'
                  : 'Agrega participantes a las juntas para comenzar'}
              </p>
            </div>
          </div>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Lista de Participantes</CardTitle>
            <CardDescription>
              {filteredParticipantes.length} participante(s) encontrado(s)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Participante</TableHead>
                  <TableHead>DNI</TableHead>
                  <TableHead>Junta</TableHead>
                  <TableHead>Números</TableHead>
                  <TableHead>Aporte por Fecha</TableHead>
                  <TableHead>Fecha de Cobro</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredParticipantes.map((participante) => (
                  <ParticipanteRow
                    key={participante.id_participante}
                    participante={participante}
                    onDelete={() => deleteMutation.mutate(participante.id_participante)}
                  />
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function ParticipanteRow({ 
  participante, 
  onDelete 
}: { 
  participante: Participante
  onDelete: () => void
}) {
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const queryClient = useQueryClient()
  const { toast } = useToast()

  const updateCantidadMutation = useMutation({
    mutationFn: (cantidad: number) =>
      participantesService.updateCantidadNumeros(participante.id_participante, cantidad),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['participantes'] })
      setIsEditDialogOpen(false)
      toast({
        title: 'Actualizado',
        description: 'Cantidad de números actualizada correctamente',
      })
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      })
    },
  })

  const updateFechaMutation = useMutation({
    mutationFn: (fecha: string) =>
      participantesService.updateFechaCobro(participante.id_participante, fecha),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['participantes'] })
      setIsEditDialogOpen(false)
      toast({
        title: 'Actualizado',
        description: 'Fecha de cobro actualizada correctamente',
      })
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      })
    },
  })

  const aporte = participante.aporte_por_fecha || 
                 (participante.junta?.monto_base || 0) * (participante.cantidad_numeros || 0)

  return (
    <TableRow>
      <TableCell className="font-medium">
        {participante.usuario?.nombre_completo || 'Sin nombre'}
      </TableCell>
      <TableCell>{participante.usuario?.dni || '-'}</TableCell>
      <TableCell>
        <span className="inline-flex items-center gap-1">
          <FileText className="h-3 w-3" />
          {participante.junta?.nombre || '-'}
        </span>
      </TableCell>
      <TableCell>
        <span className="inline-flex items-center gap-1 font-medium">
          <Hash className="h-4 w-4" />
          {participante.cantidad_numeros}
        </span>
      </TableCell>
      <TableCell>
        <span className="inline-flex items-center gap-1">
          <DollarSign className="h-4 w-4 text-green-600" />
          {participante.junta?.moneda} {aporte.toFixed(2)}
        </span>
      </TableCell>
      <TableCell>
        {participante.fecha_cobro ? (
          <span className="inline-flex items-center gap-1 text-sm">
            <Calendar className="h-3 w-3" />
            {new Date(participante.fecha_cobro).toLocaleDateString('es-PE')}
          </span>
        ) : (
          <span className="text-muted-foreground text-sm">Sin asignar</span>
        )}
      </TableCell>
      <TableCell className="text-right">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setIsEditDialogOpen(true)}>
              <Edit className="mr-2 h-4 w-4" />
              Editar
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onDelete} className="text-destructive">
              <Trash2 className="mr-2 h-4 w-4" />
              Eliminar
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        
        <EditParticipanteDialog
          participante={participante}
          open={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
          onUpdateCantidad={(cantidad) => updateCantidadMutation.mutate(cantidad)}
          onUpdateFecha={(fecha) => updateFechaMutation.mutate(fecha)}
        />
      </TableCell>
    </TableRow>
  )
}

function CreateParticipanteDialog({ 
  juntas, 
  onSuccess 
}: { 
  juntas: Junta[]
  onSuccess: () => void
}) {
  const [formData, setFormData] = useState({
    id_junta: '',
    id_usuario: '',
    cantidad_numeros: 1,
    fecha_cobro: '',
    observaciones: '',
  })
  const { toast } = useToast()
  const queryClient = useQueryClient()

  const createMutation = useMutation({
    mutationFn: () => participantesService.create({
      id_junta: parseInt(formData.id_junta),
      id_usuario: parseInt(formData.id_usuario),
      cantidad_numeros: formData.cantidad_numeros,
      fecha_cobro: formData.fecha_cobro || undefined,
      observaciones: formData.observaciones || undefined,
    }),
    onSuccess: () => {
      toast({
        title: 'Participante creado',
        description: 'El participante ha sido agregado correctamente',
      })
      queryClient.invalidateQueries({ queryKey: ['participantes'] })
      queryClient.invalidateQueries({ queryKey: ['juntas'] })
      onSuccess()
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      })
    },
  })

  return (
    <DialogContent className="sm:max-w-[500px]">
      <DialogHeader>
        <DialogTitle>Nuevo Participante</DialogTitle>
        <DialogDescription>
          Agrega un nuevo participante a una junta de ahorro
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
          <Label htmlFor="usuario">ID Usuario *</Label>
          <Input
            id="usuario"
            type="number"
            value={formData.id_usuario}
            onChange={(e) => setFormData({ ...formData, id_usuario: e.target.value })}
            placeholder="ID del usuario"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="numeros">Cantidad de Números *</Label>
          <Input
            id="numeros"
            type="number"
            min="1"
            value={formData.cantidad_numeros}
            onChange={(e) => setFormData({ ...formData, cantidad_numeros: parseInt(e.target.value) || 1 })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="fecha">Fecha de Cobro</Label>
          <Input
            id="fecha"
            type="date"
            value={formData.fecha_cobro}
            onChange={(e) => setFormData({ ...formData, fecha_cobro: e.target.value })}
          />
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
          onClick={() => createMutation.mutate()}
          disabled={!formData.id_junta || !formData.id_usuario || createMutation.isPending}
        >
          {createMutation.isPending ? 'Creando...' : 'Crear Participante'}
        </Button>
      </DialogFooter>
    </DialogContent>
  )
}

function EditParticipanteDialog({
  participante,
  open,
  onOpenChange,
  onUpdateCantidad,
  onUpdateFecha,
}: {
  participante: Participante
  open: boolean
  onOpenChange: (open: boolean) => void
  onUpdateCantidad: (cantidad: number) => void
  onUpdateFecha: (fecha: string) => void
}) {
  const [cantidadNumeros, setCantidadNumeros] = useState(participante.cantidad_numeros)
  const [fechaCobro, setFechaCobro] = useState(participante.fecha_cobro || '')

  const handleSave = () => {
    if (cantidadNumeros !== participante.cantidad_numeros) {
      onUpdateCantidad(cantidadNumeros)
    }
    if (fechaCobro !== (participante.fecha_cobro || '')) {
      onUpdateFecha(fechaCobro)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Editar Participante</DialogTitle>
          <DialogDescription>
            {participante.usuario?.nombre_completo || 'Participante'}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="edit-numeros">Cantidad de Números</Label>
            <Input
              id="edit-numeros"
              type="number"
              min="1"
              value={cantidadNumeros}
              onChange={(e) => setCantidadNumeros(parseInt(e.target.value) || 1)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-fecha">Fecha de Cobro</Label>
            <Input
              id="edit-fecha"
              type="date"
              value={fechaCobro}
              onChange={(e) => setFechaCobro(e.target.value)}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleSave}>
            Guardar Cambios
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
