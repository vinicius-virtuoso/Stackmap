import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import type * as schema from "./schema.js";

export const DB = Symbol("DB");
export type Db = NodePgDatabase<typeof schema>;
