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
  const doc = new jsPDF('landscape', 'mm', 'a4')
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const margin = 15
  const startY = margin
  let currentY = startY

  // Colores mejorados
  const primaryColor = [41, 128, 185] // Azul principal
  const successColor = [39, 174, 96] // Verde
  const dangerColor = [231, 76, 60] // Rojo
  const warningColor = [241, 196, 15] // Amarillo
  const grayColor = [127, 140, 141] // Gris
  const lightGray = [236, 240, 241] // Gris claro

  // ============================================
  // HEADER MEJORADO
  // ============================================
  doc.setFillColor(...primaryColor)
  doc.rect(0, 0, pageWidth, 45, 'F')
  
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(28)
  doc.setFont('helvetica', 'bold')
  doc.text('ROSCA Manager', margin, 20)
  
  doc.setFontSize(12)
  doc.setFont('helvetica', 'normal')
  doc.text('Sistema de Gestión de Juntas de Ahorro', margin, 28)
  
  doc.setFontSize(14)
  doc.setFont('helvetica', 'bold')
  doc.text(titulo, margin, 38)

  // Fecha de generación en el header
  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  const fechaGeneracion = new Date().toLocaleDateString('es-PE', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
  doc.text(`Generado: ${fechaGeneracion}`, pageWidth - margin, 38, { align: 'right' })

  currentY = 55

  // ============================================
  // ESTADÍSTICAS MEJORADAS
  // ============================================
  const total = eventos.length
  const cobrados = eventos.filter(e => e.estado === 'COBRADO').length
  const pendientes = total - cobrados
  const montoTotal = eventos.reduce((acc, e) => acc + e.monto, 0)
  const montoCobrado = eventos
    .filter(e => e.estado === 'COBRADO')
    .reduce((acc, e) => acc + e.monto, 0)

  // Card de estadísticas con mejor diseño
  const statsCardHeight = 35
  doc.setFillColor(250, 250, 250)
  doc.roundedRect(margin, currentY, pageWidth - 2 * margin, statsCardHeight, 5, 5, 'F')
  
  // Borde superior con color
  doc.setFillColor(...primaryColor)
  doc.roundedRect(margin, currentY, pageWidth - 2 * margin, 5, 5, 5, 'F')
  
  doc.setTextColor(0, 0, 0)
  doc.setFontSize(13)
  doc.setFont('helvetica', 'bold')
  doc.text('Resumen Ejecutivo', margin + 8, currentY + 12)
  
  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  
  // Estadísticas en columnas
  const col1X = margin + 8
  const col2X = margin + 70
  const col3X = margin + 130
  const col4X = margin + 190
  
  // Columna 1: Total
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.setTextColor(...primaryColor)
  doc.text('Total de Cobros', col1X, currentY + 20)
  doc.setFontSize(14)
  doc.setTextColor(0, 0, 0)
  doc.text(total.toString(), col1X, currentY + 28)
  
  // Columna 2: Cobrados
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.setTextColor(...successColor)
  doc.text('Cobrados', col2X, currentY + 20)
  doc.setFontSize(14)
  doc.setTextColor(0, 0, 0)
  doc.text(cobrados.toString(), col2X, currentY + 28)
  
  // Columna 3: Pendientes
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.setTextColor(...dangerColor)
  doc.text('Pendientes', col3X, currentY + 20)
  doc.setFontSize(14)
  doc.setTextColor(0, 0, 0)
  doc.text(pendientes.toString(), col3X, currentY + 28)
  
  // Columna 4: Monto Total
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.setTextColor(...primaryColor)
  doc.text('Monto Total', col4X, currentY + 20)
  doc.setFontSize(12)
  doc.setTextColor(0, 0, 0)
  doc.text(`S/ ${montoTotal.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, col4X, currentY + 28)

  currentY += statsCardHeight + 10

  // ============================================
  // TABLA DE COBROS MEJORADA
  // ============================================
  doc.setFontSize(15)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(0, 0, 0)
  doc.text('Lista de Cobros Programados', margin, currentY)
  currentY += 8

  // Anchos de columna optimizados para landscape
  const colWidths = {
    fecha: 35,
    participante: 70,
    junta: 60,
    monto: 40,
    estado: 35
  }
  const colPositions = {
    fecha: margin,
    participante: margin + colWidths.fecha,
    junta: margin + colWidths.fecha + colWidths.participante,
    monto: margin + colWidths.fecha + colWidths.participante + colWidths.junta,
    estado: margin + colWidths.fecha + colWidths.participante + colWidths.junta + colWidths.monto
  }

  // Encabezado de tabla mejorado
  const headerHeight = 12
  doc.setFillColor(...primaryColor)
  doc.roundedRect(margin, currentY, pageWidth - 2 * margin, headerHeight, 3, 3, 'F')
  
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(11)
  doc.setFont('helvetica', 'bold')
  doc.text('Fecha', colPositions.fecha + 3, currentY + 8)
  doc.text('Participante', colPositions.participante + 3, currentY + 8)
  doc.text('Junta', colPositions.junta + 3, currentY + 8)
  doc.text('Monto', colPositions.monto + 3, currentY + 8)
  doc.text('Estado', colPositions.estado + 3, currentY + 8)

  currentY += headerHeight

  // Filas de datos mejoradas
  const eventosOrdenados = [...eventos].sort(
    (a, b) => new Date(a.fechaCobro).getTime() - new Date(b.fechaCobro).getTime()
  )

  eventosOrdenados.forEach((evento, index) => {
    // Verificar si necesitamos una nueva página
    if (currentY > pageHeight - 30) {
      doc.addPage()
      currentY = margin
      
      // Redibujar encabezado de tabla
      doc.setFillColor(...primaryColor)
      doc.roundedRect(margin, currentY, pageWidth - 2 * margin, headerHeight, 3, 3, 'F')
      doc.setTextColor(255, 255, 255)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(11)
      doc.text('Fecha', colPositions.fecha + 3, currentY + 8)
      doc.text('Participante', colPositions.participante + 3, currentY + 8)
      doc.text('Junta', colPositions.junta + 3, currentY + 8)
      doc.text('Monto', colPositions.monto + 3, currentY + 8)
      doc.text('Estado', colPositions.estado + 3, currentY + 8)
      currentY += headerHeight
    }

    const rowHeight = 10

    // Fondo alternado para filas
    if (index % 2 === 0) {
      doc.setFillColor(...lightGray)
      doc.rect(margin, currentY, pageWidth - 2 * margin, rowHeight, 'F')
    }

    // Borde inferior de fila
    doc.setDrawColor(220, 220, 220)
    doc.line(margin, currentY + rowHeight, pageWidth - margin, currentY + rowHeight)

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
    doc.text(fecha, colPositions.fecha + 3, currentY + 7)
    
    // Participante
    const nombreParticipante = evento.participante.usuario?.nombre_completo || 'N/A'
    doc.text(nombreParticipante.substring(0, 30), colPositions.participante + 3, currentY + 7)
    
    // Junta
    const nombreJunta = evento.junta?.nombre || 'N/A'
    doc.text(nombreJunta.substring(0, 25), colPositions.junta + 3, currentY + 7)
    
    // Monto
    doc.setFont('helvetica', 'bold')
    const montoTexto = `S/ ${evento.monto.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    doc.text(montoTexto, colPositions.monto + 3, currentY + 7)
    
    // Estado con badge visual
    doc.setFont('helvetica', 'bold')
    if (evento.estado === 'COBRADO') {
      // Badge verde para cobrado
      doc.setFillColor(...successColor)
      doc.roundedRect(colPositions.estado + 1, currentY + 2, 28, 6, 2, 2, 'F')
      doc.setTextColor(255, 255, 255)
      doc.setFontSize(8)
      doc.text('Cobrado', colPositions.estado + 3, currentY + 6.5)
    } else {
      // Badge rojo para pendiente
      doc.setFillColor(...dangerColor)
      doc.roundedRect(colPositions.estado + 1, currentY + 2, 28, 6, 2, 2, 'F')
      doc.setTextColor(255, 255, 255)
      doc.setFontSize(8)
      doc.text('Pendiente', colPositions.estado + 3, currentY + 6.5)
    }

    currentY += rowHeight
  })

  // Línea final
  doc.setDrawColor(200, 200, 200)
  doc.setLineWidth(0.5)
  doc.line(margin, currentY, pageWidth - margin, currentY)
  currentY += 8

  // Resumen final
  if (currentY < pageHeight - 40) {
    doc.setFillColor(245, 245, 245)
    doc.roundedRect(margin, currentY, pageWidth - 2 * margin, 20, 3, 3, 'F')
    
    doc.setFontSize(10)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(0, 0, 0)
    doc.text('Resumen Financiero', margin + 5, currentY + 8)
    
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.text(`Total a Cobrar: S/ ${montoTotal.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, margin + 5, currentY + 14)
    doc.text(`Ya Cobrado: S/ ${montoCobrado.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, margin + 80, currentY + 14)
    doc.text(`Pendiente: S/ ${(montoTotal - montoCobrado).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, margin + 155, currentY + 14)
  }

  // ============================================
  // FOOTER MEJORADO
  // ============================================
  const totalPages = doc.getNumberOfPages()
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i)
    
    // Línea del footer
    doc.setDrawColor(200, 200, 200)
    doc.line(margin, pageHeight - 15, pageWidth - margin, pageHeight - 15)
    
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
