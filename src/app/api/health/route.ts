import { NextResponse } from "next/server";
import { getMongoDb, isMongoConfigured } from "@/lib/mongodb";

export async function GET() {
  const configured = isMongoConfigured();
  const dbName = process.env.MONGODB_DB_NAME || "aaroha_kids";

  if (!configured) {
    return NextResponse.json({
      status: "ok",
      database: "local_fallback",
      configured: false,
      dbName,
      message: "Set MONGODB_URI in .env.local or Netlify Environment Variables to connect MongoDB Atlas.",
    });
  }

  try {
    const db = await getMongoDb();
    if (!db) {
      return NextResponse.json(
        {
          status: "degraded",
          database: "local_fallback",
          configured: true,
          dbName,
          message: "MONGODB_URI is set, but connection failed. Check Atlas username/password and Network Access (0.0.0.0/0).",
        },
        { status: 503 }
      );
    }

    await db.command({ ping: 1 });
    const collections = (await db.listCollections().toArray()).map((c) => c.name);

    return NextResponse.json({
      status: "ok",
      database: "mongodb",
      configured: true,
      dbName,
      collections,
    });
  } catch (err) {
    return NextResponse.json(
      {
        status: "error",
        database: "local_fallback",
        configured: true,
        error: err instanceof Error ? err.message : "Unknown MongoDB error",
      },
      { status: 500 }
    );
  }
}
