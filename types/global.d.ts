import type { Mongoose } from 'mongoose';

declare global {
  // Allows caching the Mongoose connection across hot-reloads in Next.js dev mode
  var mongoose: { conn: Mongoose | null; promise: Promise<Mongoose> | null };
}

export {};
