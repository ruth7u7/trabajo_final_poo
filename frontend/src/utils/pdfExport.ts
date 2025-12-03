import jsPDF from 'jspdf'
import type { Participante, Junta } from '@/types'

interface CobroInfo {
  participante: Participante
  junta: Junta
  fechaCobro: string
  monto: number
  estado: 'PENDIENTE' | 'COBRADO'
}

export function exportarCalendarioPDF(
  eventos: CobroInfo[],
  titulo: string = 'Informe de Calendario de Cobros'
) {
  const doc = new jsPDF()
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const margin = 20
  const startY = margin
  let currentY = startY

  // Colores
  const primaryColor = [41, 128, 185] // Azul
  const successColor = [39, 174, 96] // Verde
  const dangerColor = [231, 76, 60] // Rojo
  const grayColor = [127, 140, 141] // Gris

  // ============================================
  // HEADER
  // ============================================
  doc.setFillColor(...primaryColor)
  doc.rect(0, 0, pageWidth, 50, 'F')
  
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(24)
  doc.setFont('helvetica', 'bold')
  doc.text('ROSCA Manager', margin, 25)
  
  doc.setFontSize(14)
  doc.setFont('helvetica', 'normal')
  doc.text('Sistema de Gestión de Juntas de Ahorro', margin, 35)
  
  doc.setFontSize(12)
  doc.text(titulo, margin, 45)

  currentY = 60

  // ============================================
  // INFORMACIÓN DEL REPORTE
  // ============================================
  doc.setTextColor(...grayColor)
  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  const fechaGeneracion = new Date().toLocaleDateString('es-PE', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
  doc.text(`Generado el: ${fechaGeneracion}`, pageWidth - margin, currentY, { align: 'right' })
  
  currentY += 15

  // ============================================
  // ESTADÍSTICAS
  // ============================================
  const total = eventos.length
  const cobrados = eventos.filter(e => e.estado === 'COBRADO').length
  const pendientes = total - cobrados
  const montoTotal = eventos.reduce((acc, e) => acc + e.monto, 0)

  doc.setFillColor(240, 240, 240)
  doc.roundedRect(margin, currentY, pageWidth - 2 * margin, 30, 3, 3, 'F')
  
  doc.setTextColor(0, 0, 0)
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.text('Resumen Ejecutivo', margin + 5, currentY + 10)
  
  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.text(`Total de cobros: ${total}`, margin + 5, currentY + 18)
  doc.text(`Cobrados: ${cobrados}`, margin + 5, currentY + 25)
  
  doc.setTextColor(...dangerColor)
  doc.text(`Pendientes: ${pendientes}`, margin + 70, currentY + 18)
  
  doc.setTextColor(0, 0, 0)
  doc.setFont('helvetica', 'bold')
  doc.text(`Monto Total: S/ ${montoTotal.toLocaleString('es-PE', { minimumFractionDigits: 2 })}`, margin + 70, currentY + 25)

  currentY += 40

  // ============================================
  // TABLA DE COBROS
  // ============================================
  doc.setFontSize(14)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(0, 0, 0)
  doc.text('Lista de Cobros Programados', margin, currentY)
  currentY += 10

  // Encabezados de tabla
  const tableTop = currentY
  const colWidths = {
    fecha: 30,
    participante: 60,
    junta: 50,
    monto: 30,
    estado: 30
  }
  const colPositions = {
    fecha: margin,
    participante: margin + colWidths.fecha,
    junta: margin + colWidths.fecha + colWidths.participante,
    monto: margin + colWidths.fecha + colWidths.participante + colWidths.junta,
    estado: margin + colWidths.fecha + colWidths.participante + colWidths.junta + colWidths.monto
  }

  // Fondo del encabezado
  doc.setFillColor(...primaryColor)
  doc.rect(margin, currentY, pageWidth - 2 * margin, 10, 'F')
  
  // Texto del encabezado
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(10)
  doc.setFont('helvetica', 'bold')
  doc.text('Fecha', colPositions.fecha + 2, currentY + 7)
  doc.text('Participante', colPositions.participante + 2, currentY + 7)
  doc.text('Junta', colPositions.junta + 2, currentY + 7)
  doc.text('Monto', colPositions.monto + 2, currentY + 7)
  doc.text('Estado', colPositions.estado + 2, currentY + 7)

  currentY += 10

  // Filas de datos
  eventos
    .sort((a, b) => new Date(a.fechaCobro).getTime() - new Date(b.fechaCobro).getTime())
    .forEach((evento, index) => {
      // Verificar si necesitamos una nueva página
      if (currentY > pageHeight - 40) {
        doc.addPage()
        currentY = margin
        
        // Redibujar encabezado de tabla
        doc.setFillColor(...primaryColor)
        doc.rect(margin, currentY, pageWidth - 2 * margin, 10, 'F')
        doc.setTextColor(255, 255, 255)
        doc.setFont('helvetica', 'bold')
        doc.text('Fecha', colPositions.fecha + 2, currentY + 7)
        doc.text('Participante', colPositions.participante + 2, currentY + 7)
        doc.text('Junta', colPositions.junta + 2, currentY + 7)
        doc.text('Monto', colPositions.monto + 2, currentY + 7)
        doc.text('Estado', colPositions.estado + 2, currentY + 7)
        currentY += 10
      }

      // Fondo alternado para filas
      if (index % 2 === 0) {
        doc.setFillColor(250, 250, 250)
        doc.rect(margin, currentY, pageWidth - 2 * margin, 8, 'F')
      }

      // Datos de la fila
      doc.setTextColor(0, 0, 0)
      doc.setFontSize(9)
      doc.setFont('helvetica', 'normal')
      
      // Fecha
      const fecha = new Date(evento.fechaCobro).toLocaleDateString('es-PE', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      })
      doc.text(fecha, colPositions.fecha + 2, currentY + 6)
      
      // Participante
      const nombreParticipante = evento.participante.usuario?.nombre_completo || 'N/A'
      doc.text(nombreParticipante.substring(0, 25), colPositions.participante + 2, currentY + 6)
      
      // Junta
      const nombreJunta = evento.junta?.nombre || 'N/A'
      doc.text(nombreJunta.substring(0, 20), colPositions.junta + 2, currentY + 6)
      
      // Monto
      const montoTexto = `S/ ${evento.monto.toLocaleString('es-PE', { minimumFractionDigits: 2 })}`
      doc.text(montoTexto, colPositions.monto + 2, currentY + 6)
      
      // Estado
      if (evento.estado === 'COBRADO') {
        doc.setTextColor(...successColor)
        doc.setFont('helvetica', 'bold')
        doc.text('✓ Cobrado', colPositions.estado + 2, currentY + 6)
      } else {
        doc.setTextColor(...dangerColor)
        doc.setFont('helvetica', 'bold')
        doc.text('Pendiente', colPositions.estado + 2, currentY + 6)
      }

      currentY += 8
    })

  // Línea final
  doc.setDrawColor(200, 200, 200)
  doc.line(margin, currentY, pageWidth - margin, currentY)
  currentY += 5

  // ============================================
  // FOOTER
  // ============================================
  const totalPages = doc.getNumberOfPages()
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.setTextColor(...grayColor)
    doc.setFont('helvetica', 'normal')
    doc.text(
      `Página ${i} de ${totalPages}`,
      pageWidth / 2,
      pageHeight - 10,
      { align: 'center' }
    )
    doc.text(
      'ROSCA Manager - Sistema de Gestión de Juntas de Ahorro',
      pageWidth / 2,
      pageHeight - 5,
      { align: 'center' }
    )
  }

  // Guardar PDF
  const fileName = `Calendario_Cobros_${new Date().toISOString().split('T')[0]}.pdf`
  doc.save(fileName)
}

