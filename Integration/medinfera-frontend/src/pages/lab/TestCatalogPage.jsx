import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Plus, Search, Info } from 'lucide-react';
import { labService } from '../../services/labService';
import { PageHeader } from '../../components/layout/PageHeader';
import { DataTable } from '../../components/shared/DataTable';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';

export const TestCatalogPage = () => {
  const [search, setSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['lab-tests', { search }],
    queryFn: async () => {
      const res = await labService.getTests({ search });
      return res.data.data;
    }
  });

  const columns = [
    { header: 'Test Code', accessorKey: 'code', cell: ({ row }) => (
      <span className="font-mono text-xs font-bold text-slate-500">{row.original.code}</span>
    )},
    { header: 'Test Name', accessorKey: 'name', cell: ({ row }) => (
      <div className="font-semibold text-slate-900">{row.original.name}</div>
    )},
    { header: 'Department', accessorKey: 'category', cell: ({ row }) => (
      <Badge variant="info">{row.original.category}</Badge>
    )},
    { header: 'Sample Type', accessorKey: 'sampleType' },
    { header: 'Base Price', accessorKey: 'price', cell: ({ row }) => (
      <div className="font-semibold text-slate-900">₹{row.original.price.toLocaleString()}</div>
    )},
    { header: 'TAT', accessorKey: 'turnaroundHours', cell: ({ row }) => (
      <div className="text-sm text-slate-500">{row.original.turnaroundHours} hrs</div>
    )},
    { header: 'Actions', cell: () => (
      <Button variant="ghost" size="sm" icon={Info}>Details</Button>
    )},
  ];

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Diagnostic Test Catalog" 
        description="Comprehensive list of laboratory tests and diagnostic services."
        actions={
          <Button icon={Plus}>Add New Test</Button>
        }
      />

      <Card className="p-4">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by test name or code..."
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </Card>

      <Card>
        <DataTable 
          columns={columns} 
          data={data || []} 
          isLoading={isLoading} 
          emptyStateTitle="No tests found"
          emptyStateDescription="The diagnostic test catalog is currently empty."
        />
      </Card>
    </div>
  );
};
