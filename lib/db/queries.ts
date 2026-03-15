import { and, eq, gte, lte, sql } from "drizzle-orm";

import { db } from "./index";
import { assets, debits } from "@/db/schema";

export type Asset = typeof assets.$inferSelect;
export type AssetInsert = typeof assets.$inferInsert;
export type Debit = typeof debits.$inferSelect;
export type DebitInsert = typeof debits.$inferInsert;

export type EntryKind = 'asset' | 'debit';

export type AssetDebitEntry = 
  | { kind: 'asset'; id: number; name: string; amount: number; type?: string | null; createdAt?: number | null }
  | { kind: 'debit'; id: number; name: string; amount: number; category?: string | null; createdAt?: number | null };

export type AssetFilters = {
  type?: string;
  minAmount?: number;
  maxAmount?: number;
  minDate?: number;
  maxDate?: number;
};

export type DebitFilters = {
  category?: string;
  minAmount?: number;
  maxAmount?: number;
  minDate?: number;
  maxDate?: number;
};

export function getAssets(filters?: AssetFilters): Asset[] {
  if (!filters) return db.select().from(assets).all();
  const conditions = [];
  if (filters.type) conditions.push(sql`lower(trim(coalesce(${assets.type}, ''))) = lower(trim(${filters.type}))`);
  if (filters.minAmount != null) conditions.push(gte(assets.balance, filters.minAmount));
  if (filters.maxAmount != null) conditions.push(lte(assets.balance, filters.maxAmount));
  if (filters.minDate != null) conditions.push(sql`coalesce(${assets.createdAt}, 0) >= ${filters.minDate}`);
  if (filters.maxDate != null) conditions.push(sql`coalesce(${assets.createdAt}, 0) <= ${filters.maxDate}`);
  if (conditions.length === 0) return db.select().from(assets).all();
  return db.select().from(assets).where(and(...conditions)).all();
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

export function getDebits(filters?: DebitFilters): Debit[] {
  if (!filters) return db.select().from(debits).all();
  const conditions = [];
  if (filters.category) conditions.push(sql`lower(trim(coalesce(${debits.category}, ''))) = lower(trim(${filters.category}))`);
  if (filters.minAmount != null) conditions.push(gte(debits.amount, filters.minAmount));
  if (filters.maxAmount != null) conditions.push(lte(debits.amount, filters.maxAmount));
  if (filters.minDate != null) conditions.push(sql`coalesce(${debits.createdAt}, 0) >= ${filters.minDate}`);
  if (filters.maxDate != null) conditions.push(sql`coalesce(${debits.createdAt}, 0) <= ${filters.maxDate}`);
  if (conditions.length === 0) return db.select().from(debits).all();
  return db.select().from(debits).where(and(...conditions)).all();
}

export function getCombinedEntries(
  assetFilters?: AssetFilters,
  debitFilters?: DebitFilters,
  kindFilter?: 'asset' | 'debit' | 'all'
): AssetDebitEntry[] {
  const assetList = kindFilter === 'debit' ? [] : getAssets(assetFilters);
  const debitList = kindFilter === 'asset' ? [] : getDebits(debitFilters);
  const entries: AssetDebitEntry[] = [
    ...assetList.map((a) => ({
      kind: 'asset' as const,
      id: a.id,
      name: a.name,
      amount: a.balance,
      type: a.type,
      createdAt: a.createdAt,
    })),
    ...debitList.map((d) => ({
      kind: 'debit' as const,
      id: d.id,
      name: d.name,
      amount: d.amount,
      category: d.category,
      createdAt: d.createdAt,
    })),
  ];
  entries.sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
  return entries;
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
