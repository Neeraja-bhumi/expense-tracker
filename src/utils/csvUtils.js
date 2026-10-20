import { isValidDate } from './dateUtils.js';
const HEADERS = ['title','amount','type','category','date','paymentMethod','notes'];
const quote = value => `"${String(value ?? '').replaceAll('"', '""')}"`;
export function transactionsToCSV(transactions) { return [HEADERS.join(','), ...transactions.map(t => HEADERS.map(h => quote(t[h])).join(','))].join('\r\n'); }
export function parseCSV(text) {
  const rows = []; let row = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) { const c = text[i]; if (c === '"' && quoted && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') quoted = !quoted; else if (c === ',' && !quoted) { row.push(cell); cell = ''; } else if ((c === '\n' || c === '\r') && !quoted) { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); if (row.some(v => v.trim())) rows.push(row); row = []; cell = ''; } else cell += c; }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  if (rows.length < 2) throw new Error('CSV must include a header and at least one transaction.');
  const headers = rows.shift().map(h => h.trim());
  if (!['title','amount','type','category','date'].every(h => headers.includes(h))) throw new Error('CSV must include title, amount, type, category, and date columns.');
  return rows.map((r, i) => { const obj = Object.fromEntries(headers.map((h, j) => [h, r[j] ?? ''])); const amount = Number(obj.amount); if (!obj.title.trim() || !Number.isFinite(amount) || amount <= 0 || !['income','expense'].includes(obj.type) || !obj.category.trim() || !isValidDate(obj.date)) throw new Error(`Invalid transaction on CSV row ${i + 2}. Check title, amount, type, category, and date.`); return { id: crypto.randomUUID(), title: obj.title.trim(), amount: Math.round(amount * 100) / 100, type: obj.type, category: obj.category.trim(), date: obj.date, paymentMethod: obj.paymentMethod || '', notes: obj.notes || '' }; });
}
export function downloadFile(name, content, type = 'text/plain;charset=utf-8') { const blob = new Blob([content], { type }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = name; a.click(); URL.revokeObjectURL(url); }
