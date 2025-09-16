import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { BuyerForm } from '@/components/BuersForm';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default async function NewBuyerPage() {
  const session = await getServerSession(authOptions);
  
  if (!session?.user) {
    redirect('/auth/signin');
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <Link
          href="/buyers"
          className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Buyers
        </Link>
      </div>

      <div className="bg-white shadow-sm rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900">Create New Buyer Lead</h1>
            <p className="mt-2 text-sm text-gray-600">
              Enter the buyer information to create a new lead record.
            </p>
          </div>

          <BuyerForm mode="create" />
        </div>
      </div>
    </div>
  );
}