import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect, notFound } from 'next/navigation';
import { BuyerService } from '@/lib/services/buyer.service';
import { BuyerForm } from '@/components/BuersForm';
import { BuyerHistory } from '@/components/BuyersHistory';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

const buyerService = new BuyerService();

interface BuyerDetailPageProps {
  params: { id: string };
}

export default async function BuyerDetailPage({ params }: BuyerDetailPageProps) {
  const session = await getServerSession(authOptions);
  
  if (!session?.user) {
    redirect('/auth/signin');
  }

  const result = await buyerService.getBuyerWithHistory(params.id);
  
  if (!result) {
    notFound();
  }

  const { buyer, history } = result;
  const canEdit = buyer.ownerId === session.user.id || session.user.role === 'admin';

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <Link
          href="/buyers"
          className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Buyers
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Form */}
        <div className="lg:col-span-2">
          <div className="bg-white shadow-sm rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900">
                  {canEdit ? 'Edit Buyer Lead' : 'View Buyer Lead'}
                </h1>
                <p className="mt-2 text-sm text-gray-600">
                  {canEdit 
                    ? 'Update the buyer information as needed.'
                    : 'You can view this buyer lead but cannot edit it.'
                  }
                </p>
              </div>

              <BuyerForm 
                mode="edit" 
                buyer={buyer}
                readOnly={!canEdit}
              />
            </div>
          </div>
        </div>

        {/* History Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-white shadow-sm rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">
                Recent Changes
              </h2>
              
              <BuyerHistory history={history} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}