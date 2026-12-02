import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Truck, Phone, Mail, MapPin, Plus } from 'lucide-react';
import { supplierService } from '../../services/medicineService';
import { PageHeader } from '../../components/layout/PageHeader';
import { DataTable } from '../../components/shared/DataTable';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';

export const SupplierListPage = () => {
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['suppliers', { page }],
    queryFn: async () => {
      const res = await supplierService.getAll({ page, limit: 10 });
      return res.data;
    }
  });

  const columns = [
    { header: 'Supplier Name', accessorKey: 'name', cell: ({ row }) => (
      <div className="font-semibold text-slate-900">{row.original.name}</div>
    )},
    { header: 'Contact Person', accessorKey: 'contactPerson' },
    { header: 'Contact Details', cell: ({ row }) => (
      <div className="space-y-1">
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <Phone className="w-3 h-3" />
          {row.original.phone}
        </div>
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <Mail className="w-3 h-3" />
          {row.original.email}
        </div>
      </div>
    )},
    { header: 'Address', accessorKey: 'address', cell: ({ row }) => (
      <div className="flex items-start gap-1.5 text-xs text-slate-500 max-w-[200px] truncate">
        <MapPin className="w-3 h-3 mt-0.5 flex-shrink-0" />
        {row.original.address}, {row.original.city}
      </div>
    )},
    { header: 'Supplied Items', accessorKey: 'itemsCount', cell: ({ row }) => (
      <span className="text-sm font-medium text-slate-600">{row.original.itemsCount || 0} Products</span>
    )},
  ];

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Medicine Suppliers" 
        description="Manage vendor relationships and contact information."
        actions={
          <Button icon={Plus}>Add Supplier</Button>
        }
      />

      <Card>
        <DataTable 
          columns={columns} 
          data={data?.data || []} 
          isLoading={isLoading} 
          pagination={{ page, totalPages: data?.pagination?.totalPages || 1 }}
          onPageChange={setPage}
          emptyStateTitle="No suppliers found"
          emptyStateDescription="Manage your pharmacy vendors here."
        />
      </Card>
    </div>
  );
};
