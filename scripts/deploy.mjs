import { access } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
function fail(message) {
  // Surface missing settings in the Actions summary, without exposing values.
  console.error(`${process.env.GITHUB_ACTIONS ? '::error::' : ''}${message}`);
  process.exit(1);
}
const domain = process.env.SURGE_DOMAIN || 'tianyuan-yuyou.surge.sh';
if (!/^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(domain)) {
  fail('SURGE_DOMAIN 必須是主機名稱，不含 https://、路徑或埠號。');
}
const missing = [];
for (const name of ['SURGE_TOKEN', 'SURGE_LOGIN']) {
  if (!process.env[name]?.trim()) missing.push(name);
}
if (missing.length) fail(`缺少 ${missing.join('、')}：請在此倉庫的 GitHub Actions secrets 設定，不要把憑證寫進 git。`);
await access(join(root, 'dist/index.html'));
const cli = join(root, 'node_modules/surge/bin/surge');
await access(cli);
const result = spawnSync(process.execPath, [cli, '--project', join(root, 'dist'), '--domain', domain], {
  cwd: root,
  env: process.env,
  stdio: ['ignore', 'inherit', 'inherit'],
});
if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status || 1);
console.log(`已發布：https://${domain}`);
