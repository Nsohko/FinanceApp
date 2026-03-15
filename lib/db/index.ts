import * as SQLite from "expo-sqlite";
import { drizzle } from "drizzle-orm/expo-sqlite";

import * as schema from "@/db/schema";

const expo = SQLite.openDatabaseSync("finance.db");
export const db = drizzle(expo, { schema });
