// Builds a small practice paper PDF for tests. It is a made-up test fixture, not Pearson material.
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

export async function makeSamplePaper(): Promise<Buffer> {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const questions = [
    { n: 1, marks: 4, text: "Find the coordinates of the turning point of y = x^2 - 6x + 5." },
    { n: 2, marks: 5, text: "Solve the simultaneous equations y = 2x + 1 and x^2 + y^2 = 10." },
    { n: 3, marks: 6, text: "Show that the curve y = x^3 - 3x has a maximum at x = -1." },
  ];
  const cover = pdf.addPage([595.28, 841.89]);
  cover.drawText("Sample practice paper", { x: 60, y: 760, size: 22, font: bold });
  cover.drawText("Test fixture for the IAL Study app. Not Pearson material.", { x: 60, y: 730, size: 11, font });
  cover.drawText("Total: 15 marks. Time: 20 minutes.", { x: 60, y: 710, size: 11, font });
  for (const q of questions) {
    const page = pdf.addPage([595.28, 841.89]);
    page.drawText(`${q.n}.  ${q.text}`, { x: 50, y: 780, size: 11, font, maxWidth: 480 });
    page.drawText(`(${q.marks} marks)`, { x: 480, y: 740, size: 10, font: bold });
    for (let y = 700; y > 80; y -= 28) page.drawLine({ start: { x: 50, y }, end: { x: 545, y }, thickness: 0.5, color: rgb(0.75, 0.75, 0.75) });
    page.drawText(`Question ${q.n} continues on the next page if needed`, { x: 50, y: 50, size: 8, font });
  }
  return Buffer.from(await pdf.save());
}
