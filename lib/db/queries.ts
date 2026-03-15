import { eq, sql } from "drizzle-orm";

import { db } from "./index";
import { assets, debits } from "@/db/schema";

export type Asset = typeof assets.$inferSelect;
export type AssetInsert = typeof assets.$inferInsert;
export type Debit = typeof debits.$inferSelect;
export type DebitInsert = typeof debits.$inferInsert;

export function getAssets(): Asset[] {
  return db.select().from(assets).all();
}

export function addAsset(data: AssetInsert): Asset {
  const result = db
    .insert(assets)
    .values({
      ...data,
      createdAt: data.createdAt ?? Math.floor(Date.now() / 1000),
    })
    .returning()
    .get();
  if (!result) throw new Error('Insert failed');
  return result;
}

export function updateAsset(id: number, data: Partial<AssetInsert>): Asset {
  const result = db.update(assets).set(data).where(eq(assets.id, id)).returning().get();
  if (!result) throw new Error('Update failed');
  return result;
}

export function deleteAsset(id: number): void {
  db.delete(assets).where(eq(assets.id, id));
}

export function getDebits(): Debit[] {
  return db.select().from(debits).all();
}

export function addDebit(data: DebitInsert): Debit {
  const result = db
    .insert(debits)
    .values({
      ...data,
      createdAt: data.createdAt ?? Math.floor(Date.now() / 1000),
    })
    .returning()
    .get();
  if (!result) throw new Error('Insert failed');
  return result;
}

export function updateDebit(id: number, data: Partial<DebitInsert>): Debit {
  const result = db.update(debits).set(data).where(eq(debits.id, id)).returning().get();
  if (!result) throw new Error('Update failed');
  return result;
}

export function deleteDebit(id: number): void {
  db.delete(debits).where(eq(debits.id, id));
}

/** Total balance = sum(assets) - sum(debits) (net worth) */
export function getTotalBalance(): number {
  const assetsRow = db.select({ total: sql<number>`coalesce(sum(${assets.balance}), 0)` }).from(assets).get();
  const debitsRow = db.select({ total: sql<number>`coalesce(sum(${debits.amount}), 0)` }).from(debits).get();
  const assetsSum = assetsRow?.total ?? 0;
  const debitsSum = debitsRow?.total ?? 0;
  return assetsSum - debitsSum;
}
