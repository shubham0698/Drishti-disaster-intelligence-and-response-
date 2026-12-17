/**
 * DRISHTI Full-Stack Application Entry Point
 * Automatically launches the DRISHTI Emergency Intelligence Core
 */
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

const distServer = path.resolve(process.cwd(), 'dist', 'server.cjs');

if (fs.existsSync(distServer)) {
  console.log('[DRISHTI] Launching compiled production server...');
  import(distServer);
} else {
  console.log('[DRISHTI] Launching development server with tsx...');
  const child = spawn('npx', ['tsx', 'server.ts'], {
    stdio: 'inherit',
    shell: true,
    env: process.env
  });

  child.on('exit', (code) => {
    process.exit(code ?? 0);
  });
}
