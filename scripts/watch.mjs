import { watch } from 'node:fs';
import { execSync } from 'node:child_process';
let running = false;
function run() {
  if (running) return;
  running = true;
  try { execSync('npm run verify:fast', { stdio: 'inherit' }); console.log('✅ verify:fast passed'); }
  catch { console.error('❌ verify:fast failed'); }
  running = false;
}
watch('src', { recursive: true }, () => run());
console.log('Watching src/ for changes… (Ctrl+C to exit)');
run();
