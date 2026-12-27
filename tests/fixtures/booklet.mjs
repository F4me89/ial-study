// Draws a stand-in booklet for tests. It copies the layout of a MadAsMaths booklet (headings,
// boxed answers, framed solutions) and none of its content: real booklets may not be shared.
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

export const MAD_BASE = "https://madasmaths.com/archive/maths_booklets";

const W = 595;
const H = 842;
const BLACK = rgb(0, 0, 0);

/** Page 1 is a title, page 2 has two questions, 3 and 4 one question between them, 5 a list of integrals. */
export async function sampleBooklet({ title = "SAMPLE BOOKLET", extraPages = 0 } = {}) {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.TimesRoman);
  const bold = await doc.embedFont(StandardFonts.TimesRomanBold);

  const page = () => {
    const p = doc.addPage([W, H]);
    for (const y of [48, 790]) p.drawText("Created by T. Madas", { x: 234, y: H - y, size: 14, font: bold });
    return p;
  };
  const text = (p, s, x, y, size = 12, f = font) => p.drawText(s, { x, y: H - y, size, font: f });
  const heading = (p, n, y, stars) => {
    text(p, `Question ${n}`, 78, y, 12, bold);
    if (stars) text(p, `(${stars})`, 150, y, 12, bold);
  };
  /** A printed answer: four thin lines round the text. */
  const answer = (p, s, x, y) => {
    const [x0, x1, y0, y1] = [x - 4, x + font.widthOfTextAtSize(s, 12) + 4, y - 12, y + 5];
    const line = (a, b, c, d) => p.drawLine({ start: { x: a, y: H - b }, end: { x: c, y: H - d }, thickness: 0.5, color: BLACK });
    line(x0, y0, x0, y1);
    line(x1, y0, x1, y1);
    line(x0, y0, x1, y0);
    line(x0, y1, x1, y1);
    text(p, s, x, y);
  };
  /** A worked solution: a thick frame made of eight bars, with some red writing inside. */
  const solution = (p, x, y, w, h) => {
    const bar = (a, b, c, d) => p.drawRectangle({ x: a, y: H - b - d, width: c, height: d, color: BLACK });
    for (const at of [x, x + w - 3]) {
      bar(at, y, 3, h / 2);
      bar(at, y + h / 2, 3, h / 2);
    }
    for (const at of [y, y + h - 3]) {
      bar(x, at, w / 2, 3);
      bar(x + w / 2, at, w / 2, 3);
    }
    for (let i = 1; i < 5; i++) p.drawLine({ start: { x: x + 12, y: H - y - (h * i) / 5 }, end: { x: x + w - 20, y: H - y - (h * i) / 5 - 3 }, thickness: 2, color: rgb(0.8, 0, 0) });
  };

  const cover = page();
  text(cover, title, 70, 200, 48);

  const two = page();
  heading(two, 1, 84, "**");
  text(two, "Find the gradient of the line through the points A(1, 2) and B(4, 11).", 78, 110);
  answer(two, "gradient = 3", 420, 150);
  solution(two, 380, 175, 130, 110);
  heading(two, 2, 420, "***+");
  text(two, "A curve has equation y = x + 5.", 78, 446);
  text(two, "Sketch the curve.", 78, 470);
  answer(two, "(0, 5)", 380, 500);
  answer(two, "(-5, 0)", 440, 500);
  solution(two, 250, 520, 125, 100);
  solution(two, 380, 520, 125, 100);

  const three = page();
  heading(three, 3, 84, "****");
  text(three, "The shape below is a rectangle.", 78, 110);
  answer(three, "figure 1", 280, 200);
  text(three, "Show that its area is 12 square units.", 78, 240);
  text(three, "[continues overleaf]", 400, 300);
  const four = page();
  text(four, "[continued from overleaf]", 78, 84);
  text(four, "Hence find its perimeter.", 78, 110);
  answer(four, "perimeter = 14", 400, 140);
  solution(four, 380, 165, 130, 140);

  const five = page();
  heading(five, 4, 84);
  text(five, "Carry out the following integrations:", 78, 110);
  [
    ["2x dx", "=", "x", "+ C"],
    ["3 dx", "=", "3x", "+ C"],
  ].forEach(([what, eq, ...result], i) => {
    const y = 160 + i * 60;
    text(five, `${i + 1}.`, 92, y, 12, bold);
    text(five, "J", 116, y + 9, 30);
    text(five, what, 136, y);
    text(five, eq, 176, y);
    text(five, result.join(" "), 188, y);
  });

  for (let i = 0; i < extraPages; i++) {
    const p = page();
    heading(p, 5 + i, 84, "*****");
    text(p, "Prove that one and one make two.", 78, 110);
    answer(p, "proof", 450, 140);
    solution(p, 380, 165, 130, 140);
  }
  return Buffer.from(await doc.save());
}
