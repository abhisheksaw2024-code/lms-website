import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';

const testFiles = readdirSync(join(process.cwd(), 'src'))
  .filter((f) => f.endsWith('.test.js'))
  .sort()
  .map((f) => `src/${f}`);

const result = spawnSync(
  process.execPath,
  ['--test', ...testFiles],
  {
    stdio: 'inherit',
    env: {
      ...process.env,
      NODE_ENV: 'test',
      USE_IN_MEMORY_TESTS: 'true',
    },
  }
);

process.exit(result.status ?? 1);
