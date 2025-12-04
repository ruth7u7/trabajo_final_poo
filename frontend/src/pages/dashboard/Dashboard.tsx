import { useState, useEffect, useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { juntasService } from '@/services/juntasService'
import { participantesService } from '@/services/participantesService'
import { rondasService } from '@/services/rondasService'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { FileText, Users, DollarSign, Calendar, X, Sparkles, TrendingUp, Clock, CheckCircle2, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

export default function Dashboard() {
  const { usuario, isAdmin } = useAuth()
  const [showWelcome, setShowWelcome] = useState(false)

  const { data: juntas, isLoading: loadingJuntas } = useQuery({
    queryKey: ['juntas'],
    queryFn: () => juntasService.getAll(),
  })

  const { data: participantes } = useQuery({
    queryKey: ['participantes-dashboard'],
    queryFn: async () => {
      if (!juntas) return []
      const allParticipants = await Promise.all(
        juntas.map(junta => participantesService.getByJunta(junta.id_junta))
      )
      return allParticipants.flat()
    },
    enabled: !!juntas,
  })

  const { data: rondas } = useQuery({
    queryKey: ['rondas-dashboard'],
    queryFn: async () => {
      if (!juntas) return []
      const allRondas = await Promise.all(
        juntas.map(junta => rondasService.getByJunta(junta.id_junta))
      )
      return allRondas.flat()
    },
    enabled: !!juntas,
  })

  // Verificar si se debe mostrar el mensaje de bienvenida
  useEffect(() => {
    const shouldShow = sessionStorage.getItem('showWelcome') === 'true'
    if (shouldShow) {
      setShowWelcome(true)
      sessionStorage.removeItem('showWelcome')
    }
  }, [])

  const handleCloseWelcome = () => {
    setShowWelcome(false)
  }

  const stats = useMemo(() => {
    const totalJuntas = juntas?.length || 0
    const juntasActivas = juntas?.filter(j => j.estado === 'ACTIVA').length || 0
    const totalParticipantes = participantes?.length || 0
    const montoTotal = juntas?.reduce((acc, j) => acc + (j.pozo_total || 0), 0) || 0
    
    // Próximas rondas (este mes)
    const now = new Date()
    const currentMonth = now.getMonth()
    const currentYear = now.getFullYear()
    const proximasRondas = rondas?.filter(r => {
      if (!r.fecha_ronda) return false
      const fechaRonda = new Date(r.fecha_ronda)
      return fechaRonda.getMonth() === currentMonth &&
             fechaRonda.getFullYear() === currentYear &&
             r.estado === 'PENDIENTE'
    }).length || 0

    return {
      totalJuntas,
      juntasActivas,
      totalParticipantes,
      montoTotal,
      proximasRondas,
    }
  }, [juntas, participantes, rondas])

  // Juntas recientes (últimas 3)
  const juntasRecientes = useMemo(() => {
    if (!juntas) return []
    return [...juntas]
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 3)
  }, [juntas])

  // Rondas pendientes próximas
  const rondasPendientes = useMemo(() => {
    if (!rondas) return []
    return [...rondas]
      .filter(r => r.estado === 'PENDIENTE' && r.fecha_ronda)
      .sort((a, b) => new Date(a.fecha_ronda).getTime() - new Date(b.fecha_ronda).getTime())
      .slice(0, 5)
  }, [rondas])

  if (loadingJuntas) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Cargando dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Mensaje de Bienvenida */}
      {showWelcome && usuario && (
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border border-primary/20 p-4 sm:p-6 shadow-lg animate-in fade-in slide-in-from-top-4 duration-500">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3 sm:gap-4 flex-1">
              <div className="rounded-full bg-primary/20 p-2 sm:p-3 flex-shrink-0">
                <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent mb-1">
                  ¡Bienvenid@, {usuario.nombre_completo}!
                </h2>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Estamos contentos de tenerte de vuelta. Aquí tienes un resumen de tu sistema de juntas de ahorro.
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleCloseWelcome}
              className="flex-shrink-0 h-8 w-8 rounded-full hover:bg-primary/10"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Header */}
      <div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-2">
          Resumen general del sistema de juntas de ahorro
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-blue-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Juntas</CardTitle>
            <FileText className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalJuntas}</div>
            <p className="text-xs text-muted-foreground">
              {stats.juntasActivas} activas
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Participantes</CardTitle>
            <Users className="h-4 w-4 text-green-600 dark:text-green-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalParticipantes}</div>
            <p className="text-xs text-muted-foreground">
              Total registrados
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monto Total</CardTitle>
            <DollarSign className="h-4 w-4 text-purple-600 dark:text-purple-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              S/ {stats.montoTotal.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-muted-foreground">
              En circulación
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-amber-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Próximas Rondas</CardTitle>
            <Calendar className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.proximasRondas}</div>
            <p className="text-xs text-muted-foreground">
              Este mes
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Contenido Principal */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Juntas Recientes */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Juntas Recientes</CardTitle>
              <CardDescription>
                Últimas juntas creadas
              </CardDescription>
            </div>
            <Link to="/juntas">
              <Button variant="ghost" size="sm">
                Ver todas
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {juntasRecientes.length > 0 ? (
              <div className="space-y-3">
                {juntasRecientes.map((junta) => (
                  <Link
                    key={junta.id_junta}
                    to={`/juntas/${junta.id_junta}`}
                    className="block p-3 border rounded-lg hover:bg-accent/50 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{junta.nombre}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge
                            variant="outline"
                            className={cn(
                              'text-xs',
                              junta.estado === 'ACTIVA'
                                ? 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-400'
                                : 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-900/30 dark:text-gray-400'
                            )}
                          >
                            {junta.estado}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {junta.moneda} {junta.pozo_total.toFixed(2)}
                          </span>
                        </div>
                      </div>
                      <TrendingUp className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-sm text-muted-foreground">No hay juntas registradas</p>
                {isAdmin && (
                  <Link to="/juntas">
                    <Button variant="outline" size="sm" className="mt-4">
                      Crear primera junta
                    </Button>
                  </Link>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Próximas Rondas */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Próximas Rondas</CardTitle>
              <CardDescription>
                Rondas pendientes próximas
              </CardDescription>
            </div>
            <Link to="/rondas">
              <Button variant="ghost" size="sm">
                Ver todas
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {rondasPendientes.length > 0 ? (
              <div className="space-y-3">
                {rondasPendientes.map((ronda) => (
                  <div
                    key={ronda.id_ronda}
                    className="p-3 border rounded-lg hover:bg-accent/50 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <RotateCcw className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                          <p className="font-medium">
                            Ronda {ronda.numero_ronda}
                          </p>
                        </div>
                        <p className="text-sm text-muted-foreground truncate">
                          {ronda.participante?.usuario?.nombre_completo || 'N/A'}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="text-xs text-muted-foreground inline-flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {ronda.fecha_ronda && new Date(ronda.fecha_ronda).toLocaleDateString('es-PE')}
                          </span>
                          <Badge
                            variant="outline"
                            className="text-xs bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400"
                          >
                            <Clock className="h-3 w-3 mr-1" />
                            {ronda.estado}
                          </Badge>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-sm font-semibold">
                          {ronda.junta?.moneda || 'PEN'} {ronda.junta?.pozo_total?.toFixed(2) || '0.00'}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <RotateCcw className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-sm text-muted-foreground">No hay rondas pendientes próximas</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Acciones Rápidas (solo ADMIN) */}
      {isAdmin && (
        <Card>
          <CardHeader>
            <CardTitle>Acciones Rápidas</CardTitle>
            <CardDescription>
              Accesos directos a las funciones más utilizadas
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Link to="/juntas">
                <Button variant="outline" className="w-full h-auto flex-col gap-2 py-4">
                  <FileText className="h-5 w-5" />
                  <span className="text-xs">Nueva Junta</span>
                </Button>
              </Link>
              <Link to="/participantes">
                <Button variant="outline" className="w-full h-auto flex-col gap-2 py-4">
                  <Users className="h-5 w-5" />
                  <span className="text-xs">Agregar Participante</span>
                </Button>
              </Link>
              <Link to="/rondas">
                <Button variant="outline" className="w-full h-auto flex-col gap-2 py-4">
                  <RotateCcw className="h-5 w-5" />
                  <span className="text-xs">Gestionar Rondas</span>
                </Button>
              </Link>
              <Link to="/pagos">
                <Button variant="outline" className="w-full h-auto flex-col gap-2 py-4">
                  <DollarSign className="h-5 w-5" />
                  <span className="text-xs">Registrar Pago</span>
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
