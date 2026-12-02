import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { doctorService } from '../../services/doctorService';
import { PageHeader } from '../../components/layout/PageHeader';
import { DataTable } from '../../components/shared/DataTable';
import { StatusBadge } from '../../components/shared/StatusBadge';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../hooks/useAuth';

export const DoctorListPage = () => {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const { user } = useAuth();
  const canAddDoctor = user?.role === 'ADMIN';

  const { data, isLoading } = useQuery({
    queryKey: ['doctors', { page }],
    queryFn: async () => {
      const res = await doctorService.getAll({ page, limit: 10 });
      return res.data;
    }
  });

  const columns = [
    { header: 'ID', accessorKey: 'id', cell: ({ row }) => <span className="text-xs font-mono">{row.original.id.slice(0, 8)}</span> },
    { 
      header: 'Name', 
      cell: ({ row }) => {
        const u = row.original.user;
        return u ? `Dr. ${u.firstName} ${u.lastName}` : (row.original.firstName ? `Dr. ${row.original.firstName} ${row.original.lastName}` : 'Dr. Doctor');
      }
    },
    { header: 'Specialization', accessorKey: 'specialization' },
    { header: 'Qualification', accessorKey: 'qualification', cell: ({ row }) => row.original.qualification || '-' },
    { header: 'Exp (Years)', accessorKey: 'experienceYears', cell: ({ row }) => row.original.experienceYears || '0' },
    { header: 'Fee (₹)', accessorKey: 'consultationFee', cell: ({ row }) => row.original.consultationFee ? `₹${row.original.consultationFee}` : '-' },
    { header: 'Status', cell: ({ row }) => <StatusBadge status={row.original.isAvailable ? 'ACTIVE' : 'INACTIVE'} /> },
  ];

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Doctors" 
        description="Manage hospital doctors and professional fee structures."
        actions={canAddDoctor ? (
          <Button onClick={() => navigate('/doctors/register')}>+ Add Doctor</Button>
        ) : null}
      />
      <DataTable
        columns={columns}
        data={data?.data || []}
        isLoading={isLoading}
        pagination={{ page, totalPages: data?.pagination?.totalPages || 1 }}
        onPageChange={setPage}
        onRowClick={(row) => navigate(`/doctors/${row.id}`)}
      />
    </div>
  );
};
