import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useAuth } from '@/contexts/AuthContext'
import { juntasService } from '@/services/juntasService'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { FileText, Users, DollarSign, Calendar, X, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function Dashboard() {
  const { usuario } = useAuth()
  const [showWelcome, setShowWelcome] = useState(false)
  const { data: juntas, isLoading } = useQuery({
    queryKey: ['juntas'],
    queryFn: () => juntasService.getAll(),
  })

  // Verificar si se debe mostrar el mensaje de bienvenida
  useEffect(() => {
    const shouldShow = sessionStorage.getItem('showWelcome') === 'true'
    if (shouldShow) {
      setShowWelcome(true)
      // Remover la bandera después de mostrarlo
      sessionStorage.removeItem('showWelcome')
    }
  }, [])

  const handleCloseWelcome = () => {
    setShowWelcome(false)
  }

  if (isLoading) {
    return <div className="text-center">Cargando...</div>
  }

  const totalJuntas = juntas?.length || 0
  const juntasActivas = juntas?.filter(j => j.estado === 'ACTIVA').length || 0

  return (
    <div className="space-y-6">
      {/* Mensaje de Bienvenida */}
      {showWelcome && usuario && (
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border border-primary/20 p-6 shadow-lg animate-in fade-in slide-in-from-top-4 duration-500">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-4 flex-1">
              <div className="rounded-full bg-primary/20 p-3 flex-shrink-0">
                <Sparkles className="w-6 h-6 text-primary" />
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent mb-1">
                  ¡Bienvenid@, {usuario.nombre_completo}!
                </h2>
                <p className="text-muted-foreground">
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

      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">
          Resumen general del sistema de juntas de ahorro
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Juntas</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalJuntas}</div>
            <p className="text-xs text-muted-foreground">
              {juntasActivas} activas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Participantes</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">-</div>
            <p className="text-xs text-muted-foreground">
              Total registrados
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monto Total</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">-</div>
            <p className="text-xs text-muted-foreground">
              En circulación
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Próximas Rondas</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">-</div>
            <p className="text-xs text-muted-foreground">
              Este mes
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

