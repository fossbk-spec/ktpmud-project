// Đánh giá OCR trên ảnh sản phẩm thật: chỉ chấm các trường có ghi trên nhãn (đáp án khác null)
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createWorker } from 'tesseract.js';
import { parseNutritionLabel } from '../frontend/src/lib/ocrParser.ts';

const FIELDS = ['calories', 'protein', 'fat', 'carbs', 'sugar', 'sodium'] as const;
const isCorrect = (p: number | undefined, t: number) => p !== undefined && Math.abs(p - t) <= Math.max(0.05 * t, 1);
const [truthPath, imgDir, outPath] = process.argv.slice(2);
const truth = JSON.parse(readFileSync(truthPath, 'utf8'));
const worker = await createWorker('vie+eng', 1, { langPath: '/usr/share/tesseract-ocr/5/tessdata', gzip: false, cachePath: '/tmp/tess-cache' });
const results = [];
for (const t of truth) {
  const start = performance.now();
  const { data } = await worker.recognize(join(imgDir, t.file));
  const seconds = Math.round((performance.now() - start) / 10) / 100;
  const parsed = parseNutritionLabel(data.text);
  const fields: Record<string, { truth: number; pred?: number; ok: boolean }> = {};
  for (const f of FIELDS) if (t[f] !== null) fields[f] = { truth: t[f], pred: parsed[f], ok: isCorrect(parsed[f], t[f]) };
  const scored = Object.keys(fields).length;
  const correct = Object.values(fields).filter((x) => x.ok).length;
  results.push({ file: t.file, product: t.product, seconds, scored, correct, fields, warnings: parsed.warnings, text: data.text });
  console.log(`${t.file}: ${correct}/${scored}  ${seconds}s  ${JSON.stringify(Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, v.pred ?? '—'])))}`);
}
await worker.terminate();
writeFileSync(outPath, JSON.stringify(results, null, 1));
