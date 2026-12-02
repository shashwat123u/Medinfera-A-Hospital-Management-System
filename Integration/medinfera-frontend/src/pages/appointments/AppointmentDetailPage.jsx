import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { format } from 'date-fns';
import { appointmentService } from '../../services/appointmentService';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Skeleton } from '../../components/ui/Skeleton';
import { StatusBadge } from '../../components/shared/StatusBadge';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../hooks/useAuth';

export const AppointmentDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  
  const { data: appt, isLoading } = useQuery({
    queryKey: ['appointments', id],
    queryFn: async () => {
      const res = await appointmentService.getById(id);
      return res.data.data;
    }
  });

  const cancelMutation = useMutation({
    mutationFn: () => appointmentService.updateStatus(id, {
      status: 'CANCELLED',
      cancellationReason: 'Cancelled by user',
    }),
    onSuccess: () => {
      toast.success('Appointment cancelled');
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
    },
    onError: (error) => toast.error(error.response?.data?.message || 'Failed to cancel appointment'),
  });

  const noShowRiskMutation = useMutation({
    mutationFn: async () => {
      const response = await appointmentService.getNoShowRisk(id);
      return response.data.data;
    },
    onError: (error) => toast.error(error.response?.data?.message || 'Failed to estimate no-show risk'),
  });

  if (isLoading) return <Skeleton className="w-full h-96" />;

  const canEstimateRisk = ['SUPER_ADMIN', 'ADMIN', 'DOCTOR', 'RECEPTIONIST', 'NURSE', 'BILLING', 'STAFF']
    .includes(user?.role);
  const actions = (
    <div className="flex gap-3">
      <Button variant="secondary" onClick={() => navigate(-1)}>Back</Button>
      {user?.role === 'STAFF' && appt?.status === 'SCHEDULED' && (
        <Button variant="danger" onClick={() => cancelMutation.mutate()} isLoading={cancelMutation.isPending}>Cancel Appointment</Button>
      )}
    </div>
  );

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <PageHeader 
        title={`Appointment Details`} 
        description={`ID: ${appt?.id}`}
        actions={actions}
        breadcrumbs={[{ label: 'Appointments', path: '/appointments' }, { label: 'Details' }]}
      />

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center w-full">
            <CardTitle>Overview</CardTitle>
            <StatusBadge status={appt?.status} />
          </div>
        </CardHeader>
        <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div>
            <p className="text-sm text-slate-500 mb-1">Date</p>
            <p className="font-medium text-slate-900">{appt?.appointmentDate ? format(new Date(appt.appointmentDate), 'dd MMM yyyy') : '—'}</p>
          </div>
          <div>
            <p className="text-sm text-slate-500 mb-1">Time</p>
            <p className="font-medium text-slate-900">{appt?.appointmentTime || '—'}</p>
          </div>
          <div>
            <p className="text-sm text-slate-500 mb-1">Type</p>
            <p className="font-medium text-slate-900">{appt?.type}</p>
          </div>
          <div className="col-span-2">
            <p className="text-sm text-slate-500 mb-1">Patient</p>
            <p className="font-medium text-slate-900">{appt?.patient?.firstName} {appt?.patient?.lastName}</p>
          </div>
          <div className="col-span-2">
            <p className="text-sm text-slate-500 mb-1">Doctor</p>
            <p className="font-medium text-slate-900">Dr. {appt?.doctor?.user?.firstName} {appt?.doctor?.user?.lastName}</p>
          </div>
          <div className="col-span-4">
            <p className="text-sm text-slate-500 mb-1">Notes</p>
            <p className="text-slate-900">{appt?.chiefComplaint || appt?.notes || 'No notes provided'}</p>
          </div>
        </CardContent>
      </Card>

      {canEstimateRisk && ['SCHEDULED', 'CONFIRMED'].includes(appt?.status) && (
        <Card>
          <CardHeader>
            <CardTitle>No-show risk estimate</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {noShowRiskMutation.data ? (
              <div>
                <p className="text-2xl font-semibold text-slate-900">
                  {(noShowRiskMutation.data.probability * 100).toFixed(1)}%
                </p>
                <p className="text-sm text-slate-500">
                  Estimated likelihood · Model {noShowRiskMutation.data.modelVersion}
                </p>
              </div>
            ) : (
              <p className="text-sm text-slate-600">
                Research prototype trained on public 2016 appointment data; it has not been validated on MedInfera patients.
              </p>
            )}
            <Button
              variant="secondary"
              onClick={() => noShowRiskMutation.mutate()}
              isLoading={noShowRiskMutation.isPending}
            >
              {noShowRiskMutation.data ? 'Refresh estimate' : 'Estimate no-show risk'}
            </Button>
            <p className="text-xs text-slate-500">
              Use only to support staff follow-up—not to deny or automatically change appointments.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
