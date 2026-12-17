import type { receiptImageData } from "./orders";

export type ReceiptImage = ReturnType<typeof receiptImageData>;

const plum = "#48232d";
const rose = "#f5d4da";
const muted = "#795561";
const sans = '"Kantumruy Pro", "Khmer OS", Arial, sans-serif';

function wrap(ctx: CanvasRenderingContext2D, value: string, width: number) {
  const lines: string[] = [];
  let line = "";
  const segments = new Intl.Segmenter("km", { granularity: "grapheme" });
  for (const { segment } of segments.segment(value)) {
    if (line && ctx.measureText(line + segment).width > width) {
      lines.push(line.trimEnd());
      line = "";
    }
    line += segment;
  }
  lines.push(line.trim());
  return lines;
}

export async function renderReceipt(data: ReceiptImage): Promise<Blob> {
  const logo = new Image();
  logo.src = "/emblem-reverse.svg";
  await Promise.allSettled([
    logo.decode(),
    document.fonts.load('500 16px "Kantumruy Pro"', "Phner Theap ផ្ញើធៀប"),
    document.fonts.load('700 16px "Kantumruy Pro"', "Paid បានបង់"),
    document.fonts.load('600 28px "Playfair Display"', "Payment receipt"),
  ]);

  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas unavailable");
  const ctx = context;
  ctx.font = "500 16px " + sans;
  const rows = data.rows.map((row) => {
    const lines = wrap(ctx, row.value, 290);
    return { ...row, lines, height: Math.max(68, lines.length * 27 + 22) };
  });
  const end = rows.reduce((y, row) => y + row.height, 320);
  const height = end + 122;
  canvas.width = 1200;
  canvas.height = height * 2;
  ctx.scale(2, 2);

  function text(
    value: string,
    x: number,
    y: number,
    size: number,
    color = plum,
    align: CanvasTextAlign = "center",
    weight = 500,
    width = 460
  ) {
    ctx.font = weight + " " + size + "px " + sans;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.fillStyle = color;
    ctx.fillText(value, x, y, width);
  }

  function rule(y: number, dashed = false) {
    ctx.beginPath();
    ctx.setLineDash(dashed ? [5, 5] : []);
    ctx.strokeStyle = "#e3cbd0";
    ctx.moveTo(64, y);
    ctx.lineTo(536, y);
    ctx.stroke();
  }

  ctx.fillStyle = "#f7e9e8";
  ctx.fillRect(0, 0, 600, height);
  ctx.fillStyle = "#fffdfa";
  ctx.beginPath();
  ctx.roundRect(26, 26, 548, height - 52, 18);
  ctx.fill();
  ctx.fillStyle = plum;
  ctx.beginPath();
  ctx.roundRect(26, 26, 548, 96, [18, 18, 0, 0]);
  ctx.fill();
  if (logo.naturalWidth) ctx.drawImage(logo, 60, 51, 62, 46);
  const brandX = logo.naturalWidth ? 137 : 64;
  text("ផ្ញើធៀប", brandX, 61, 21, "#fffdfa", "left", 700);
  text("P H N E R   T H E A P", brandX, 91, 12, rose, "left", 700);
  ctx.fillStyle = data.sample ? rose : "#d9f2e6";
  ctx.beginPath();
  ctx.roundRect(388, 55, 150, 38, 19);
  ctx.fill();
  text(data.status, 463, 74, 14, data.sample ? plum : "#18503c", "center", 700, 133);

  ctx.textAlign = "center";
  ctx.font = '600 28px "Playfair Display", Georgia, serif';
  ctx.fillStyle = plum;
  ctx.fillText("Payment receipt", 300, 164);
  text("បង្កាន់ដៃបង់ប្រាក់", 300, 198, 16, muted);
  text(data.amount, 300, 249, 38, plum, "center", 700);
  text(data.sample ? "Sample total · សរុបគំរូ" : "Total paid · ប្រាក់សរុបដែលបានបង់", 300, 284, 14, muted);
  rule(320, true);
  ctx.fillStyle = "#f7e9e8";
  for (const x of [26, 574]) {
    ctx.beginPath();
    ctx.arc(x, 320, 11, 0, Math.PI * 2);
    ctx.fill();
  }

  let y = 320;
  for (const row of rows) {
    const middle = y + row.height / 2;
    text(row.en, 64, middle - 10, 15, muted, "left", 700);
    text(row.km, 64, middle + 12, 13, muted, "left");
    row.lines.forEach((line, i) => {
      text(line, 536, middle + (i - (row.lines.length - 1) / 2) * 27, 16, plum, "right", 500, 290);
    });
    y += row.height;
    rule(y, y === end);
  }
  if (data.sample) {
    ctx.save();
    ctx.translate(300, (320 + end) / 2);
    ctx.rotate(-Math.PI / 6);
    ctx.globalAlpha = 0.07;
    text("SAMPLE", 0, 0, 84, plum, "center", 700);
    ctx.restore();
  }
  text(data.footer, 300, end + 38, 15, plum, "center", 700);
  text("PHNER THEAP   ·   ផ្ញើធៀប", 300, end + 67, 12, muted);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("PNG export failed"))),
      "image/png"
    );
  });
}
