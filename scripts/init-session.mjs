import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const cfg = JSON.parse(process.env.SESSION_CONFIG || readFileSync('.session-config.json','utf-8') || '{}');
const sessionId = process.env.SESSION_ID || cfg.sessionId || '{{SESSION_ID}}';
const date = process.env.SESSION_DATE || cfg.date || '{{DATE}}';
const goal = process.env.SESSION_GOAL || cfg.goal || '{{GOAL}}';
const tokens = { '{{SESSION_ID}}': sessionId, '{{DATE}}': date, '{{GOAL}}': goal };
mkdirSync('sessions', { recursive: true });
for (const tmpl of ['SESSION','RECON','HANDOFF']) {
  let content = readFileSync(`templates/session/${tmpl}.md.tmpl`, 'utf-8');
  for (const [k,v] of Object.entries(tokens)) content = content.split(k).join(v);
  if (/\{\{[^}]+\}\}/.test(content)) { console.error('Unresolved placeholders remain'); process.exit(1); }
  writeFileSync(`sessions/${tmpl}.md`, content);
}
console.log('Generated session files');
