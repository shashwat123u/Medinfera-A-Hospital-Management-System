import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { medicineService } from '../../services/medicineService';
import { PageHeader } from '../../components/layout/PageHeader';
import { DataTable } from '../../components/shared/DataTable';
import { Button } from '../../components/ui/Button';

export const MedicineListPage = () => {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const { data, isLoading } = useQuery({
    queryKey: ['medicines', { page }],
    queryFn: async () => {
      const res = await medicineService.getAll({ page, limit: 10 });
      return res.data;
    }
  });

  const columns = [
    { header: 'ID', accessorKey: 'id', cell: ({ row }) => <span className="text-xs font-mono">{row.original.id.slice(-6)}</span> },
    { header: 'Name', accessorKey: 'name' },
    { header: 'Generic Name', accessorKey: 'genericName' },
    { header: 'Category', accessorKey: 'category' },
    { header: 'Stock', accessorKey: 'currentStock', cell: ({ row }) => (
      <span className={row.original.currentStock <= row.original.reorderLevel ? 'text-red-600 font-bold' : ''}>
        {row.original.currentStock} {row.original.unitOfMeasure}
      </span>
    )},
    { header: 'Price', accessorKey: 'sellingPrice', cell: ({ row }) => `₹${row.original.sellingPrice}` },
  ];

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Medicines Inventory" 
        description="Manage pharmacy medicines and stock levels." 
        actions={
          <Button icon={Plus} onClick={() => navigate('/medicines/new')}>Add Medicine</Button>
        }
      />
      <DataTable
        columns={columns}
        data={data?.data || []}
        isLoading={isLoading}
        pagination={{ page, totalPages: data?.pagination?.totalPages || 1 }}
        onPageChange={setPage}
        emptyStateTitle="No medicines found"
        emptyStateDescription="Your pharmacy inventory is currently empty. Add medicines to get started."
      />
    </div>
  );
};
