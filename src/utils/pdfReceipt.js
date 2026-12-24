import { jsPDF } from 'jspdf';
import { formatDateTime } from './formatters';

export function downloadDemoReceipt({ payment, property }) {
  if (!payment || payment.payment_status !== 'SUCCESSFUL') {
    return;
  }

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const { date, time } = formatDateTime(payment.transaction_date || payment.created_at);
  const amountText = `Rs. ${Number(payment.amount || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;

  // Top Header Band
  doc.setFillColor(29, 78, 216);
  doc.rect(0, 0, 210, 34, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text('BBMP HOUSE TAX AWARENESS PORTAL', 105, 14, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('RNS Institute of Technology (RNSIT) - Dept. of ECE | Community Project (Sem III)', 105, 22, {
    align: 'center'
  });
  doc.setFont('helvetica', 'bold');
  doc.text('STUDENT COMMUNITY PROJECT - DEMO MODE', 105, 29, { align: 'center' });

  // Warning Banner
  doc.setFillColor(254, 242, 242);
  doc.setDrawColor(220, 38, 38);
  doc.rect(14, 42, 182, 14, 'FD');
  doc.setTextColor(185, 28, 28);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('DEMO RECEIPT - NOT VALID FOR ACTUAL TAX PAYMENT', 105, 51, { align: 'center' });

  // Diagonal Watermark
  doc.saveGraphicsState();
  doc.setTextColor(225, 230, 240);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(28);
  doc.text('DEMO RECEIPT - NOT VALID', 38, 175, { angle: 35 });
  doc.restoreGraphicsState();

  // Receipt Title
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('SIMULATED ONLINE PAYMENT RECEIPT', 14, 70);

  doc.setDrawColor(203, 213, 225);
  doc.line(14, 74, 196, 74);

  // Details Table
  const rows = [
    ['Website Name', 'BBMP House Tax Awareness Portal'],
    ['Project Label', 'RNSIT Student Community Project - Demo Mode'],
    ['Sample Property ID', property?.property_id || payment.property_id],
    ['Sample Owner Name', property?.owner_name || 'Sample Resident'],
    ['Assessment Year', property?.assessment_year || '2026-27'],
    ['Transaction ID', payment.transaction_id],
    ['Amount Paid (Demo)', amountText],
    ['Payment Method', payment.payment_method],
    ['Transaction Date', date],
    ['Transaction Time', time],
    ['Payment Status', payment.payment_status]
  ];

  let y = 84;
  rows.forEach(([label, value], index) => {
    if (index % 2 === 0) {
      doc.setFillColor(248, 250, 252);
      doc.rect(14, y - 6, 182, 10, 'F');
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(71, 85, 105);
    doc.text(label, 18, y);

    doc.setFont('helvetica', label === 'Payment Status' ? 'bold' : 'normal');
    if (label === 'Payment Status') {
      doc.setTextColor(21, 128, 61);
    } else {
      doc.setTextColor(15, 23, 42);
    }
    doc.text(String(value), 85, y);
    y += 11;
  });

  // Footer Disclaimer Box
  doc.setDrawColor(203, 213, 225);
  doc.setFillColor(239, 246, 255);
  doc.rect(14, y + 8, 182, 28, 'FD');

  doc.setTextColor(30, 58, 138);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('IMPORTANT EDUCATIONAL DISCLAIMER', 18, y + 16);

  doc.setTextColor(51, 65, 85);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(
    'This receipt is generated solely for educational demonstration in an RNSIT 3rd Semester ECE',
    18,
    y + 23
  );
  doc.text(
    'community project. No real money was collected. Pay official taxes at: https://bbmptax.karnataka.gov.in/',
    18,
    y + 29
  );

  doc.save(`Demo-Receipt-${payment.transaction_id}.pdf`);
}
