import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { bedService } from '../../services/bedService';
import { PageHeader } from '../../components/layout/PageHeader';
import { StatusBadge } from '../../components/shared/StatusBadge';
import { Tabs } from '../../components/ui/Tabs';

export const BedMapPage = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['beds'],
    queryFn: async () => {
      const firstPage = await bedService.getAll({ page: 1, limit: 100 });
      const { data: beds, pagination } = firstPage.data;
      if (pagination.totalPages <= 1) return beds;

      const remainingPages = await Promise.all(
        Array.from({ length: pagination.totalPages - 1 }, (_, index) =>
          bedService.getAll({ page: index + 2, limit: 100 })
        )
      );
      return beds.concat(...remainingPages.map((response) => response.data.data));
    }
  });

  const generateBedGrid = (wardName) => (
    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4 p-4">
      {data?.filter(b => b.ward?.name === wardName || b.ward?.wardType === wardName.toUpperCase()).map(bed => {
        const bgMap = {
          AVAILABLE: 'bg-emerald-50 border-emerald-200 hover:bg-emerald-100',
          OCCUPIED: 'bg-red-50 border-red-200 hover:bg-red-100',
          RESERVED: 'bg-amber-50 border-amber-200 hover:bg-amber-100',
          MAINTENANCE: 'bg-slate-50 border-slate-200 hover:bg-slate-100',
          BLOCKED: 'bg-purple-50 border-purple-200 hover:bg-purple-100',
        };
        const colorClass = bgMap[bed.status] || bgMap.AVAILABLE;

        return (
          <div key={bed.id} className={`rounded-xl border p-4 cursor-pointer transition-colors ${colorClass}`}>
            <p className="font-bold text-slate-800 text-lg">{bed.bedNumber}</p>
            <StatusBadge status={bed.status} className="mt-2 text-[10px]" />
            {bed.status === 'OCCUPIED' && bed.ipdAdmissions?.[0]?.patient && (
              <p className="text-xs font-medium text-slate-700 mt-2 truncate">
                {bed.ipdAdmissions[0].patient.firstName} {bed.ipdAdmissions[0].patient.lastName}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );

  const tabs = [
    { id: 'general', label: 'General Ward', content: generateBedGrid('GENERAL') },
    { id: 'icu', label: 'ICU', content: generateBedGrid('ICU') },
    { id: 'maternity', label: 'Maternity', content: generateBedGrid('MATERNITY') }
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Bed Map" description="Live view of bed occupancy." />
      <div className="bg-white rounded-2xl border">
        {isLoading ? (
          <div className="p-8 text-center text-slate-500">Loading beds...</div>
        ) : (
          <Tabs tabs={tabs} defaultTab="general" />
        )}
      </div>
    </div>
  );
};
