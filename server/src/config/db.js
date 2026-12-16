import mongoose from 'mongoose';

/**
 * Connect to local or configured MongoDB instance with resilient logging.
 */
export async function connectDatabase() {
  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/pulsework_ems';
  mongoose.set('strictQuery', true);
  await mongoose.connect(mongoUri);
  console.log(`[DB] Connected to MongoDB at ${mongoUri}`);
}
