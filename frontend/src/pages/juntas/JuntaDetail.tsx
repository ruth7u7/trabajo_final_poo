import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { juntasService } from '@/services/juntasService'
import { participantesService } from '@/services/participantesService'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function JuntaDetail() {
  const { id } = useParams<{ id: string }>()
  const juntaId = id ? parseInt(id) : 0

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

  if (loadingJunta || loadingParticipantes) {
    return <div className="text-center">Cargando...</div>
  }

  if (!junta) {
    return <div className="text-center">Junta no encontrada</div>
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{junta.nombre}</h1>
        <p className="text-muted-foreground">
          Detalles y gestión de la junta de ahorro
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Información General</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div>
              <span className="text-sm font-medium">Monto Base:</span>
              <span className="ml-2">{junta.moneda} {junta.monto_base.toFixed(2)}</span>
            </div>
            <div>
              <span className="text-sm font-medium">Frecuencia:</span>
              <span className="ml-2 capitalize">{junta.frecuencia.toLowerCase()}</span>
            </div>
            <div>
              <span className="text-sm font-medium">Fecha de Inicio:</span>
              <span className="ml-2">{new Date(junta.fecha_inicio).toLocaleDateString()}</span>
            </div>
            <div>
              <span className="text-sm font-medium">Estado:</span>
              <span className={`ml-2 ${junta.estado === 'ACTIVA' ? 'text-green-600' : 'text-gray-500'}`}>
                {junta.estado}
              </span>
            </div>
            <div>
              <span className="text-sm font-medium">Total Números:</span>
              <span className="ml-2">{junta.total_numeros}</span>
            </div>
            <div>
              <span className="text-sm font-medium">Pozo Total:</span>
              <span className="ml-2">{junta.moneda} {junta.pozo_total.toFixed(2)}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Participantes</CardTitle>
            <CardDescription>
              {participantes?.length || 0} participantes registrados
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {participantes?.map((participante) => (
                <div key={participante.id_participante} className="flex items-center justify-between p-2 border rounded">
                  <span>{participante.usuario?.nombre_completo || 'Sin nombre'}</span>
                  <span className="text-sm text-muted-foreground">
                    {participante.cantidad_numeros} número(s) - {participante.aporte_por_fecha?.toFixed(2) || '0.00'} {junta.moneda}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

