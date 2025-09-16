import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { users, buyers } from '../src/lib/db/schema';
import * as dotenv from 'dotenv';

dotenv.config();

const connectionString = process.env.DATABASE_URL!;

async function main() {
  const client = postgres(connectionString, { max: 1 });
  const db = drizzle(client);

  console.log('Seeding database...');

  // Create demo users
  const [demoUser, adminUser] = await db
    .insert(users)
    .values([
      {
        email: 'demo@example.com',
        name: 'Demo User',
        role: 'user',
      },
      {
        email: 'admin@example.com',
        name: 'Admin User',
        role: 'admin',
      },
    ])
    .onConflictDoNothing()
    .returning();

  console.log('Created users:', { demoUser, adminUser });

  // Create sample buyers
  if (demoUser) {
    await db
      .insert(buyers)
      .values([
        {
          fullName: 'John Doe',
          email: 'john@example.com',
          phone: '9876543210',
          city: 'Chandigarh',
          propertyType: 'Apartment',
          bhk: '2',
          purpose: 'Buy',
          budgetMin: 5000000,
          budgetMax: 7000000,
          timeline: '0-3m',
          source: 'Website',
          status: 'New',
          notes: 'Looking for ready to move property',
          tags: ['urgent', 'family'],
          ownerId: demoUser.id,
        },
        {
          fullName: 'Jane Smith',
          email: 'jane@example.com',
          phone: '9876543211',
          city: 'Mohali',
          propertyType: 'Villa',
          bhk: '3',
          purpose: 'Buy',
          budgetMin: 8000000,
          budgetMax: 12000000,
          timeline: '3-6m',
          source: 'Referral',
          status: 'Qualified',
          notes: 'Interested in villa with garden',
          tags: ['luxury', 'garden'],
          ownerId: demoUser.id,
        },
        {
          fullName: 'Mike Johnson',
          phone: '9876543212',
          city: 'Zirakpur',
          propertyType: 'Plot',
          purpose: 'Buy',
          budgetMin: 3000000,
          timeline: '>6m',
          source: 'Walk-in',
          status: 'Contacted',
          notes: 'Wants to build custom home',
          tags: ['investment'],
          ownerId: demoUser.id,
        },
      ])
      .onConflictDoNothing();

    console.log('Created sample buyers');
  }

  console.log('Database seeded successfully!');
  await client.end();
}

main().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});