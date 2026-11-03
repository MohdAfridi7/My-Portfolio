import { MongoClient, type Db } from 'mongodb';

const uri = process.env.MONGODB_URI;

declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

/** Returns the database, or null when MONGODB_URI is not configured. */
export async function getDb(): Promise<Db | null> {
  if (!uri) return null;
  if (!global._mongoClientPromise) {
    global._mongoClientPromise = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 }).connect().catch((e) => {
      global._mongoClientPromise = undefined;
      throw e;
    });
  }
  const client = await global._mongoClientPromise;
  return client.db(process.env.MONGODB_DB || 'portfolio');
}

export const hasDb = () => Boolean(uri);
