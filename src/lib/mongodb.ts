import dns from "dns";
import { Db, MongoClient } from "mongodb";

declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

export function isMongoConfigured(): boolean {
  const uri = process.env.MONGODB_URI?.trim();
  return Boolean(
    uri && !uri.includes("<db_username>") && !uri.includes("<db_password>")
  );
}

async function connectWithSrvFallback(uri: string): Promise<MongoClient> {
  const opts = {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 5000,
  };
  try {
    const client = new MongoClient(uri, opts);
    return await client.connect();
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code;
    if (code === "ECONNREFUSED" || code === "ESERVFAIL" || code === "ENOTFOUND") {
      // Retry with public DNS (fixes Windows ISP router SRV lookup failures)
      try {
        dns.setServers(["8.8.8.8", "1.1.1.1"]);
      } catch {
        // ignore
      }
      const retryClient = new MongoClient(uri, opts);
      return await retryClient.connect();
    }
    throw err;
  }
}

export async function getMongoDb(): Promise<Db | null> {
  if (!isMongoConfigured()) return null;
  const uri = process.env.MONGODB_URI!.trim();

  try {
    if (!globalThis._mongoClientPromise) {
      globalThis._mongoClientPromise = connectWithSrvFallback(uri);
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
