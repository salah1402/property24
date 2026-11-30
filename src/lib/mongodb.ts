import dns from 'node:dns';
import mongoose from 'mongoose';

// Ensure SRV DNS resolution works on networks where local DNS blocks _mongodb._tcp
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch {
  // Ignore if environment disallows overriding DNS servers
}

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global.mongooseCache ?? { conn: null, promise: null };
global.mongooseCache = cached;

export function isMongoConfigured(): boolean {
  const uri = process.env.MONGODB_URI;
  return Boolean(
    uri &&
      uri.trim().length > 0 &&
      !uri.includes('<username>') &&
      !uri.includes('<password>')
  );
}

export async function connectToMongo(): Promise<typeof mongoose | null> {
  if (!isMongoConfigured()) {
    return null;
  }

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const uri = process.env.MONGODB_URI as string;
    cached.promise = mongoose
      .connect(uri, {
        bufferCommands: false,
        serverSelectionTimeoutMS: 5000,
      })
      .then((m) => m);
  }

  try {
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (err) {
    cached.promise = null;
    console.warn('[NilamTrust] MongoDB connection failed, using in-memory fallback:', err);
    return null;
  }
}
