'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Save, Loader2 } from 'lucide-react';
import { BuyerCreateSchema, BuyerUpdateSchema, type BuyerCreateInput, type BuyerUpdateInput } from '@/lib/validation/schema';
import { CityEnum, PropertyTypeEnum, BhkEnum, PurposeEnum, TimelineEnum, SourceEnum, StatusEnum } from '@/lib/validation/schema';
import { Buyer } from '@/lib/db/schema';
import { TagInput } from './TagInput';

interface BuyerFormProps {
  mode: 'create' | 'edit';
  buyer?: Buyer;
  readOnly?: boolean;
}
// type BuyerFormValues = BuyerCreateInput | BuyerUpdateInput;
export function BuyerForm({ mode, buyer, readOnly = false }: BuyerFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const schema = mode === 'create' ? BuyerCreateSchema : BuyerUpdateSchema;
  
  const defaultValues = mode === 'create' ? {
    fullName: '',
    email: '',
    phone: '',
    city: undefined,
    propertyType: undefined,
    bhk: undefined,
    purpose: undefined,
    budgetMin: '',
    budgetMax: '',
    timeline: undefined,
    source: undefined,
    notes: '',
    tags: [],
    ...(mode == 'edit' && { status: 'New' })
  } : {
    ...buyer,
    email: buyer?.email || '',
    budgetMin: buyer?.budgetMin?.toString() || '',
    budgetMax: buyer?.budgetMax?.toString() || '',
    notes: buyer?.notes || '',
    tags: buyer?.tags || [],
    updatedAt: buyer?.updatedAt.toISOString(),
  };

  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: defaultValues as BuyerFormValues,
  });

  const propertyType = watch('propertyType');
  const requiresBhk = ['Apartment', 'Villa'].includes(propertyType);

  const onSubmit = async (data: BuyerCreateInput | BuyerUpdateInput) => {
    setIsSubmitting(true);
    setError(null);

    try {
      const url = mode === 'create' ? '/api/buyers' : `/api/buyers/${buyer?.id}`;
      const method = mode === 'create' ? 'POST' : 'PUT';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to save buyer');
      }

      router.push('/buyers');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {error && (
        <div className="rounded-md bg-red-50 p-4">
          <div className="text-sm text-red-700">{error}</div>
        </div>
      )}

      {/* Personal Information */}
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">Personal Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="fullName" className="form-label">
              Full Name *
            </label>
            <input
              type="text"
              id="fullName"
              {...register('fullName')}
              disabled={readOnly}
              className="form-input"
              placeholder="Enter full name"
            />
            {errors.fullName && (
              <p className="form-error">{errors.fullName.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="phone" className="form-label">
              Phone Number *
            </label>
            <input
              type="tel"
              id="phone"
              {...register('phone')}
              disabled={readOnly}
              className="form-input"
              placeholder="10-15 digits"
            />
            {errors.phone && (
              <p className="form-error">{errors.phone.message}</p>
            )}
          </div>

          <div className="md:col-span-2">
            <label htmlFor="email" className="form-label">
              Email Address
            </label>
            <input
              type="email"
              id="email"
              {...register('email')}
              disabled={readOnly}
              className="form-input"
              placeholder="Enter email address"
            />
            {errors.email && (
              <p className="form-error">{errors.email.message}</p>
            )}
          </div>
        </div>
      </div>

      {/* Property Information */}
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">Property Requirements</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="city" className="form-label">
              City *
            </label>
            <select
              id="city"
              {...register('city')}
              disabled={readOnly}
              className="form-select"
            >
              <option value="">Select city</option>
              {CityEnum.options.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
            {errors.city && (
              <p className="form-error">{errors.city.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="propertyType" className="form-label">
              Property Type *
            </label>
            <select
              id="propertyType"
              {...register('propertyType')}
              disabled={readOnly}
              className="form-select"
            >
              <option value="">Select property type</option>
              {PropertyTypeEnum.options.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            {errors.propertyType && (
              <p className="form-error">{errors.propertyType.message}</p>
            )}
          </div>

          {requiresBhk && (
            <div>
              <label htmlFor="bhk" className="form-label">
                BHK *
              </label>
              <select
                id="bhk"
                {...register('bhk')}
                disabled={readOnly}
                className="form-select"
              >
                <option value="">Select BHK</option>
                {BhkEnum.options.map((bhk) => (
                  <option key={bhk} value={bhk}>
                    {bhk}
                  </option>
                ))}
              </select>
              {errors.bhk && (
                <p className="form-error">{errors.bhk.message}</p>
              )}
            </div>
          )}

          <div>
            <label htmlFor="purpose" className="form-label">
              Purpose *
            </label>
            <select
              id="purpose"
              {...register('purpose')}
              disabled={readOnly}
              className="form-select"
            >
              <option value="">Select purpose</option>
              {PurposeEnum.options.map((purpose) => (
                <option key={purpose} value={purpose}>
                  {purpose}
                </option>
              ))}
            </select>
            {errors.purpose && (
              <p className="form-error">{errors.purpose.message}</p>
            )}
          </div>
        </div>
      </div>

      {/* Budget & Timeline */}
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">Budget & Timeline</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="budgetMin" className="form-label">
              Minimum Budget (₹)
            </label>
            <input
              type="number"
              id="budgetMin"
              {...register('budgetMin')}
              disabled={readOnly}
              className="form-input"
              placeholder="Enter minimum budget"
            />
            {errors.budgetMin && (
              <p className="form-error">{errors.budgetMin.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="budgetMax" className="form-label">
              Maximum Budget (₹)
            </label>
            <input
              type="number"
              id="budgetMax"
              {...register('budgetMax')}
              disabled={readOnly}
              className="form-input"
              placeholder="Enter maximum budget"
            />
            {errors.budgetMax && (
              <p className="form-error">{errors.budgetMax.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="timeline" className="form-label">
              Timeline *
            </label>
            <select
              id="timeline"
              {...register('timeline')}
              disabled={readOnly}
              className="form-select"
            >
              <option value="">Select timeline</option>
              {TimelineEnum.options.map((timeline) => (
                <option key={timeline} value={timeline}>
                  {timeline}
                </option>
              ))}
            </select>
            {errors.timeline && (
              <p className="form-error">{errors.timeline.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="source" className="form-label">
              Lead Source *
            </label>
            <select
              id="source"
              {...register('source')}
              disabled={readOnly}
              className="form-select"
            >
              <option value="">Select source</option>
              {SourceEnum.options.map((source) => (
                <option key={source} value={source}>
                  {source}
                </option>
              ))}
            </select>
            {errors.source && (
              <p className="form-error">{errors.source.message}</p>
            )}
          </div>
        </div>
      </div>

      {/* Additional Information */}
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">Additional Information</h3>
        <div className="space-y-6">
          {mode === 'edit' && (
            <div>
              <label htmlFor="status" className="form-label">
                Status
              </label>
              <select
                id="status"
                {...register('status')}
                disabled={readOnly}
                className="form-select"
              >
                {StatusEnum.options.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
              {errors.status && (
                <p className="form-error">{errors.status.message}</p>
              )}
            </div>
          )}

          <div>
            <label htmlFor="notes" className="form-label">
              Notes
            </label>
            <textarea
              id="notes"
              rows={4}
              {...register('notes')}
              disabled={readOnly}
              className="form-textarea"
              placeholder="Additional notes about the buyer..."
            />
            {errors.notes && (
              <p className="form-error">{errors.notes.message}</p>
            )}
          </div>

          <div>
            <label className="form-label">Tags</label>
            <Controller
              name="tags"
              control={control}
              render={({ field }) => (
                <TagInput
                  value={field.value}
                  onChange={field.onChange}
                  disabled={readOnly}
                />
              )}
            />
          </div>
        </div>
      </div>

      {/* Hidden field for concurrency control */}
      {mode === 'edit' && buyer?.updatedAt && (
        <input type="hidden" name="updatedAt" value={buyer.updatedAt.toISOString()} />
      )}  

      {/* Submit Button */}
      {!readOnly && (
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center px-6 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}
            {isSubmitting ? 'Saving...' : mode === 'create' ? 'Create Lead' : 'Update Lead'}
          </button>
        </div>
      )}
    </form>
  );
}