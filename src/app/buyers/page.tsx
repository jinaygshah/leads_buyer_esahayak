import { Suspense } from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { BuyerService } from '@/lib/services/buyer.service';
import { BuyerFilterSchema, type BuyerFilter } from '@/lib/validation/schema';
import { BuyersTable } from '@/components/BuyersTable';
import { BuyersHeader } from '@/components/BuyersHeader';
import { BuyersFilters } from '@/components/BuyersFilters';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { EmptyState } from '@/components/EmptyState';

const buyerService = new BuyerService();

interface BuyersPageProps {
  searchParams: { [key: string]: string | string[] | undefined };
}

export default async function BuyersPage({ searchParams }: BuyersPageProps) {
  const session = await getServerSession(authOptions);
  
  if (!session?.user) {
    redirect('/auth/signin');
  }

  // Parse and validate search params
  const filters: BuyerFilter = BuyerFilterSchema.parse({
    page: searchParams.page || '1',
    search: searchParams.search || undefined,
    city: searchParams.city || undefined,
    propertyType: searchParams.propertyType || undefined,
    status: searchParams.status || undefined,
    timeline: searchParams.timeline || undefined,
    sortBy: searchParams.sortBy || 'updatedAt',
    sortOrder: searchParams.sortOrder || 'desc',
  });

  const result = await buyerService.getBuyers(filters);

  return (
    <div className="space-y-6">
      <BuyersHeader />
      
      <div className="bg-white shadow-sm rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <BuyersFilters filters={filters} />
          
          <div className="mt-6">
            {result.buyers.length === 0 ? (
              <EmptyState
                title="No buyers found"
                description={
                  Object.keys(filters).some(key => 
                    filters[key as keyof BuyerFilter] !== undefined && 
                    key !== 'page' && 
                    key !== 'sortBy' && 
                    key !== 'sortOrder'
                  )
                    ? "Try adjusting your search criteria or filters."
                    : "Get started by creating your first buyer lead."
                }
                action={{
                  label: "Create Lead",
                  href: "/buyers/new"
                }}
              />
            ) : (
              <Suspense fallback={<LoadingSpinner />}>
                <BuyersTable 
                  buyers={result.buyers} 
                  pagination={result.pagination}
                  filters={filters}
                />
              </Suspense>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}