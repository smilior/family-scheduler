import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

// Drizzle ORM 1.0: 簡略化された初期化
export const db = drizzle({
  connection: {
    url: process.env.TURSO_DATABASE_URL!,
    authToken: process.env.TURSO_AUTH_TOKEN,
  },
  schema,
});
