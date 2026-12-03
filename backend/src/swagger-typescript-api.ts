import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';

import { APIS, API_BASE_URL } from './config/index';

const execFileAsync = promisify(execFile);

const PATH_TO_OUTPUT_DIR = path.resolve(process.cwd(), './src/data-contracts');

// Run the generator's CLI with the current node binary instead of `npx`: on Windows `npx` is
// `npx.cmd`, which execFile cannot start without a shell (spawn npx ENOENT).
const resolveGeneratorCli = (): string => {
  const pkgDir = path.resolve(process.cwd(), 'node_modules/swagger-typescript-api');
  const pkg = JSON.parse(fs.readFileSync(path.join(pkgDir, 'package.json'), 'utf8'));
  const bin = typeof pkg.bin === 'string' ? pkg.bin : pkg.bin['swagger-typescript-api'];
  return path.join(pkgDir, bin);
};

const main = async () => {
  console.warn('Downloading and generating api-docs..');
  const generatorCli = resolveGeneratorCli();

  // execFile runs each binary directly (no shell), so the API base URL and path segments
  // interpolated into the arguments below are passed literally and can never be interpreted
  // as shell commands.
  for (const api of APIS) {
    const apiDir = path.join(PATH_TO_OUTPUT_DIR, api.name);
    const swaggerPath = path.join(apiDir, 'swagger.json');

    if (!fs.existsSync(apiDir)) {
      fs.mkdirSync(apiDir, { recursive: true });
    }

    try {
      await execFileAsync('curl', ['-o', swaggerPath, `${API_BASE_URL}/${api.name}/${api.version}/api-docs`]);
      console.warn(`- ${api.name} ${api.version}`);

      const { stdout, stderr } = await execFileAsync(process.execPath, [
        generatorCli,
        'generate',
        '--modular',
        '-p',
        swaggerPath,
        '-o',
        apiDir,
        '--no-client',
        '--clean-output',
        '--extract-enums',
      ]);
      if (stderr) {
        console.error(`stderr: ${stderr}`);
      }
      console.warn(`Data-contract-generator: ${stdout}`);
    } catch (error) {
      console.error(`error: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
};

main();
