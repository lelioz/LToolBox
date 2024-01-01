// 依私人 repo 的 site-manifest.json，把每個工具加密後放進本網站。
// 用法：node tools/publish.mjs <私人 toolbox repo 路徑>
// 社團網站已經搬到 lelioz/hp，這裡不再發布 public/；public/ 只留轉址頁。
// site-manifest.json 格式：[{"id":"gamemakers-daily","name":"…","desc":"…","src":"gamemakers-daily/index.html","updated":"YYYY-MM-DD"}]
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const site = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = process.argv[2];
if (!src) { console.error('usage: node tools/publish.mjs <toolbox-repo-path>'); process.exit(1); }
const key = join(site, 'vault-key.json');
const enc = (i, o) => execFileSync(process.execPath, [join(site, 'tools/encrypt.mjs'), key, i, o], { stdio: 'inherit' });

const list = JSON.parse(readFileSync(join(src, 'site-manifest.json'), 'utf8'));
for (const t of list) {
  if (!/^[a-z0-9-]+$/.test(t.id)) throw new Error('bad id: ' + t.id);
  enc(join(src, t.src), join(site, 'tools', t.id + '.enc'));
}
const tmp = join(mkdtempSync(join(tmpdir(), 'ltb-')), 'manifest.json');
writeFileSync(tmp, JSON.stringify(list.map(({ src, ...rest }) => rest)));
enc(tmp, join(site, 'tools/manifest.enc'));
