import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getDatabase } from './src/server/database/connection.ts';
import { runFuneralOrdersMigration } from './src/server/database/migrations/001_create_funeral_orders_table.ts';
import { createFuneralRouter } from './src/server/routes/funeralRoutes.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer(): Promise<void> {
  const app = express();
  const port = Number(process.env.PORT ?? 3000);

  app.use(express.json({ limit: '64kb' }));

  const db = getDatabase();
  runFuneralOrdersMigration(db, { seedIfEmpty: true });

  app.use('/api', createFuneralRouter(db));

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.resolve(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`RitualCalc server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start RitualCalc server:', err);
  process.exit(1);
});
