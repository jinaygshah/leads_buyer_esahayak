import { db } from '../db';
import { buyers, buyerHistory, type Buyer, type NewBuyer } from '../db/schema';
import { eq, and, ilike, or, desc, asc, count } from 'drizzle-orm';
import type { BuyerFilter, BuyerCreateInput, BuyerUpdateInput } from '../validation/schema';

export class BuyerService {
  async createBuyer(data: BuyerCreateInput, ownerId: string): Promise<Buyer> {
    const [buyer] = await db.transaction(async (tx) => {
      // Explicitly map fields to avoid type mismatch
      const [newBuyer] = await tx.insert(buyers).values({
        fullName: data.fullName,
        phone: data.phone,
        email: data.email ?? null,
        city: data.city,
        propertyType: data.propertyType,
        bhk: data.bhk,
        budgetMin: data.budgetMin ?? null,
        budgetMax: data.budgetMax ?? null,
        timeline: data.timeline,
        status: data.status,
        notes: data.notes ?? null,
        ownerId,
      }).returning();

      await tx.insert(buyerHistory).values({
        buyerId: newBuyer.id,
        changedBy: ownerId,
        diff: { created: { old: null, new: 'Record created' } },
      });

      return [newBuyer];
    });

    return buyer;
  }

  async updateBuyer(id: string, data: BuyerUpdateInput, userId: string): Promise<Buyer> {
    const existingBuyer = await this.getBuyerById(id);
    if (!existingBuyer) throw new Error('Buyer not found');

    // Concurrency check
    if (existingBuyer.updatedAt.toISOString() !== data.updatedAt) {
      throw new Error('Record has been modified. Please refresh and try again.');
    }

    // Ownership check
    if (existingBuyer.ownerId !== userId) {
      throw new Error('Not authorized to update this buyer');
    }

    // Calculate diff
    const diff: Record<string, { old: any; new: any }> = {};
    (Object.keys(data) as (keyof BuyerUpdateInput)[]).forEach((key) => {
      if (key !== 'id' && key !== 'updatedAt' && data[key] !== existingBuyer[key as keyof Buyer]) {
        diff[key] = {
          old: existingBuyer[key as keyof Buyer],
          new: data[key],
        };
      }
    });

    const [updatedBuyer] = await db.transaction(async (tx) => {
      const [updated] = await tx
        .update(buyers)
        .set({
          fullName: data.fullName ?? existingBuyer.fullName,
          phone: data.phone ?? existingBuyer.phone,
          email: data.email ?? null,
          city: data.city ?? existingBuyer.city,
          propertyType: data.propertyType ?? existingBuyer.propertyType,
          bhk: data.bhk ?? existingBuyer.bhk,
          budgetMin: data.budgetMin ?? null,
          budgetMax: data.budgetMax ?? null,
          timeline: data.timeline ?? existingBuyer.timeline,
          status: data.status ?? existingBuyer.status,
          notes: data.notes ?? existingBuyer.notes,
          updatedAt: new Date(),
        })
        .where(eq(buyers.id, id))
        .returning();

      if (Object.keys(diff).length > 0) {
        await tx.insert(buyerHistory).values({
          buyerId: id,
          changedBy: userId,
          diff,
        });
      }

      return [updated];
    });

    return updatedBuyer;
  }

  async getBuyerById(id: string): Promise<Buyer | null> {
    const [buyer] = await db.select().from(buyers).where(eq(buyers.id, id));
    return buyer ?? null;
  }

  async getBuyerWithHistory(id: string) {
    const buyer = await this.getBuyerById(id);
    if (!buyer) return null;

    const history = await db
      .select({
        id: buyerHistory.id,
        changedAt: buyerHistory.changedAt,
        diff: buyerHistory.diff,
        changedBy: buyerHistory.changedBy,
      })
      .from(buyerHistory)
      .where(eq(buyerHistory.buyerId, id))
      .orderBy(desc(buyerHistory.changedAt))
      .limit(5);

    return { buyer, history };
  }

  async getBuyers(filters: BuyerFilter) {
    let query = db.select().from(buyers);
    const conditions = [];

    if (filters.search) {
      const searchTerm = `%${filters.search}%`;
      conditions.push(
        or(
          ilike(buyers.fullName, searchTerm),
          ilike(buyers.phone, searchTerm),
          ilike(buyers.email, searchTerm)
        )
      );
    }

    if (filters.city) conditions.push(eq(buyers.city, filters.city));
    if (filters.propertyType) conditions.push(eq(buyers.propertyType, filters.propertyType));
    if (filters.status) conditions.push(eq(buyers.status, filters.status));
    if (filters.timeline) conditions.push(eq(buyers.timeline, filters.timeline));

    if (conditions.length > 0) query = query.where(and(...conditions));

    const sortField = buyers[filters.sortBy as keyof typeof buyers] || buyers.id;
    query = query.orderBy(filters.sortOrder === 'asc' ? asc(sortField) : desc(sortField));

    const pageSize = 10;
    const offset = (filters.page - 1) * pageSize;
    query = query.limit(pageSize).offset(offset);

    const results = await query;

    let countQuery = db.select({ count: count() }).from(buyers);
    if (conditions.length > 0) countQuery = countQuery.where(and(...conditions));
    const [{ count: totalCount }] = await countQuery;

    return {
      buyers: results,
      pagination: {
        page: filters.page,
        pageSize,
        totalCount,
        totalPages: Math.ceil(totalCount / pageSize),
      },
    };
  }

  async deleteBuyer(id: string, userId: string): Promise<void> {
    const buyer = await this.getBuyerById(id);
    if (!buyer) throw new Error('Buyer not found');
    if (buyer.ownerId !== userId) throw new Error('Not authorized to delete this buyer');

    await db.delete(buyers).where(eq(buyers.id, id));
  }

  async createBuyersFromCsv(validRows: any[], ownerId: string): Promise<Buyer[]> {
    return db.transaction(async (tx) => {
      const createdBuyers: Buyer[] = [];

      for (const row of validRows) {
        const [buyer] = await tx.insert(buyers).values({
          fullName: row.fullName,
          phone: row.phone,
          email: row.email ?? null,
          city: row.city,
          propertyType: row.propertyType,
          bhk: row.bhk,
          budgetMin: row.budgetMin ?? null,
          budgetMax: row.budgetMax ?? null,
          tags: row.tags ? row.tags.split(',').map((t: string) => t.trim()) : [],
          ownerId,
        }).returning();

        await tx.insert(buyerHistory).values({
          buyerId: buyer.id,
          changedBy: ownerId,
          diff: { imported: { old: null, new: 'Imported from CSV' } },
        });

        createdBuyers.push(buyer);
      }

      return createdBuyers;
    });
  }
}
