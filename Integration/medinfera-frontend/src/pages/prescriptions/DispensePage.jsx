import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { Pill, CheckCircle2, AlertCircle, ArrowLeft } from 'lucide-react';
import { prescriptionService } from '../../services/prescriptionService';
import { medicineService } from '../../services/medicineService';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Skeleton } from '../../components/ui/Skeleton';
import { Badge } from '../../components/ui/Badge';
import { StatusBadge } from '../../components/shared/StatusBadge';

export const DispensePage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const prescriptionId = location.state?.prescriptionId;
  const [selections, setSelections] = useState({});

  const { data: prescription, isLoading } = useQuery({
    queryKey: ['prescriptions', prescriptionId],
    queryFn: async () => {
      if (!prescriptionId) return null;
      const res = await prescriptionService.getById(prescriptionId);
      return res.data.data;
    },
    enabled: !!prescriptionId
  });

  const items = prescription?.items || [];
  const { data: batchesByItem = {}, isLoading: isBatchesLoading } = useQuery({
    queryKey: ['prescription-batches', items.map(item => item.id)],
    queryFn: async () => {
      const results = await Promise.all(items.map(async (item) => {
        const res = await medicineService.getById(item.medicineId);
        return [item.id, res.data.data.batches || []];
      }));
      return Object.fromEntries(results);
    },
    enabled: items.length > 0,
  });

  const mutation = useMutation({
    mutationFn: (dispenseItems) => prescriptionService.dispense({
      prescriptionId,
      items: dispenseItems,
    }),
    onSuccess: () => {
      toast.success('Prescription dispensed successfully');
      queryClient.invalidateQueries({ queryKey: ['prescriptions'] });
      navigate('/prescriptions');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to dispense prescription');
    }
  });

  if (!prescriptionId) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <AlertCircle className="w-16 h-16 text-slate-300 mb-4" />
        <h2 className="text-xl font-bold text-slate-900">No Prescription Selected</h2>
        <p className="text-slate-500 mt-2 mb-6">Please select a prescription from the list to dispense.</p>
        <Button onClick={() => navigate('/prescriptions')} icon={ArrowLeft}>Back to Prescriptions</Button>
      </div>
    );
  }

  if (isLoading) return <Skeleton className="h-96 w-full rounded-2xl" />;

  const prepareDispenseItems = () => {
    const dispenseItems = [];
    for (const item of items) {
      const remaining = item.quantityPrescribed - item.quantityDispensed;
      if (remaining <= 0) continue;

      const selection = selections[item.id];
      const quantity = Number(selection?.quantity);
      if (!selection?.batchId || !Number.isInteger(quantity) || quantity < 1 || quantity > remaining) {
        toast.error(`Select a valid batch and quantity for ${item.medicine?.name}`);
        return null;
      }

      dispenseItems.push({
        prescriptionItemId: item.id,
        medicineId: item.medicineId,
        batchId: selection.batchId,
        quantity,
      });
    }

    return dispenseItems.length ? dispenseItems : null;
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <PageHeader 
        title="Dispense Medicine" 
        description={`Fulfilling prescription #${prescription?.id?.slice(-8)}`}
        breadcrumbs={[{ label: 'Prescriptions', path: '/prescriptions' }, { label: 'Dispense' }]}
      />

      <Card>
        <CardContent className="pt-6">
          <div className="flex justify-between items-start mb-8">
            <div className="flex gap-4">
              <div className="w-12 h-12 bg-primary-50 rounded-2xl flex items-center justify-center">
                <Pill className="w-6 h-6 text-primary-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {prescription?.patient?.firstName} {prescription?.patient?.lastName}
                </h3>
                <p className="text-sm text-slate-500">Age: {prescription?.patient?.age} | Gender: {prescription?.patient?.gender}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs font-medium text-slate-400 uppercase tracking-widest mb-1">Status</p>
              <StatusBadge status={prescription?.status} />
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wider border-b pb-2">Prescribed Medications</h4>
            <div className="divide-y divide-slate-100">
              {items.map((item) => {
                const remaining = item.quantityPrescribed - item.quantityDispensed;
                const availableBatches = batchesByItem[item.id] || [];
                return (
                  <div key={item.id} className="py-4 flex flex-wrap justify-between gap-4 items-center">
                    <div className="space-y-1">
                      <p className="font-semibold text-slate-900">{item.medicine?.name}</p>
                      <p className="text-sm text-slate-500">
                        <span className="font-medium text-slate-700">{item.dosage}</span> • {item.frequency} • {item.durationDays} days
                      </p>
                      {item.instructions && <p className="text-xs text-primary-600 italic">{item.instructions}</p>}
                      <p className="text-xs text-slate-500">Remaining: {remaining}</p>
                    </div>
                    {remaining > 0 && (
                      <div className="flex items-center gap-2">
                        <select
                          className="border rounded-lg px-2 py-2 text-sm"
                          value={selections[item.id]?.batchId || ''}
                          onChange={(event) => setSelections(current => ({
                            ...current,
                            [item.id]: { ...current[item.id], batchId: event.target.value },
                          }))}
                          disabled={isBatchesLoading}
                        >
                          <option value="">Select batch</option>
                          {availableBatches
                            .filter(batch => batch.quantity > 0 && new Date(batch.expiryDate) > new Date())
                            .map(batch => (
                              <option key={batch.id} value={batch.id}>
                                {batch.batchNumber} — {batch.quantity} available, exp {new Date(batch.expiryDate).toLocaleDateString()}
                              </option>
                            ))}
                        </select>
                        <input
                          type="number"
                          min="1"
                          max={remaining}
                          className="w-20 border rounded-lg px-2 py-2 text-sm"
                          value={selections[item.id]?.quantity || ''}
                          onChange={(event) => setSelections(current => ({
                            ...current,
                            [item.id]: { ...current[item.id], quantity: event.target.value },
                          }))}
                          aria-label={`Quantity for ${item.medicine?.name}`}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-10 p-6 bg-slate-50 rounded-2xl border border-slate-100">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-500 mt-0.5" />
              <div>
                <h5 className="font-semibold text-slate-900 text-sm">Pharmacist Verification</h5>
                <p className="text-xs text-slate-500 mt-1">
                  By clicking confirm, you verify that you have checked the patient's identity and correctly prepared the medications listed above according to the dosage and frequency prescribed.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => navigate(-1)}>Cancel</Button>
            <Button 
              onClick={() => {
                const dispenseItems = prepareDispenseItems();
                if (dispenseItems) mutation.mutate(dispenseItems);
              }} 
              isLoading={mutation.isPending} 
              disabled={['FULLY_DISPENSED', 'CANCELLED', 'EXPIRED'].includes(prescription?.status) || isBatchesLoading}
              icon={CheckCircle2}
            >
              Confirm Dispensing
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
