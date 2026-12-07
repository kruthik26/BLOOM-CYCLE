import mongoose from 'mongoose';

let isConnected = false;

export async function connectDB(): Promise<void> {
  if (isConnected) return;

  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/bloomcycle';
  mongoose.set('strictQuery', true);

  await mongoose.connect(uri);
  isConnected = true;
  console.log('[BloomCycle DB] Connected to MongoDB');
}

export function getDBStatus(): { connected: boolean; readyState: number } {
  return {
    connected: mongoose.connection.readyState === 1,
    readyState: mongoose.connection.readyState,
  };
}
