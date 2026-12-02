import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { Microscope, Save } from 'lucide-react';
import { labService } from '../../services/labService';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card, CardContent } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Skeleton } from '../../components/ui/Skeleton';

const resultsSchema = z.object({
  results: z.array(z.object({
    itemId: z.string().uuid(),
    resultValue: z.string().min(1, 'Result value is required'),
    resultNotes: z.string().optional(),
    isAbnormal: z.boolean().optional(),
  })).min(1, 'At least one test result is required'),
});

export const EnterResultsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: order, isLoading } = useQuery({
    queryKey: ['lab-orders', id],
    queryFn: async () => {
      const res = await labService.getOrderById(id);
      return res.data.data;
    }
  });

  const { register, control, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(resultsSchema),
    values: {
      results: order?.items?.map(item => ({
        itemId: item.id,
        resultValue: item.resultValue || '',
        resultNotes: item.resultNotes || '',
        isAbnormal: item.isAbnormal || false,
      })) || [],
    }
  });

  const { fields } = useFieldArray({
    control,
    name: 'results'
  });

  const mutation = useMutation({
    mutationFn: (data) => labService.enterResults(id, data),
    onSuccess: () => {
      toast.success('Lab results entered successfully');
      queryClient.invalidateQueries({ queryKey: ['lab-orders'] });
      navigate(`/lab/orders/${id}`);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to enter results');
    }
  });

  if (isLoading) return <Skeleton className="h-96 w-full rounded-2xl" />;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <PageHeader 
        title="Enter Lab Results" 
        description={`Processing test: ${order?.testName || order?.test?.name}`}
        breadcrumbs={[{ label: 'Lab Orders', path: '/lab/orders' }, { label: 'Enter Results' }]}
      />

      <form onSubmit={handleSubmit((d) => mutation.mutate(d))}>
        <div className="space-y-6">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4 mb-6 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm">
                  <Microscope className="w-6 h-6 text-primary-600" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">{order?.patient?.firstName} {order?.patient?.lastName}</h3>
                  <p className="text-sm text-slate-500">Order Ref: #{order?.orderNumber || id.slice(-8)}</p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="space-y-4">
                  {fields.map((field, index) => (
                    <div key={field.id} className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 border rounded-xl">
                      <input type="hidden" {...register(`results.${index}.itemId`)} />
                      <div>
                        <p className="text-sm font-semibold text-slate-700 mb-2">{order?.items?.[index]?.labTest?.name || 'Lab test'}</p>
                        <Input
                          label="Result"
                          {...register(`results.${index}.resultValue`)}
                          error={errors.results?.[index]?.resultValue?.message}
                          placeholder="Enter result"
                        />
                      </div>
                      <div className="space-y-3">
                        <Input label="Result Notes" {...register(`results.${index}.resultNotes`)} placeholder="Optional notes" />
                        <label className="flex items-center gap-2 text-sm text-slate-600">
                          <input type="checkbox" {...register(`results.${index}.isAbnormal`)} />
                          Abnormal result
                        </label>
                      </div>
                    </div>
                  ))}
                </div>

              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={() => navigate(-1)}>Cancel</Button>
            <Button type="submit" isLoading={mutation.isPending} icon={Save}>Finalize & Release Results</Button>
          </div>
        </div>
      </form>
    </div>
  );
};
