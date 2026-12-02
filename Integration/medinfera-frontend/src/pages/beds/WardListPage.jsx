import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Hotel, Users, CheckCircle2, AlertTriangle } from 'lucide-react';
import { bedService } from '../../services/bedService';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card } from '../../components/ui/Card';
import { DataTable } from '../../components/shared/DataTable';
import { Badge } from '../../components/ui/Badge';
import { StatsCard } from '../../components/shared/StatsCard';

export const WardListPage = () => {
  const { data: wards, isLoading } = useQuery({
    queryKey: ['wards'],
    queryFn: async () => {
      const res = await bedService.getWards();
      return res.data.data;
    }
  });

  const { data: stats } = useQuery({
    queryKey: ['beds', 'stats'],
    queryFn: async () => {
      const res = await bedService.getStats();
      return res.data.data;
    }
  });

  const columns = [
    { header: 'Ward Name', accessorKey: 'name', cell: ({ row }) => (
      <div className="font-semibold text-slate-900">{row.original.name}</div>
    )},
    { header: 'Type', accessorKey: 'wardType', cell: ({ row }) => (
      <Badge variant="info">{row.original.wardType}</Badge>
    )},
    { header: 'Floor', accessorKey: 'floor' },
    { header: 'Total Beds', accessorKey: 'totalBeds' },
    { header: 'Occupied', accessorKey: 'occupiedBeds', cell: ({ row }) => {
      const occupied = row.original.beds?.filter(bed => bed.status === 'OCCUPIED').length || 0;
      const total = row.original.beds?.length || 0;
      return (
      <div className="flex items-center gap-2">
        <div className="w-16 h-2 bg-slate-100 rounded-full overflow-hidden">
          <div 
            className="h-full bg-primary-500" 
            style={{ width: `${total ? (occupied / total) * 100 : 0}%` }}
          ></div>
        </div>
        <span className="text-xs font-medium text-slate-600">{occupied}</span>
      </div>
    )}},
    { header: 'Available', accessorKey: 'availableBeds', cell: ({ row }) => (
      <span className="text-emerald-600 font-semibold">{row.original.beds?.filter(bed => bed.status === 'AVAILABLE').length || 0}</span>
    )},
  ];

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Wards & Units" 
        description="Monitor ward occupancy and bed availability across the hospital." 
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatsCard 
          title="Total Beds" 
          value={stats?.totals?.totalBeds || 0} 
          icon={Hotel} 
          color="blue"
        />
        <StatsCard 
          title="Occupied" 
          value={stats?.totals?.occupied || 0} 
          icon={Users} 
          color="indigo"
        />
        <StatsCard 
          title="Available" 
          value={stats?.totals?.available || 0} 
          icon={CheckCircle2} 
          color="emerald"
        />
        <StatsCard 
          title="Maintenance" 
          value={stats?.byWard?.reduce((total, ward) => total + ward.maintenance, 0) || 0} 
          icon={AlertTriangle} 
          color="amber"
        />
      </div>

      <Card>
        <DataTable 
          columns={columns} 
          data={wards || []} 
          isLoading={isLoading} 
          emptyStateTitle="No wards found"
          emptyStateDescription="There are no wards configured in the system."
        />
      </Card>
    </div>
  );
};
