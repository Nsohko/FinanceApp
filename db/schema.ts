import { int, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const assets = sqliteTable("assets", {
  id: int("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  type: text("type"), // bank | investment | cash | other
  balance: real("balance").notNull(),
  currency: text("currency").default("USD"),
  createdAt: int("created_at"),
});

export const debits = sqliteTable("debits", {
  id: int("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  amount: real("amount").notNull(),
  dueDate: int("due_date"),
  category: text("category"), // expense | bill | subscription | other
  isRecurring: int("is_recurring", { mode: "boolean" }),
  createdAt: int("created_at"),
});
