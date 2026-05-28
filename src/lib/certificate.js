import { jsPDF } from 'jspdf'

export function generateCertificate({ traineeName, trainingTitle, completedAt, score }) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' })
  const W = doc.internal.pageSize.getWidth()
  const H = doc.internal.pageSize.getHeight()

  // Background
  doc.setFillColor(247, 245, 239)
  doc.rect(0, 0, W, H, 'F')

  // Border frame
  doc.setDrawColor(15, 17, 21)
  doc.setLineWidth(2)
  doc.rect(30, 30, W - 60, H - 60)
  doc.setLineWidth(0.5)
  doc.rect(40, 40, W - 80, H - 80)

  // Accent corner
  doc.setFillColor(255, 90, 31)
  doc.rect(40, 40, 80, 8, 'F')

  // Header
  doc.setFont('times', 'italic')
  doc.setFontSize(14)
  doc.setTextColor(107, 114, 128)
  doc.text('CERTIFICATE OF COMPLETION', W / 2, 130, { align: 'center' })

  // Title
  doc.setFont('times', 'bold')
  doc.setFontSize(42)
  doc.setTextColor(15, 17, 21)
  doc.text('This certifies that', W / 2, 200, { align: 'center' })

  // Name
  doc.setFont('times', 'italic')
  doc.setFontSize(54)
  doc.setTextColor(255, 90, 31)
  doc.text(traineeName, W / 2, 280, { align: 'center' })

  // Body
  doc.setFont('times', 'normal')
  doc.setFontSize(18)
  doc.setTextColor(15, 17, 21)
  doc.text('has successfully completed the training', W / 2, 330, { align: 'center' })

  doc.setFont('times', 'bold')
  doc.setFontSize(26)
  doc.text(trainingTitle, W / 2, 380, { align: 'center' })

  if (typeof score === 'number') {
    doc.setFont('times', 'normal')
    doc.setFontSize(14)
    doc.setTextColor(107, 114, 128)
    doc.text(`Quiz score: ${score}%`, W / 2, 410, { align: 'center' })
  }

  // Date
  doc.setFontSize(12)
  doc.text(`Issued: ${new Date(completedAt).toLocaleDateString()}`, W / 2, H - 80, { align: 'center' })

  doc.save(`${trainingTitle.replace(/\s+/g, '_')}_${traineeName.replace(/\s+/g, '_')}.pdf`)
}
