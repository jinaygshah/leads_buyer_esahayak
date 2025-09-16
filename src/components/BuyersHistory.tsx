'use client';

import { formatDistanceToNow } from 'date-fns';
import { Clock } from 'lucide-react';

interface HistoryEntry {
  id: string;
  changedAt: Date;
  diff: Record<string, { old: any; new: any }>;
  changedBy: string;
}

interface BuyerHistoryProps {
  history: HistoryEntry[];
}

export function BuyerHistory({ history }: BuyerHistoryProps) {
  if (history.length === 0) {
    return (
      <div className="text-center py-6">
        <Clock className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">No history yet</h3>
        <p className="mt-1 text-sm text-gray-500">
          Changes to this buyer will appear here.
        </p>
      </div>
    );
  }

  const formatValue = (value: any): string => {
    if (value === null || value === undefined) return 'empty';
    if (Array.isArray(value)) return value.join(', ');
    if (typeof value === 'boolean') return value ? 'Yes' : 'No';
    return String(value);
  };

  return (
    <div className="flow-root">
      <ul className="-mb-8">
        {history.map((entry, index) => (
          <li key={entry.id}>
            <div className="relative pb-8">
              {index !== history.length - 1 && (
                <span
                  className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200"
                  aria-hidden="true"
                />
              )}
              <div className="relative flex space-x-3">
                <div>
                  <span className="h-8 w-8 rounded-full bg-primary-500 flex items-center justify-center ring-8 ring-white">
                    <Clock className="h-4 w-4 text-white" />
                  </span>
                </div>
                <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                  <div className="space-y-2">
                    {Object.entries(entry.diff).map(([field, change]) => (
                      <div key={field} className="text-sm">
                        <span className="font-medium text-gray-900 capitalize">
                          {field.replace(/([A-Z])/g, ' $1').trim()}
                        </span>
                        {field === 'created' || field === 'imported' ? (
                          <div className="text-gray-600 mt-1">
                            {change.new}
                          </div>
                        ) : (
                          <div className="mt-1">
                            <div className="text-red-600 line-through">
                              {formatValue(change.old)}
                            </div>
                            <div className="text-green-600">
                              {formatValue(change.new)}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                  <div className="text-right text-sm whitespace-nowrap text-gray-500">
                    {formatDistanceToNow(new Date(entry.changedAt), { addSuffix: true })}
                  </div>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}