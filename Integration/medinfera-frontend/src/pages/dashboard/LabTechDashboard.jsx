import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { FlaskConical, ClipboardCheck, Clock } from 'lucide-react';
import { labService } from '../../services/labService';
import { PageHeader } from '../../components/layout/PageHeader';
import { StatsCard } from '../../components/shared/StatsCard';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { DataTable } from '../../components/shared/DataTable';
import { StatusBadge } from '../../components/shared/StatusBadge';
import { EmptyState } from '../../components/ui/EmptyState';
import { format } from 'date-fns';

export const LabTechDashboard = () => {
  const { data: statsData, isLoading: isStatsLoading } = useQuery({
    queryKey: ['dashboard', 'labtech', 'stats'],
    queryFn: async () => {
      // Fetch up to 100 orders to compute stats
      const res = await labService.getOrders({ limit: 100 });
      const orders = res.data?.data || res.data || [];
      const todayStr = new Date().toISOString().split('T')[0];

      let completedToday = 0;
      let pendingSamples = 0;
      let resultsToEnter = 0;

      orders.forEach(order => {
        const orderDate = order.createdAt ? new Date(order.createdAt).toISOString().split('T')[0] : null;
        if (order.status === 'COMPLETED' && orderDate === todayStr) {
          completedToday++;
        }
        if (order.status === 'ORDERED') {
          pendingSamples++;
        }
        if (order.status === 'SAMPLE_COLLECTED' || order.status === 'IN_PROGRESS') {
          resultsToEnter++;
        }
      });

      return {
        completedToday,
        pendingSamples,
        resultsToEnter,
      };
    }
  });

  const { data: recentOrdersResponse, isLoading: isOrdersLoading } = useQuery({
    queryKey: ['dashboard', 'labtech', 'recentOrders'],
    queryFn: async () => {
      const res = await labService.getOrders({ limit: 5, sort: 'createdAt:desc' });
      return res.data?.data || [];
    }
  });

  const columns = [
    { header: 'Order ID', accessorKey: 'id', cell: ({ row }) => row.original.id?.slice(-8).toUpperCase() || 'N/A' },
    { header: 'Patient', cell: ({ row }) => `${row.original.patient?.firstName || ''} ${row.original.patient?.lastName || ''}`.trim() || 'Unknown' },
    { header: 'Test', cell: ({ row }) => row.original.items?.map(item => item.labTest?.name).filter(Boolean).join(', ') || 'N/A' },
    { header: 'Priority', accessorKey: 'priority', cell: ({ row }) => (
      <span className={row.original.priority === 'STAT' || row.original.priority === 'URGENT' ? 'text-red-500 font-medium' : 'text-slate-600'}>
        {row.original.priority || 'ROUTINE'}
      </span>
    )},
    { header: 'Status', accessorKey: 'status', cell: ({ row }) => <StatusBadge status={row.original.status} /> },
  ];

  const isLoading = isStatsLoading || isOrdersLoading;
  const orders = Array.isArray(recentOrdersResponse) ? recentOrdersResponse : recentOrdersResponse?.data || [];

  return (
    <div className="space-y-6">
      <PageHeader title="Laboratory Dashboard" description="Manage lab orders and enter results." />
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatsCard title="Completed Today" value={statsData?.completedToday || 0} icon={ClipboardCheck} color="success" />
        <StatsCard title="Pending Samples" value={statsData?.pendingSamples || 0} icon={Clock} color="warning" />
        <StatsCard title="Results to Enter" value={statsData?.resultsToEnter || 0} icon={FlaskConical} color="info" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Orders</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {orders.length === 0 && !isLoading ? (
             <div className="p-6">
                <EmptyState title="No recent orders" description="There are no recent lab orders to show." />
             </div>
          ) : (
             <DataTable 
               columns={columns} 
               data={orders} 
               isLoading={isLoading} 
             />
          )}
        </CardContent>
      </Card>
    </div>
  );
};
