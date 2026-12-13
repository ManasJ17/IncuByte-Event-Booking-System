import './config/loadEnv';
import mongoose from 'mongoose';
import { app } from './app';

async function start() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is required.');
  await mongoose.connect(uri);
  const port = Number(process.env.PORT || 4000);
  const server = app.listen(port, () => console.log(`Event Booking API listening on port ${port}`));
  const shutdown = async () => {
    server.close();
    await mongoose.disconnect();
  };
  process.once('SIGINT', () => void shutdown());
  process.once('SIGTERM', () => void shutdown());
}

start().catch((error: unknown) => {
  const reason = error instanceof Error ? error.message : 'Unknown startup error.';
  console.error(`Unable to start the API server: ${reason.replace(/mongodb(?:\+srv)?:\/\/\S+/gi, '[database URL redacted]')}`);
  process.exitCode = 1;
});
