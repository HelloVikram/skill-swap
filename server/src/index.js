import express from 'express';
import cors from 'cors';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { driver, closeDatabase } from './db/cognodb.js';
import matchesRouter from './routes/matches.js';
import peopleRouter from './routes/people.js';

const app = express();
const port = process.env.PORT || 3001;
const currentDirectory = dirname(fileURLToPath(import.meta.url));

app.use(cors());
app.use(express.json());
app.use(express.static(join(currentDirectory, '../../client')));

app.get('/api/health', async (_req, res) => {
  try {
    await driver.verifyConnectivity();
    res.json({ status: 'connected' });
  } catch {
    res.status(503).json({ status: 'unavailable', error: 'The database is currently unreachable.' });
  }
});

app.use('/api/matches', matchesRouter);
app.use('/api/people', peopleRouter);

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(503).json({ error: 'We could not reach the database. Please try again shortly.' });
});

const server = app.listen(port, () => console.log(`API running at http://localhost:${port}`));

async function stopServer() {
  server.close();
  await closeDatabase();
}

process.on('SIGINT', stopServer);
process.on('SIGTERM', stopServer);
