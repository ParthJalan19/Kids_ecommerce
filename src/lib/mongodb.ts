import { Db, MongoClient } from "mongodb";

declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

export function isMongoConfigured(): boolean {
  return Boolean(process.env.MONGODB_URI && process.env.MONGODB_URI.trim());
}

export async function getMongoDb(): Promise<Db | null> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) return null;

  try {
    if (!globalThis._mongoClientPromise) {
      const client = new MongoClient(uri, {
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000,
      });
      globalThis._mongoClientPromise = client.connect();
    }
    const client = await globalThis._mongoClientPromise;
    const dbName = process.env.MONGODB_DB_NAME?.trim() || "aaroha_kids";
    return client.db(dbName);
  } catch (err) {
    console.error("MongoDB connection error (falling back to local store):", err);
    globalThis._mongoClientPromise = undefined;
    return null;
  }
}
