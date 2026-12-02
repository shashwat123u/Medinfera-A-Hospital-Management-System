import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CalendarPlus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { appointmentService } from '../../services/appointmentService';
import { PageHeader } from '../../components/layout/PageHeader';
import { DataTable } from '../../components/shared/DataTable';
import { StatusBadge } from '../../components/shared/StatusBadge';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../hooks/useAuth';

export const AppointmentListPage = () => {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const { user } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ['appointments', { page }],
    queryFn: async () => {
      const res = await appointmentService.getAll({ page, limit: 10 });
      return res.data;
    }
  });

  const columns = [
    { header: 'Appt ID', accessorKey: 'id' },
    { header: 'Patient', cell: ({ row }) => row.original.patient?.firstName + ' ' + row.original.patient?.lastName },
    { header: 'Doctor', cell: ({ row }) => `${row.original.doctor?.user?.firstName || ''} ${row.original.doctor?.user?.lastName || ''}`.trim() },
    { header: 'Date', accessorKey: 'appointmentDate', cell: ({ row }) => new Date(row.original.appointmentDate).toLocaleDateString() },
    { header: 'Time', accessorKey: 'appointmentTime' },
    { header: 'Status', accessorKey: 'status', cell: ({ row }) => <StatusBadge status={row.original.status} /> },
  ];

  const actions = user?.role === 'STAFF' && (
    <Button icon={CalendarPlus} onClick={() => navigate('/appointments/book')}>
      Book Appointment
    </Button>
  );

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Appointments" 
        description="Manage hospital appointments and schedules." 
        actions={actions || undefined}
      />

      <DataTable
        columns={columns}
        data={data?.data || []}
        isLoading={isLoading}
        pagination={{ page, totalPages: data?.pagination?.totalPages || 1 }}
        onPageChange={setPage}
        onRowClick={(row) => navigate(`/appointments/${row.id}`)}
        emptyStateTitle="No appointments found"
        emptyStateDescription="No appointments match your criteria."
      />
    </div>
  );
};
