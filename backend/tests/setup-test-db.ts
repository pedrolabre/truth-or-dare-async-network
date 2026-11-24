import { execSync } from 'child_process';
import dotenv from 'dotenv';

function assertSafeTestDatabaseUrl(rawUrl: string | undefined) {
  if (!rawUrl) {
    throw new Error('TEST_DATABASE_URL não configurada para o reset de testes.');
  }

  const parsed = new URL(rawUrl);
  const isLocalHost =
    parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
  const dbName = parsed.pathname.replace(/^\/+/, '');

  if (!isLocalHost || !dbName.endsWith('_test')) {
    throw new Error(
      `Reset abortado por segurança: TEST_DATABASE_URL deve apontar para localhost e banco terminado em _test (recebido host=${parsed.hostname}, db=${dbName}).`,
    );
  }
}

export default async function setup() {
  dotenv.config({ path: '.env.test' });

  assertSafeTestDatabaseUrl(process.env.TEST_DATABASE_URL);

  console.log('🔄 Resetando banco de testes...');

  execSync('npx prisma migrate reset --force', {
    stdio: 'inherit',
    env: {
      ...process.env,
      DATABASE_URL: process.env.TEST_DATABASE_URL,
      DIRECT_URL: process.env.TEST_DATABASE_URL,
    },
  });

  console.log('✅ Banco de testes pronto');
}
