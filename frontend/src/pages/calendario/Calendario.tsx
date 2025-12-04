import { useState, useMemo, useRef, useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import esLocale from '@fullcalendar/core/locales/es'
import { participantesService } from '@/services/participantesService'
import { juntasService } from '@/services/juntasService'
import { rondasService } from '@/services/rondasService'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Calendar as CalendarIcon, Download, RefreshCw } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useToast } from '@/components/ui/use-toast'
import type { Participante, Junta, Ronda } from '@/types'
import { exportarCalendarioPDF } from '@/utils/pdfExport'
import type { EventInput } from '@fullcalendar/core'

export default function Calendario() {
  const [selectedJunta, setSelectedJunta] = useState<number | 'all'>('all')
  const [viewMode, setViewMode] = useState<'dayGridMonth' | 'timeGridWeek' | 'timeGridDay'>('dayGridMonth')
  const calendarRef = useRef<FullCalendar>(null)
  const queryClient = useQueryClient()
  const { toast } = useToast()

  // Obtener juntas
  const { data: juntas } = useQuery({
    queryKey: ['juntas'],
    queryFn: () => juntasService.getAll(),
  })

  // Obtener participantes con fechas de cobro
  const { data: participantes, isLoading } = useQuery({
    queryKey: ['participantes-calendario', selectedJunta],
    queryFn: async () => {
      if (selectedJunta === 'all' || !selectedJunta) {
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

  // Obtener rondas para fechas más precisas
  const { data: rondas } = useQuery({
    queryKey: ['rondas-calendario', selectedJunta],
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

  // Generar eventos del calendario desde rondas (fuente principal)
  // Las rondas contienen todas las fechas de cobro, incluyendo múltiples fechas por participante
  const calendarEvents = useMemo(() => {
    const events: EventInput[] = []
    const eventosMap = new Map<string, EventInput>()
    
    // Priorizar eventos desde rondas (más preciso, incluye todas las fechas)
    if (rondas && rondas.length > 0) {
      rondas.forEach(ronda => {
        if (ronda.fecha_ronda && ronda.participante && ronda.junta) {
          const participante = ronda.participante
          const junta = ronda.junta
          const monto = junta.pozo_total || ((junta.monto_base || 0) * (junta.total_numeros || 0))
          
          // Usar id único basado en ronda para evitar duplicados
          const eventId = `ronda-${ronda.id_ronda}`
          
          eventosMap.set(eventId, {
            id: eventId,
            title: `${participante.usuario?.nombre_completo || 'Participante'}`,
            date: ronda.fecha_ronda,
            backgroundColor: ronda.estado === 'COMPLETADA' ? '#10b981' : '#ef4444',
            borderColor: ronda.estado === 'COMPLETADA' ? '#059669' : '#dc2626',
            extendedProps: {
              tipo: 'cobro',
              ronda: ronda,
              participante: participante,
              junta: junta,
              monto: monto,
              estado: ronda.estado === 'COMPLETADA' ? 'COBRADO' : 'PENDIENTE',
            },
          })
        }
      })
    } else if (participantes) {
      // Si no hay rondas, usar fechas de cobro de participantes como fallback
      participantes
        .filter(p => p.fecha_cobro)
        .forEach(p => {
          const monto = (p.junta?.monto_base || 0) * (p.junta?.total_numeros || p.cantidad_numeros || 1)
          const eventId = `participante-${p.id_participante}`
          
          eventosMap.set(eventId, {
            id: eventId,
            title: `${p.usuario?.nombre_completo || 'Participante'}`,
            date: p.fecha_cobro!,
            backgroundColor: p.ha_cobrado ? '#10b981' : '#ef4444',
            borderColor: p.ha_cobrado ? '#059669' : '#dc2626',
            extendedProps: {
              tipo: 'cobro',
              participante: p,
              junta: p.junta,
              monto: monto,
              estado: p.ha_cobrado ? 'COBRADO' : 'PENDIENTE',
            },
          })
        })
    }

    return Array.from(eventosMap.values())
  }, [participantes, rondas])

  // Cambiar vista del calendario cuando cambia viewMode
  useEffect(() => {
    if (calendarRef.current) {
      const calendarApi = calendarRef.current.getApi()
      calendarApi.changeView(viewMode)
    }
  }, [viewMode])

  // Estadísticas del mes actual
  const currentMonthStats = useMemo(() => {
    const now = new Date()
    const currentMonth = now.getMonth()
    const currentYear = now.getFullYear()
    
    const monthEvents = calendarEvents.filter(event => {
      const eventDate = new Date(event.date as string)
      return eventDate.getMonth() === currentMonth && 
             eventDate.getFullYear() === currentYear
    })
    
    const cobrados = monthEvents.filter(e => e.extendedProps?.estado === 'COBRADO').length
    const pendientes = monthEvents.length - cobrados
    
    return {
      total: monthEvents.length,
      cobrados,
      pendientes,
    }
  }, [calendarEvents])

  // Función para exportar a PDF
  const handleExportPDF = () => {
    try {
      const eventosParaPDF = calendarEvents.map(event => ({
        participante: event.extendedProps?.participante as Participante,
        junta: event.extendedProps?.junta as Junta,
        fechaCobro: event.date as string,
        monto: event.extendedProps?.monto || 0,
        estado: (event.extendedProps?.estado || 'PENDIENTE') as 'PENDIENTE' | 'COBRADO',
      }))

      const titulo = selectedJunta === 'all' 
        ? 'Calendario de Cobros - Todas las Juntas'
        : `Calendario de Cobros - ${juntas?.find(j => j.id_junta === selectedJunta)?.nombre || 'Junta Seleccionada'}`

      exportarCalendarioPDF(eventosParaPDF, titulo)
      
      toast({
        title: 'PDF generado',
        description: 'El informe se ha descargado correctamente',
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: 'No se pudo generar el PDF',
        variant: 'destructive',
      })
    }
  }

  // Función para refrescar datos
  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ['participantes-calendario'] })
    queryClient.invalidateQueries({ queryKey: ['rondas-calendario'] })
    queryClient.invalidateQueries({ queryKey: ['juntas'] })
    toast({
      title: 'Datos actualizados',
      description: 'El calendario se ha actualizado',
    })
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Cargando calendario...</p>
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
            <h1 className="text-4xl font-bold tracking-tight">Calendario de Cobros</h1>
            <p className="text-muted-foreground mt-2">
              Visualiza y gestiona las fechas de cobro de los participantes
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleExportPDF}>
              <Download className="mr-2 h-4 w-4" />
              Exportar PDF
            </Button>
            <Button variant="outline" size="sm" onClick={handleRefresh}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Actualizar
            </Button>
          </div>
        </div>

        {/* Estadísticas del mes */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="border-l-4 border-l-blue-500 bg-gradient-to-br from-blue-50/50 to-transparent dark:from-blue-950/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Cobros del Mes</CardTitle>
              <CalendarIcon className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{currentMonthStats.total}</div>
              <p className="text-xs text-muted-foreground">
                Fechas programadas
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500 bg-gradient-to-br from-green-50/50 to-transparent dark:from-green-950/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Cobrados</CardTitle>
              <div className="h-4 w-4 rounded-full bg-green-500"></div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{currentMonthStats.cobrados}</div>
              <p className="text-xs text-muted-foreground">
                Completados
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-red-500 bg-gradient-to-br from-red-50/50 to-transparent dark:from-red-950/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pendientes</CardTitle>
              <div className="h-4 w-4 rounded-full bg-red-500"></div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{currentMonthStats.pendientes}</div>
              <p className="text-xs text-muted-foreground">
                Por cobrar
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Filtros */}
      <div className="flex flex-col sm:flex-row gap-4">
        <Select
          value={selectedJunta === 'all' ? 'all' : selectedJunta.toString()}
          onValueChange={(value) => setSelectedJunta(value === 'all' ? 'all' : parseInt(value))}
        >
          <SelectTrigger className="w-full sm:w-[250px]">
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
        <div className="flex gap-2">
          <Button
            variant={viewMode === 'dayGridMonth' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('dayGridMonth')}
          >
            Mes
          </Button>
          <Button
            variant={viewMode === 'timeGridWeek' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('timeGridWeek')}
          >
            Semana
          </Button>
          <Button
            variant={viewMode === 'timeGridDay' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('timeGridDay')}
          >
            Día
          </Button>
        </div>
      </div>

      {/* Calendario */}
      <Card>
        <CardHeader>
          <CardTitle>Calendario</CardTitle>
          <CardDescription>
            Vista {viewMode === 'dayGridMonth' ? 'mensual' : viewMode === 'timeGridWeek' ? 'semanal' : 'diaria'} de fechas de cobro
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="calendar-container">
            <FullCalendar
              ref={calendarRef}
              plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
              initialView={viewMode}
              events={calendarEvents}
              headerToolbar={{
                left: 'prev,next today',
                center: 'title',
                right: 'dayGridMonth,timeGridWeek,timeGridDay'
              }}
              locale={esLocale}
              firstDay={1}
              height="auto"
              eventDisplay="block"
              eventTextColor="#ffffff"
              eventClassNames="cursor-pointer"
              eventClick={(info) => {
                const evento = info.event
                const participante = evento.extendedProps?.participante
                const junta = evento.extendedProps?.junta
                const monto = evento.extendedProps?.monto || 0
                const estado = evento.extendedProps?.estado || 'PENDIENTE'
                
                toast({
                  title: participante?.usuario?.nombre_completo || 'Evento',
                  description: `${junta?.nombre || ''} - Monto: S/ ${monto.toLocaleString('es-PE', { minimumFractionDigits: 2 })} - ${estado}`,
                })
              }}
              dayMaxEvents={3}
              moreLinkClick="popover"
              buttonText={{
                today: 'Hoy',
                month: 'Mes',
                week: 'Semana',
                day: 'Día'
              }}
              className="fc-custom"
            />
          </div>
        </CardContent>
      </Card>

      {/* Lista de próximos eventos */}
      <Card>
        <CardHeader>
          <CardTitle>Próximos Cobros</CardTitle>
          <CardDescription>
            Fechas de cobro programadas
          </CardDescription>
        </CardHeader>
        <CardContent>
          {calendarEvents.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No hay fechas de cobro programadas
            </div>
          ) : (
            <div className="space-y-3">
              {calendarEvents
                .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
                .slice(0, 10)
                .map(event => (
                  <div
                    key={event.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: event.backgroundColor as string || '#ef4444' }}
                      />
                      <div>
                        <p className="font-medium">{event.extendedProps?.participante?.usuario?.nombre_completo || 'Participante'}</p>
                        <p className="text-sm text-muted-foreground">{event.extendedProps?.junta?.nombre || 'Junta'}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">
                        {new Date(event.date as string).toLocaleDateString('es-PE', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {event.extendedProps?.estado === 'COBRADO' ? 'Cobrado' : 'Pendiente'}
                      </p>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
