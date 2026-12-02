import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CreditCard, IndianRupee, Search, Download, Filter } from 'lucide-react';
import { invoiceService } from '../../services/invoiceService';
import { PageHeader } from '../../components/layout/PageHeader';
import { DataTable } from '../../components/shared/DataTable';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Select } from '../../components/ui/Select';
import { format } from 'date-fns';

export const PaymentHistoryPage = () => {
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['payments', 'history', { page }],
    queryFn: async () => {
      const res = await invoiceService.getPayments({ page, limit: 10 });
      return res.data;
    }
  });

  const columns = [
    { header: 'Transaction ID', accessorKey: 'transactionId', cell: ({ row }) => (
      <span className="font-mono text-xs text-slate-500">{row.original.id.slice(-12).toUpperCase()}</span>
    )},
    { header: 'Patient', cell: ({ row }) => (
      <div className="font-semibold text-slate-900">
        {row.original.patient?.firstName} {row.original.patient?.lastName}
      </div>
    )},
    { header: 'Amount', accessorKey: 'amount', cell: ({ row }) => (
      <div className="font-bold text-emerald-600">₹{Number(row.original.amount).toLocaleString()}</div>
    )},
    { header: 'Method', accessorKey: 'paymentMode', cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <CreditCard className="w-3.5 h-3.5 text-slate-400" />
        <span className="text-sm text-slate-600">{row.original.paymentMode}</span>
      </div>
    )},
    { header: 'Date & Time', accessorKey: 'createdAt', cell: ({ row }) => (
      <div className="text-sm text-slate-500">{format(new Date(row.original.createdAt), 'dd MMM yyyy, hh:mm a')}</div>
    )},
    { header: 'Invoice', cell: ({ row }) => (
      <Button variant="ghost" size="sm" className="text-xs font-mono">{row.original.invoice?.invoiceNumber}</Button>
    )},
    { header: 'Status', cell: ({ row }) => <Badge variant={row.original.status === 'SUCCESS' ? 'success' : 'warning'}>{row.original.status}</Badge> },
  ];

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Payment History" 
        description="Audit trail of all financial transactions and patient payments."
        actions={
          <Button variant="secondary" icon={Download}>Export Report</Button>
        }
      />

      <Card className="p-4">
        <div className="flex flex-wrap gap-4 items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by patient or transaction ID..."
              className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" icon={Filter}>Filter</Button>
            <Select className="w-40" defaultValue="all">
              <option value="all">All Methods</option>
              <option value="upi">UPI</option>
              <option value="card">Card</option>
              <option value="cash">Cash</option>
            </Select>
          </div>
        </div>
      </Card>

      <Card>
        <DataTable 
          columns={columns} 
          data={data?.data || []} 
          isLoading={isLoading} 
          pagination={{ page, totalPages: data?.pagination?.totalPages || 1 }}
          onPageChange={setPage}
          emptyStateTitle="No payments found"
          emptyStateDescription="Completed transactions will be listed here."
        />
      </Card>
    </div>
  );
};
