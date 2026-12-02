import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ShoppingCart, Plus, FileText, Truck, CheckCircle2 } from 'lucide-react';
import { purchaseOrderService } from '../../services/medicineService';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card } from '../../components/ui/Card';
import { DataTable } from '../../components/shared/DataTable';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { format } from 'date-fns';

export const PurchaseOrderPage = () => {
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['purchase-orders', { page }],
    queryFn: async () => {
      const res = await purchaseOrderService.getAll({ page, limit: 10 });
      return res.data;
    }
  });

  const columns = [
    { header: 'Order ID', accessorKey: 'orderNumber', cell: ({ row }) => (
      <div className="font-mono text-xs font-bold text-slate-900">{row.original.orderNumber}</div>
    )},
    { header: 'Supplier', accessorKey: 'supplier.name' },
    { header: 'Date', accessorKey: 'createdAt', cell: ({ row }) => (
      <div className="text-sm text-slate-500">{format(new Date(row.original.createdAt), 'dd MMM yyyy')}</div>
    )},
    { header: 'Amount', accessorKey: 'netAmount', cell: ({ row }) => (
      <div className="font-semibold text-slate-900">₹{Number(row.original.netAmount || 0).toLocaleString()}</div>
    )},
    { header: 'Status', cell: ({ row }) => {
      const status = row.original.status;
      const variants = {
        PENDING: 'warning',
        APPROVED: 'info',
        SHIPPED: 'primary',
        RECEIVED: 'success',
        CANCELLED: 'slate',
      };
      return <Badge variant={variants[status] || 'slate'}>{status}</Badge>;
    }},
    { header: 'Actions', cell: ({ row }) => (
      <div className="flex gap-2">
        <Button variant="ghost" size="sm" icon={FileText}>Details</Button>
        {row.original.status === 'SHIPPED' && (
          <Button variant="secondary" size="sm" icon={CheckCircle2}>Mark Received</Button>
        )}
      </div>
    )},
  ];

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Purchase Orders" 
        description="Manage procurement of medicines and pharmacy supplies."
        actions={
          <Button icon={Plus}>Create Order</Button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="flex items-center gap-4 p-4 bg-white rounded-2xl border border-slate-100 shadow-sm">
          <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center flex-shrink-0">
            <ShoppingCart className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Pending</p>
            <p className="text-lg font-bold text-slate-900">{data?.stats?.pending || 0}</p>
          </div>
        </div>
        <div className="flex items-center gap-4 p-4 bg-white rounded-2xl border border-slate-100 shadow-sm">
          <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0">
            <Truck className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">In Transit</p>
            <p className="text-lg font-bold text-slate-900">{data?.stats?.shipped || 0}</p>
          </div>
        </div>
        <div className="flex items-center gap-4 p-4 bg-white rounded-2xl border border-slate-100 shadow-sm">
          <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center flex-shrink-0">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Completed</p>
            <p className="text-lg font-bold text-slate-900">{data?.stats?.received || 0}</p>
          </div>
        </div>
      </div>

      <Card>
        <DataTable 
          columns={columns} 
          data={data?.data || []} 
          isLoading={isLoading} 
          pagination={{ page, totalPages: data?.pagination?.totalPages || 1 }}
          onPageChange={setPage}
          emptyStateTitle="No purchase orders"
          emptyStateDescription="Procurement history will appear here."
        />
      </Card>
    </div>
  );
};
