import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Truck, Phone, MapPin, User, Navigation } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { ambulanceService } from '../../services/ambulanceService';
import { PageHeader } from '../../components/layout/PageHeader';
import { DataTable } from '../../components/shared/DataTable';
import { StatusBadge } from '../../components/shared/StatusBadge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';

export const AmbulanceListPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const canDispatch = ['ADMIN', 'RECEPTIONIST', 'STAFF'].includes(user?.role);

  const { data, isLoading } = useQuery({
    queryKey: ['ambulances'],
    queryFn: async () => {
      const res = await ambulanceService.getAll();
      return res.data.data;
    }
  });

  const ambulances = data || [];
  const availableCount = ambulances.filter((ambulance) => ambulance.status === 'AVAILABLE').length;
  const onDutyCount = ambulances.filter((ambulance) => ambulance.status === 'DISPATCHED').length;
  const pendingCount = ambulances.filter((ambulance) =>
    ambulance.dispatches?.some((dispatch) => dispatch.status === 'REQUESTED')
  ).length;

  const columns = [
    { header: 'Vehicle #', accessorKey: 'vehicleNumber', cell: ({ row }) => (
      <div className="font-bold text-slate-900">{row.original.vehicleNumber}</div>
    )},
    { header: 'Type', accessorKey: 'type', cell: ({ row }) => (
      <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded-full uppercase tracking-wider">{row.original.type}</span>
    )},
    { header: 'Driver', cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-primary-50 rounded-full flex items-center justify-center text-primary-600">
          <User className="w-4 h-4" />
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-900">
            {row.original.driverId ? 'Assigned driver' : 'Unassigned'}
          </p>
        </div>
      </div>
    )},
    { header: 'Current Location', accessorKey: 'currentLocation', cell: ({ row }) => (
      <div className="flex items-center gap-1.5 text-sm text-slate-600">
        <MapPin className="w-3.5 h-3.5 text-slate-400" />
        {row.original.currentLocation || 'Hospital Base'}
      </div>
    )},
    { header: 'Status', cell: ({ row }) => <StatusBadge status={row.original.status} /> },
    { header: 'Actions', cell: ({ row }) => (
      <div className="flex gap-2">
        {canDispatch && <Button variant="ghost" size="sm" icon={Navigation} onClick={() => navigate(`/ambulance/dispatch`, { state: { ambulanceId: row.original.id } })}>
          Book
        </Button>}
      </div>
    )},
  ];

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Ambulance Fleet" 
        description="View available ambulances and book transport for a patient."
        actions={
          canDispatch && <Button icon={Navigation} onClick={() => navigate('/ambulance/dispatch')}>Book Ambulance</Button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4 flex items-center gap-4">
          <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center">
            <Truck className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase font-medium">Available</p>
            <p className="text-lg font-bold text-slate-900">{availableCount}</p>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-4">
          <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
            <Navigation className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase font-medium">On Duty</p>
            <p className="text-lg font-bold text-slate-900">{onDutyCount}</p>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-4">
          <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center">
            <Phone className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase font-medium">Pending Requests</p>
            <p className="text-lg font-bold text-slate-900">{pendingCount}</p>
          </div>
        </Card>
      </div>

      <Card>
        <DataTable 
          columns={columns} 
          data={ambulances} 
          isLoading={isLoading} 
          emptyStateTitle="No ambulances found"
          emptyStateDescription="Manage your hospital's emergency fleet here."
        />
      </Card>
    </div>
  );
};
