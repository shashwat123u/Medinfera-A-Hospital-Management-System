import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Building2, Users, IndianRupee } from 'lucide-react';
import { hospitalService } from '../../services/hospitalService';
import { PageHeader } from '../../components/layout/PageHeader';
import { StatsCard } from '../../components/shared/StatsCard';
import { Skeleton } from '../../components/ui/Skeleton';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

import { dashboardService } from '../../services/dashboardService';

export const SuperAdminDashboard = () => {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['dashboard', 'summary'],
    queryFn: async () => {
      const res = await dashboardService.getSummary();
      return res.data?.data || {};
    }
  });

  const COLORS = ['#94a3b8', '#6366f1', '#10b981', '#f59e0b'];

  if (isLoading) return <Skeleton className="w-full h-96" />;
  if (!stats) return <div className="p-6 text-center text-slate-500">Failed to load dashboard statistics.</div>;

  return (
    <div className="space-y-6">
      <PageHeader title="Super Admin Overview" description="Manage platform wide statistics and hospitals." />
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatsCard 
          title="Total Hospitals" 
          value={stats.totalHospitals || 0} 
          icon={Building2} 
          color="primary" 
          trend="up" 
          trendValue="+2 this month"
        />
        <StatsCard 
          title="Total Users" 
          value={(stats.totalUsers || 0).toLocaleString()} 
          icon={Users} 
          color="info" 
        />
        <StatsCard 
          title="Total Revenue (Platform)" 
          value={`₹${((stats.totalRevenue || 0) / 100000).toFixed(1)}L`} 
          icon={IndianRupee} 
          color="success" 
          trend="up" 
          trendValue="+12%"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Hospital Plans Distribution</CardTitle>
          </CardHeader>
          <CardContent className="h-[320px] w-full min-h-[320px]">
            {stats.planDistribution?.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.planDistribution}
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {stats.planDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-sm italic">
                No distribution data available
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Revenue Trend</CardTitle>
          </CardHeader>
          <CardContent className="h-[320px] w-full min-h-[320px]">
            {stats.revenueTrend?.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats.revenueTrend}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(value) => `₹${(value || 0).toLocaleString()}`} />
                  <Line type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={3} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-sm italic">
                No revenue trend data available
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
