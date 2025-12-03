import { useState, useMemo } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { juntasService } from '@/services/juntasService'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { 
  Plus, 
  Search, 
  Filter,
  TrendingUp,
  Users,
  Calendar,
  DollarSign,
  MoreVertical,
  Eye,
  Edit,
  Archive,
  FileText
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Junta, EstadoJunta } from '@/types'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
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
import { useToast } from '@/components/ui/use-toast'
import { useAuth } from '@/contexts/AuthContext'

const estados: EstadoJunta[] = ['ACTIVA', 'FINALIZADA', 'CANCELADA']

export default function JuntasList() {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterEstado, setFilterEstado] = useState<EstadoJunta | 'TODAS'>('TODAS')
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const { isAdmin } = useAuth()

  const { data: juntas, isLoading, error } = useQuery({
    queryKey: ['juntas'],
    queryFn: () => juntasService.getAll(),
    retry: 1,
  })

  const filteredJuntas = useMemo(() => {
    if (!juntas) return []
    
    return juntas.filter(junta => {
      const matchesSearch = junta.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           junta.descripcion?.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesEstado = filterEstado === 'TODAS' || junta.estado === filterEstado
      return matchesSearch && matchesEstado
    })
  }, [juntas, searchTerm, filterEstado])

  const stats = useMemo(() => {
    if (!juntas) return { activas: 0, total: 0, montoTotal: 0 }
    
    const activas = juntas.filter(j => j.estado === 'ACTIVA').length
    const montoTotal = juntas.reduce((acc, j) => acc + (j.pozo_total || 0), 0)
    
    return {
      activas,
      total: juntas.length,
      montoTotal
    }
  }, [juntas])

  // Verificar si es un error de conexión
  const isConnectionError = (error as any)?.isConnectionError || 
                           (error as any)?.message?.includes('ERR_CONNECTION_REFUSED') ||
                           (error as any)?.code === 'ERR_NETWORK'

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Cargando juntas...</p>
        </div>
      </div>
    )
  }

  if (error && isConnectionError) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card className="max-w-md w-full border-2 border-destructive/50">
          <CardHeader>
            <CardTitle className="text-destructive flex items-center gap-2">
              <div className="h-10 w-10 rounded-full bg-destructive/10 flex items-center justify-center">
                <span className="text-2xl">⚠️</span>
              </div>
              Error de Conexión
            </CardTitle>
            <CardDescription>
              No se pudo conectar con el servidor backend
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2 text-sm">
              <p className="font-medium">Para solucionar este problema:</p>
              <ol className="list-decimal list-inside space-y-1 text-muted-foreground ml-2">
                <li>Asegúrate de que el backend esté corriendo</li>
                <li>Verifica que esté en el puerto 3000</li>
                <li>Revisa que la variable VITE_API_URL sea correcta</li>
              </ol>
            </div>
            <div className="bg-muted p-4 rounded-lg space-y-2">
              <p className="text-xs font-medium">Comandos para iniciar el backend:</p>
              <code className="block text-xs bg-background p-2 rounded border">
                cd backend<br />
                pnpm start:dev
              </code>
            </div>
            <Button 
              onClick={() => window.location.reload()} 
              className="w-full"
            >
              Reintentar
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card className="max-w-md w-full border-2 border-destructive/50">
          <CardHeader>
            <CardTitle className="text-destructive">Error al cargar juntas</CardTitle>
            <CardDescription>
              {(error as Error).message || 'Ocurrió un error inesperado'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={() => window.location.reload()} 
              className="w-full"
            >
              Reintentar
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header con estadísticas */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold tracking-tight">Juntas de Ahorro</h1>
            <p className="text-muted-foreground mt-2">
              Gestiona y monitorea todas tus juntas de ahorro rotativo
            </p>
          </div>
          {isAdmin && (
            <CreateJuntaDialog 
              open={isCreateDialogOpen} 
              onOpenChange={setIsCreateDialogOpen}
            />
          )}
        </div>

        {/* Estadísticas rápidas */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="border-l-4 border-l-blue-500 bg-gradient-to-br from-blue-50/50 to-transparent dark:from-blue-950/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Juntas Activas</CardTitle>
              <TrendingUp className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.activas}</div>
              <p className="text-xs text-muted-foreground">
                de {stats.total} juntas totales
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500 bg-gradient-to-br from-green-50/50 to-transparent dark:from-green-950/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pozo Total</CardTitle>
              <DollarSign className="h-4 w-4 text-green-600 dark:text-green-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                S/ {stats.montoTotal.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
              </div>
              <p className="text-xs text-muted-foreground">
                Capital acumulado
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-purple-500 bg-gradient-to-br from-purple-50/50 to-transparent dark:from-purple-950/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Juntas</CardTitle>
              <Users className="h-4 w-4 text-purple-600 dark:text-purple-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
              <p className="text-xs text-muted-foreground">
                Juntas registradas
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Filtros y búsqueda */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nombre o descripción..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 h-11"
          />
        </div>
        <div className="flex gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2">
                <Filter className="h-4 w-4" />
                {filterEstado === 'TODAS' ? 'Todos los estados' : filterEstado}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setFilterEstado('TODAS')}>
                Todas
              </DropdownMenuItem>
              {estados.map(estado => (
                <DropdownMenuItem key={estado} onClick={() => setFilterEstado(estado)}>
                  {estado}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Grid de juntas */}
      {filteredJuntas.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="flex flex-col items-center gap-4">
            <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center">
              <FileText className="h-8 w-8 text-muted-foreground" />
            </div>
            <div>
              <h3 className="text-lg font-semibold">No se encontraron juntas</h3>
              <p className="text-sm text-muted-foreground mt-1">
                {searchTerm || filterEstado !== 'TODAS' 
                  ? 'Intenta ajustar los filtros de búsqueda'
                  : 'Crea tu primera junta de ahorro para comenzar'}
              </p>
            </div>
            {!searchTerm && filterEstado === 'TODAS' && isAdmin && (
              <CreateJuntaDialog 
                open={isCreateDialogOpen} 
                onOpenChange={setIsCreateDialogOpen}
              />
            )}
          </div>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredJuntas.map((junta, index) => (
            <JuntaCard key={junta.id_junta} junta={junta} index={index} />
          ))}
        </div>
      )}
    </div>
  )
}

