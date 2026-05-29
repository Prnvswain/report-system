import PDFDocument from 'pdfkit';
import type { Class, Subject, User, School, ReportEntry } from '@prisma/client';

type EntryWithRelations = ReportEntry & {
  class: Class;
  subject: Subject;
};

type ReportForExport = {
  reportDate: Date;
  submittedAt: Date | null;
  teacher: User;
  school: School;
  entries: EntryWithRelations[];
};

export const reportFileService = {
  generateCsv(report: ReportForExport): string {
    const headers = ['Teacher', 'Class', 'Subject', 'Description', 'Date'];
    const dateStr = report.reportDate.toISOString().split('T')[0];
    const rows = report.entries.map((e) => [
      report.teacher.name,
      `${e.class.name} ${e.class.section}`,
      e.subject.name,
      e.description,
      dateStr,
    ]);
    return [headers, ...rows]
      .map((row) => row.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
      .join('\n');
  },

  async generatePdf(report: ReportForExport): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50, size: 'A4' });
      const chunks: Buffer[] = [];
      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      doc.fontSize(22).font('Helvetica-Bold').text(report.school.name, { align: 'center' });
      doc.moveDown(0.5);
      doc.fontSize(14).font('Helvetica').text('Daily Teaching Report', { align: 'center' });
      doc.moveDown(1.5);

      doc.fontSize(11).font('Helvetica-Bold').text('Teacher: ', { continued: true });
      doc.font('Helvetica').text(report.teacher.name);
      doc.font('Helvetica-Bold').text('Date: ', { continued: true });
      doc.font('Helvetica').text(report.reportDate.toLocaleDateString());
      if (report.submittedAt) {
        doc.font('Helvetica-Bold').text('Submitted: ', { continued: true });
        doc.font('Helvetica').text(report.submittedAt.toLocaleString());
      }
      doc.moveDown(1.5);

      report.entries.forEach((entry, i) => {
        if (i > 0) doc.moveDown(1);
        doc.fontSize(13).font('Helvetica-Bold').text(`Entry ${i + 1}`);
        doc.moveDown(0.3);
        doc.fontSize(10).font('Helvetica-Bold').text('Class: ', { continued: true });
        doc.font('Helvetica').text(`${entry.class.name} ${entry.class.section}`);
        doc.font('Helvetica-Bold').text('Subject: ', { continued: true });
        doc.font('Helvetica').text(entry.subject.name);
        doc.font('Helvetica-Bold').text('Completed: ', { continued: true });
        doc.font('Helvetica').text(entry.isCompleted ? 'Yes' : 'No');
        doc.moveDown(0.3);
        doc.font('Helvetica-Bold').text('Description:');
        doc.font('Helvetica').text(entry.description, { align: 'left' });
        if (i < report.entries.length - 1) {
          doc.moveDown(0.5);
          doc.strokeColor('#cccccc').moveTo(50, doc.y).lineTo(545, doc.y).stroke();
        }
      });

      doc.end();
    });
  },
};
