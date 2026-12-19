// Đánh giá OCR: tesseract.js (giống Web App) + parseNutritionLabel trên bộ ảnh có đáp án.
// Chạy: npx tsx eval.ts <truth.json> <thư mục ảnh> <file kết quả.json>
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createWorker } from 'tesseract.js';
import { parseNutritionLabel } from '../frontend/src/lib/ocrParser.ts';

const FIELDS = ['calories', 'protein', 'fat', 'carbs', 'sugar', 'sodium'] as const;

// Đúng khi sai lệch ≤ 5% hoặc ≤ 1 đơn vị (giá trị nhỏ)
function isCorrect(pred: number | undefined, truth: number): boolean {
  if (pred === undefined) return false;
  return Math.abs(pred - truth) <= Math.max(0.05 * truth, 1);
}

const [truthPath, imgDir, outPath] = process.argv.slice(2);
const truth = JSON.parse(readFileSync(truthPath, 'utf8'));

const worker = await createWorker('vie+eng', 1, {
  langPath: '/usr/share/tesseract-ocr/5/tessdata',
  gzip: false,
  cachePath: '/tmp/tess-cache',
});

const results = [];
for (const t of truth) {
  const start = performance.now();
  const { data } = await worker.recognize(join(imgDir, t.file));
  const seconds = (performance.now() - start) / 1000;
  const parsed = parseNutritionLabel(data.text);
  const fields: Record<string, { truth: number; pred?: number; ok: boolean }> = {};
  for (const f of FIELDS) {
    fields[f] = { truth: t[f], pred: parsed[f], ok: isCorrect(parsed[f], t[f]) };
  }
  const correct = FIELDS.filter((f) => fields[f].ok).length;
  results.push({ file: t.file, product: t.product, style: t.style, condition: t.condition, seconds: Math.round(seconds * 100) / 100,
    ocrConfidence: data.confidence, parserConfidence: parsed.confidence, correct, fields, text: data.text });
  console.log(`${t.file} [${t.condition}] ${correct}/6 ${seconds.toFixed(2)}s`);
}
await worker.terminate();
writeFileSync(outPath, JSON.stringify(results, null, 1));
