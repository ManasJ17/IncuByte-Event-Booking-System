import type { BookingTicket, EventItem } from '../types';

function formatCurrency(value: number) {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(value);
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });
}

function formatTime(value: string) {
  return new Date(value).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

export async function downloadTicketPdf(ticket: BookingTicket, event: EventItem) {
  const { jsPDF } = await import('jspdf');
  const { booking, customer, confirmationId } = ticket;
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const margin = 20;
  const cancelled = booking.status === 'cancelled';

  pdf.setFillColor(12, 19, 34);
  pdf.rect(0, 0, pageWidth, 54, 'F');
  pdf.setFillColor(249, 115, 22);
  pdf.roundedRect(margin, 15, 12, 12, 3, 3, 'F');
  pdf.setTextColor(17, 24, 39);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(11);
  pdf.text('G', margin + 4.1, 23);
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(20);
  pdf.text('gather.', margin + 17, 23);
  pdf.setFontSize(9);
  pdf.setTextColor(197, 205, 218);
  pdf.text('EVENT BOOKING CONFIRMATION', margin, 39);

  pdf.setTextColor(24, 31, 45);
  pdf.setFontSize(24);
  pdf.text('Your event ticket', margin, 73);
  pdf.setFontSize(10);
  pdf.setTextColor(91, 103, 120);
  pdf.text(`Booking reference  ${confirmationId}`, margin, 83);

  pdf.setFillColor(cancelled ? 255 : 231, cancelled ? 241 : 250, cancelled ? 242 : 238);
  pdf.roundedRect(margin, 94, pageWidth - margin * 2, 14, 3, 3, 'F');
  pdf.setTextColor(cancelled ? 190 : 20, cancelled ? 40 : 120, cancelled ? 48 : 75);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(10);
  pdf.text(cancelled ? 'CANCELLED — THIS TICKET IS NOT VALID FOR ENTRY' : 'CONFIRMED — HAVE A GREAT TIME', margin + 5, 103);

  const eventTitle = pdf.splitTextToSize(event.name, pageWidth - margin * 2);
  pdf.setTextColor(24, 31, 45);
  pdf.setFontSize(17);
  pdf.text(eventTitle, margin, 128);
  let y = 128 + eventTitle.length * 7 + 4;

  const details: Array<[string, string]> = [
    ['DATE', formatDate(event.dateTime)],
    ['TIME', formatTime(event.dateTime)],
    ['VENUE', event.venue],
    ['TICKET HOLDER', customer.name],
    ['EMAIL', customer.email],
    ['TICKETS', `${booking.tickets}`],
    ['PRICE PER TICKET', formatCurrency(booking.unitPriceAtBooking)],
    ['BOOKED ON', `${formatDate(booking.bookedAt)} · ${formatTime(booking.bookedAt)}`]
  ];

  for (const [label, value] of details) {
    pdf.setDrawColor(225, 229, 235);
    pdf.line(margin, y + 4, pageWidth - margin, y + 4);
    pdf.setTextColor(122, 132, 147);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8);
    pdf.text(label, margin, y);
    pdf.setTextColor(36, 45, 59);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(10);
    pdf.text(pdf.splitTextToSize(value, pageWidth - margin * 2 - 48), margin + 48, y);
    y += 11;
  }

  pdf.setFillColor(244, 115, 39);
  pdf.roundedRect(margin, y + 1, pageWidth - margin * 2, 18, 3, 3, 'F');
  pdf.setTextColor(255, 255, 255);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(10);
  pdf.text('TOTAL PAID', margin + 6, y + 12);
  pdf.setFontSize(16);
  pdf.text(formatCurrency(booking.totalPrice), pageWidth - margin - 6, y + 13, { align: 'right' });

  pdf.setTextColor(119, 130, 146);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8);
  pdf.text('Please present this booking confirmation when you arrive.', margin, y + 29);
  pdf.text(`Confirmation ${confirmationId}`, margin, y + 35);

  const safeFileName = confirmationId.replace(/[^A-Z0-9-]/gi, '-');
  pdf.save(`${safeFileName}.pdf`);
}
