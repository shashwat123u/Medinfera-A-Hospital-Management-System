import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CreditCard, Search, Download, Filter, ExternalLink } from 'lucide-react';
import { payoutService } from '../../services/payoutService';
import { PageHeader } from '../../components/layout/PageHeader';
import { DataTable } from '../../components/shared/DataTable';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { format } from 'date-fns';

export const PayoutsPage = () => {
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['payouts', { page }],
    queryFn: async () => {
      const res = await payoutService.getPayouts({ page, limit: 10 });
      return res.data;
    }
  });

  const columns = [
    { header: 'Reference #', accessorKey: 'referenceNumber', cell: ({ row }) => (
      <span className="font-mono text-xs text-slate-500">{row.original.referenceNumber || row.original.id.slice(-12).toUpperCase()}</span>
    )},
    { header: 'Employee', cell: ({ row }) => (
      <div className="font-semibold text-slate-900">
        {row.original.userId?.slice(-8).toUpperCase()}
      </div>
    )},
    { header: 'Amount', accessorKey: 'amount', cell: ({ row }) => (
      <div className="font-bold text-slate-900">₹{row.original.amount.toLocaleString()}</div>
    )},
    { header: 'Method', accessorKey: 'method', cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <CreditCard className="w-3.5 h-3.5 text-slate-400" />
        <span className="text-sm text-slate-600">        {row.original.paymentMode || 'Not yet paid'}</span>
      </div>
    )},
    { header: 'Disbursed Date', accessorKey: 'processedAt', cell: ({ row }) => (
      <div className="text-sm text-slate-500">{row.original.processedAt ? format(new Date(row.original.processedAt), 'dd MMM yyyy, hh:mm a') : '—'}</div>
    )},
    { header: 'Status', cell: ({ row }) => <Badge variant={row.original.status === 'PAID' ? 'success' : 'warning'}>{row.original.status}</Badge> },
    { header: 'Receipt', cell: () => (
      <Button variant="ghost" size="sm" icon={ExternalLink}>View</Button>
    )},
  ];

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Payout Transactions" 
        description="Complete history of staff salary disbursements and payments."
        actions={
          <Button variant="secondary" icon={Download}>Export CSV</Button>
        }
      />

      <Card className="p-4">
        <div className="flex flex-wrap gap-4 items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by employee name or reference..."
              className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" icon={Filter}>Filter By Role</Button>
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
          emptyStateTitle="No payouts found"
          emptyStateDescription="Salary disbursement history will appear here."
        />
      </Card>
    </div>
  );
};
