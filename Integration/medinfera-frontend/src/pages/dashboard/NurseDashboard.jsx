import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { BedDouble, Activity, Users } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { StatsCard } from '../../components/shared/StatsCard';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { DataTable } from '../../components/shared/DataTable';
import { StatusBadge } from '../../components/shared/StatusBadge';

import { dashboardService } from '../../services/dashboardService';

export const NurseDashboard = () => {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['dashboard', 'summary'],
    queryFn: async () => {
      const res = await dashboardService.getSummary();
      return res.data?.data || {};
    }
  });

  const columns = [
    { header: 'Room/Bed', accessorKey: 'room' },
    { header: 'Patient', accessorKey: 'patient' },
    { header: 'Attending Doctor', accessorKey: 'doctor' },
    { header: 'Vitals Status', accessorKey: 'vitalsStatus', cell: ({ row }) => (
      <span className={row.original.vitalsStatus === 'Pending' ? 'text-red-500 font-medium' : 'text-slate-600'}>
        {row.original.vitalsStatus}
      </span>
    )},
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Nurse Dashboard" description="Manage your assigned ward and patients." />
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatsCard title="Active Admissions" value={stats?.activeAdmissions || 0} icon={BedDouble} color="primary" />
        <StatsCard title="Vitals Pending" value={stats?.vitalsPending || 0} icon={Activity} color="warning" />
        <StatsCard title="Lab Collections" value={stats?.todayLabCollections || 0} icon={Users} color="danger" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>My Patients</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <DataTable 
            columns={columns} 
            data={stats?.patients || []} 
            isLoading={isLoading} 
          />
        </CardContent>
      </Card>
    </div>
  );
};
