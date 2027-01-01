import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
mkdirSync('.compliance', { recursive: true });
let lines = [];
try { lines = readFileSync('.compliance/history.jsonl','utf-8').trim().split('\n').filter(Boolean); } catch {}
const rows = lines.map(l => JSON.parse(l));
const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Compliance</title></head><body><h1>Compliance History</h1><table border="1"><tr><th>Run</th><th>Score</th></tr>${rows.map((r,i)=>`<tr><td>${i+1}</td><td>${r.score ?? ''}</td></tr>`).join('')}</table></body></html>`;
writeFileSync('.compliance/index.html', html);
console.log('Wrote .compliance/index.html');
