'use client';

import Link from 'next/link';
import { Plus, Upload, Download } from 'lucide-react';
import { useState } from 'react';
import { ImportModal } from './ImportModal';

export function BuyersHeader() {
  const [showImport, setShowImport] = useState(false);

  const handleExport = () => {
    const params = new URLSearchParams(window.location.search);
    window.location.href = `/api/buyers/export?${params.toString()}`;
  };

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Buyer Leads</h1>
          <p className="mt-2 text-sm text-gray-700">
            Manage and track your buyer leads effectively
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => setShowImport(true)}
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
          >
            <Upload className="mr-2 h-4 w-4" />
            Import CSV
          </button>
          
          <button
            onClick={handleExport}
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
          >
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </button>
          
          <Link
            href="/buyers/new"
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
          >
            <Plus className="mr-2 h-4 w-4" />
            New Lead
          </Link>
        </div>
      </div>

      <ImportModal 
        isOpen={showImport} 
        onClose={() => setShowImport(false)} 
      />
    </>
  );
}