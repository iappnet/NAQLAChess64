import { spawnSync } from 'node:child_process';
import { basename } from 'node:path';
export function pnpm(args, capture = false) {
  const cli = process.env.npm_execpath;
  const viaNode = cli && /^(?:pnpm|pnpm\.cjs|pnpm\.js)$/.test(basename(cli));
  const command = viaNode ? process.execPath : process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm';
  return spawnSync(command, viaNode ? [cli, ...args] : args, {
    stdio: capture ? 'pipe' : 'inherit', encoding:'utf8', maxBuffer:64*1024*1024,
    shell: !viaNode && process.platform === 'win32'
  });
}
export function requireSuccess(result, label) {
  if (result.error || result.status !== 0) throw new Error(`${label} failed (exit ${result.status ?? 'unknown'}): ${result.error?.message ?? ''}`);
}
