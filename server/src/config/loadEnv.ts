import { existsSync } from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';

const currentDirectoryEnv = path.resolve(process.cwd(), '.env');
const environmentPath = process.env.ENV_FILE ||
  (existsSync(currentDirectoryEnv) ? currentDirectoryEnv : path.resolve(process.cwd(), '..', '.env'));

dotenv.config({ path: environmentPath });