function JuntaCard({ junta, index }: { junta: Junta; index: number }) {
  const getEstadoColor = (estado: EstadoJunta) => {
    switch (estado) {
      case 'ACTIVA':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-green-200 dark:border-green-800'
      case 'FINALIZADA':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-800'
      case 'CANCELADA':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400'
    }
  }

  const getGradient = (index: number) => {
    const gradients = [
      'from-blue-500/10 via-purple-500/5 to-pink-500/10',
      'from-green-500/10 via-emerald-500/5 to-teal-500/10',
      'from-orange-500/10 via-amber-500/5 to-yellow-500/10',
      'from-indigo-500/10 via-blue-500/5 to-cyan-500/10',
      'from-rose-500/10 via-pink-500/5 to-fuchsia-500/10',
      'from-violet-500/10 via-purple-500/5 to-indigo-500/10',
    ]
    return gradients[index % gradients.length]
  }

  return (
    <Card className={cn(
      "group relative overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1",
      "bg-gradient-to-br",
      getGradient(index),
      "border-2 hover:border-primary/50"
    )}>
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-primary/5 to-transparent rounded-bl-full opacity-0 group-hover:opacity-100 transition-opacity" />
      
      <CardHeader className="relative">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-xl font-bold mb-2 line-clamp-2 group-hover:text-primary transition-colors">
              {junta.nombre}
            </CardTitle>
            {junta.descripcion && (
              <CardDescription className="line-clamp-2 text-sm">
                {junta.descripcion}
              </CardDescription>
            )}
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link to={`/juntas/${junta.id_junta}`}>
                  <Eye className="mr-2 h-4 w-4" />
                  Ver detalles
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Edit className="mr-2 h-4 w-4" />
                Editar
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Archive className="mr-2 h-4 w-4" />
                Archivar
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Información principal */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Monto Base</p>
            <p className="text-lg font-semibold">
              {junta.moneda} {junta.monto_base.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Frecuencia</p>
            <p className="text-sm font-medium capitalize">{junta.frecuencia.toLowerCase()}</p>
          </div>
        </div>

        {/* Pozo total destacado */}
        <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
          <p className="text-xs font-medium text-muted-foreground mb-1">Pozo Total</p>
          <p className="text-2xl font-bold text-primary">
            {junta.moneda} {junta.pozo_total.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
          </p>
        </div>

        {/* Footer con estado y fecha */}
        <div className="flex items-center justify-between pt-2 border-t">
          <span className={cn(
            "px-2.5 py-1 rounded-full text-xs font-medium border",
            getEstadoColor(junta.estado)
          )}>
            {junta.estado}
          </span>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Calendar className="h-3 w-3" />
            <span>{new Date(junta.fecha_inicio).toLocaleDateString('es-PE', { 
              day: '2-digit', 
              month: 'short' 
            })}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function CreateJuntaDialog({ 
  open, 
  onOpenChange 
}: { 
  open: boolean
  onOpenChange: (open: boolean) => void 
}) {
  const [formData, setFormData] = useState({
    nombre: '',
    monto_base: '',
    moneda: 'PEN' as 'PEN' | 'USD',
    frecuencia: 'MENSUAL' as 'SEMANAL' | 'QUINCENAL' | 'MENSUAL',
    fecha_inicio: new Date().toISOString().split('T')[0],
    estado: 'ACTIVA' as 'ACTIVA' | 'FINALIZADA' | 'CANCELADA',
    descripcion: '',
  })
  const { toast } = useToast()
  const queryClient = useQueryClient()

  const createMutation = useMutation({
    mutationFn: () => juntasService.create({
      nombre: formData.nombre,
      monto_base: parseFloat(formData.monto_base),
      moneda: formData.moneda,
      frecuencia: formData.frecuencia,
      fecha_inicio: formData.fecha_inicio,
      estado: formData.estado,
      descripcion: formData.descripcion || undefined,
    }),
    onSuccess: () => {
      toast({
        title: 'Junta creada',
        description: 'La junta ha sido creada exitosamente',
      })
      queryClient.invalidateQueries({ queryKey: ['juntas'] })
      onOpenChange(false)
      // Reset form
      setFormData({
        nombre: '',
        monto_base: '',
        moneda: 'PEN',
        frecuencia: 'MENSUAL',
        fecha_inicio: new Date().toISOString().split('T')[0],
        estado: 'ACTIVA',
        descripcion: '',
      })
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error.response?.data?.message || error.message || 'Error al crear la junta',
        variant: 'destructive',
      })
    },
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button size="lg" className="shadow-lg hover:shadow-xl transition-shadow">
          <Plus className="mr-2 h-5 w-5" />
          Nueva Junta
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Crear Nueva Junta</DialogTitle>
          <DialogDescription>
            Completa los datos para crear una nueva junta de ahorro rotativo
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="nombre">Nombre de la Junta *</Label>
            <Input
              id="nombre"
              placeholder="Ej: Junta de Ahorro Navideña"
              value={formData.nombre}
              onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="monto_base">Monto Base *</Label>
              <Input
                id="monto_base"
                type="number"
                step="0.01"
                min="0"
                placeholder="100"
                value={formData.monto_base}
                onChange={(e) => setFormData({ ...formData, monto_base: e.target.value })}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="moneda">Moneda *</Label>
              <Select
                value={formData.moneda}
                onValueChange={(value: 'PEN' | 'USD') => setFormData({ ...formData, moneda: value })}
              >
                <SelectTrigger id="moneda">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PEN">PEN (Soles)</SelectItem>
                  <SelectItem value="USD">USD (Dólares)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="frecuencia">Frecuencia *</Label>
              <Select
                value={formData.frecuencia}
                onValueChange={(value: 'SEMANAL' | 'QUINCENAL' | 'MENSUAL') => 
                  setFormData({ ...formData, frecuencia: value })
                }
              >
                <SelectTrigger id="frecuencia">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="SEMANAL">Semanal</SelectItem>
                  <SelectItem value="QUINCENAL">Quincenal</SelectItem>
                  <SelectItem value="MENSUAL">Mensual</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="fecha_inicio">Fecha de Inicio *</Label>
              <Input
                id="fecha_inicio"
                type="date"
                value={formData.fecha_inicio}
                onChange={(e) => setFormData({ ...formData, fecha_inicio: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="estado">Estado *</Label>
            <Select
              value={formData.estado}
              onValueChange={(value: 'ACTIVA' | 'FINALIZADA' | 'CANCELADA') => 
                setFormData({ ...formData, estado: value })
              }
            >
              <SelectTrigger id="estado">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ACTIVA">Activa</SelectItem>
                <SelectItem value="FINALIZADA">Finalizada</SelectItem>
                <SelectItem value="CANCELADA">Cancelada</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="descripcion">Descripción</Label>
            <Input
              id="descripcion"
              placeholder="Información adicional sobre la junta (opcional)"
              value={formData.descripcion}
              onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button 
            onClick={() => createMutation.mutate()} 
            disabled={createMutation.isPending || !formData.nombre || !formData.monto_base}
          >
            {createMutation.isPending ? 'Creando...' : 'Crear Junta'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
