import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { ipdService } from '../../services/ipdService';
import { PageHeader } from '../../components/layout/PageHeader';
import { DataTable } from '../../components/shared/DataTable';
import { Button } from '../../components/ui/Button';

export const IpdListPage = () => {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const { data, isLoading } = useQuery({
    queryKey: ['ipd', { page }],
    queryFn: async () => {
      const res = await ipdService.getAll({ page, limit: 10 });
      return res.data;
    }
  });

  const columns = [
    { header: 'ID', accessorKey: 'id' },
    { header: 'Admission Date', accessorKey: 'admissionDate' },
    { header: 'Status', accessorKey: 'status' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader 
        title="In-Patient Department (IPD)" 
        description="Manage admitted patients."
        actions={<Button onClick={() => navigate('/ipd/admit')}>Admit Patient</Button>}
      />
      <DataTable
        columns={columns}
        data={data?.data || []}
        isLoading={isLoading}
        pagination={{ page, totalPages: data?.pagination?.totalPages || 1 }}
        onPageChange={setPage}
        onRowClick={(row) => navigate(`/ipd/${row.id}`)}
      />
    </div>
  );
};
