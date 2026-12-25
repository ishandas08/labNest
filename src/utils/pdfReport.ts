import { brandConfig } from '../config/brand';
import type { BookingRecord } from '../types';
import { formatCurrency, formatDateDisplay } from './formatters';

function escapePdfText(text: string): string {
  return text
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function getDemoTestRows(booking: BookingRecord): { test: string; result: string; unit: string; range: string }[] {
  const names = booking.tests.map((t) => t.testName.toLowerCase()).join(' ');
  const rows: { test: string; result: string; unit: string; range: string }[] = [];

  if (names.includes('cbc') || names.includes('blood') || names.includes('full body')) {
    rows.push(
      { test: 'Hemoglobin (Hb)', result: '14.4', unit: 'g/dL', range: '13.0 - 17.0' },
      { test: 'Total WBC Count', result: '6,800', unit: 'cells/mcL', range: '4,000 - 11,000' },
      { test: 'Platelet Count', result: '2.45', unit: 'lakhs/mcL', range: '1.50 - 4.50' }
    );
  }
  if (names.includes('thyroid')) {
    rows.push(
      { test: 'Total T3', result: '124', unit: 'ng/dL', range: '80 - 200' },
      { test: 'Ultrasensitive TSH', result: '2.35', unit: 'uIU/mL', range: '0.27 - 4.20' }
    );
  }
  if (names.includes('lipid')) {
    rows.push(
      { test: 'Total Cholesterol', result: '176', unit: 'mg/dL', range: '< 200' },
      { test: 'HDL Cholesterol', result: '52', unit: 'mg/dL', range: '> 40' },
      { test: 'LDL Cholesterol', result: '96', unit: 'mg/dL', range: '< 100' }
    );
  }
  if (names.includes('vitamin d')) {
    rows.push({
      test: '25-Hydroxy Vitamin D',
      result: '34.8',
      unit: 'ng/mL',
      range: '30.0 - 100.0',
    });
  }
  if (names.includes('diabetes') || names.includes('hba1c') || names.includes('full body')) {
    rows.push(
      { test: 'HbA1c', result: '5.4', unit: '%', range: '< 5.7' },
      { test: 'Fasting Blood Glucose', result: '89', unit: 'mg/dL', range: '70 - 99' }
    );
  }
  if (rows.length === 0) {
    rows.push(
      { test: 'Primary Diagnostic Assay', result: 'Normal', unit: 'Qualitative', range: 'Within Ref' },
      { test: 'Clinical Biomarker Index', result: '1.02', unit: 'Ratio', range: '0.80 - 1.25' }
    );
  }
  return rows.slice(0, 8);
}

/**
 * Generates a valid, self-contained PDF 1.4 binary Blob for a diagnostic report.
 */
export function generateLabReportPdfBlob(booking: BookingRecord): Blob {
  const labTitle = booking.processingLabName || booking.providerName;
  const rows = getDemoTestRows(booking);

  const commands: string[] = [];
  const addLine = (x: number, y: number, size: number, text: string, bold = false) => {
    const font = bold ? 'F2' : 'F1';
    commands.push(`BT /${font} ${size} Tf ${x} ${y} Td (${escapePdfText(text)}) Tj ET`);
  };

  // Header Banner
  commands.push('0.09 0.41 0.82 rg 36 742 540 62 re f');
  commands.push('1 1 1 rg');
  addLine(50, 778, 17, `${brandConfig.name} - DIAGNOSTIC LAB REPORT`, true);
  addLine(50, 758, 10, `Laboratory: ${labTitle} | NABL & ISO Accredited Partner`, false);

  // Patient & Booking Info Box
  commands.push('0.94 0.96 0.99 rg 36 636 540 92 re f');
  commands.push('0.09 0.17 0.30 rg');
  addLine(50, 708, 11, `Patient Name: ${booking.patientName}`, true);
  addLine(330, 708, 11, `Booking ID: ${booking.bookingCode}`, true);
  addLine(50, 690, 10, `Mobile: +91 ${booking.patientMobile}`, false);
  addLine(330, 690, 10, `Report Date: ${formatDateDisplay(booking.appointmentDate)}`, false);
  addLine(
    50,
    672,
    10,
    `Collection Mode: ${booking.collectionMethod === 'home' ? 'Home Sample Collection' : 'Centre Visit'}`,
    false
  );
  addLine(330, 672, 10, `Invoice No: ${booking.invoiceNumber}`, false);
  addLine(50, 654, 10, `Collector / Centre: ${booking.providerName}`, false);

  // Tests Ordered
  addLine(36, 608, 12, 'PATHOLOGY TEST REPORT SUMMARY', true);
  commands.push('0.85 0.88 0.93 RG 36 600 m 576 600 l S');

  // Table Header
  commands.push('0.92 0.95 1.00 rg 36 572 540 22 re f');
  commands.push('0.09 0.17 0.30 rg');
  addLine(46, 579, 10, 'TEST PARAMETER', true);
  addLine(270, 579, 10, 'OBSERVED VALUE', true);
  addLine(370, 579, 10, 'UNIT', true);
  addLine(455, 579, 10, 'REFERENCE RANGE', true);

  let y = 550;
  rows.forEach((row) => {
    addLine(46, y, 10, row.test, false);
    addLine(270, y, 10, row.result, true);
    addLine(370, y, 10, row.unit, false);
    addLine(455, y, 10, row.range, false);
    commands.push(`0.92 0.94 0.96 RG 36 ${y - 7} m 576 ${y - 7} l S`);
    y -= 24;
  });

  // Billing Summary & Message
  y -= 14;
  addLine(
    36,
    y,
    10,
    `Tests Billed: ${booking.tests.map((t) => t.testName).join(', ')} (Total Paid: ${formatCurrency(
      booking.pricing.finalPayable
    )})`,
    false
  );
  if (booking.customerMessage) {
    y -= 18;
    addLine(36, y, 9, `Patient Note: ${booking.customerMessage.slice(0, 88)}`, false);
  }
  if (booking.prescription) {
    y -= 18;
    addLine(36, y, 9, `Prescription Attached: ${booking.prescription.fileName}`, false);
  }

  // Sign-off Footer
  commands.push('0.09 0.64 0.42 rg');
  addLine(36, 130, 11, 'Electronically Verified & Signed by MD Pathologist', true);
  commands.push('0.37 0.42 0.52 rg');
  addLine(
    36,
    112,
    9,
    'Note: Sample demo PDF report generated by LabNest. Live lab PDFs sync via backend API.',
    false
  );
  addLine(36, 96, 9, `Support: ${brandConfig.supportPhone} | ${brandConfig.supportEmail}`, false);

  const streamContent = commands.join('\n');

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 828] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    `6 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }
  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  return new Blob([pdf], { type: 'application/pdf' });
}

export function downloadLabReportPdf(booking: BookingRecord): void {
  const blob = generateLabReportPdfBlob(booking);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${booking.bookingCode}-Lab-Report.pdf`;
  a.click();
  URL.revokeObjectURL(url);
}

export function buildWhatsAppReportUrl(booking: BookingRecord, phone: string): string {
  const cleanPhone = phone.replace(/\D/g, '');
  const fullPhone = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
  const labName = booking.processingLabName || booking.providerName;
  const message = [
    `Hello ${booking.patientName},`,
    `Your pathology test report PDF is ready from *${brandConfig.name}*!`,
    ``,
    `Booking ID: ${booking.bookingCode}`,
    `Laboratory: ${labName}`,
    `Tests: ${booking.tests.map((t) => t.testName).join(', ')}`,
    `Report Status: Verified & Ready (PDF attached/available in My Bookings)`,
  ].join('\n');
  return `https://wa.me/${fullPhone}?text=${encodeURIComponent(message)}`;
}
