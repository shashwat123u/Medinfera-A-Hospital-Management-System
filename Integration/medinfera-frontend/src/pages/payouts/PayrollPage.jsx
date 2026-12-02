import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Plus, Download, IndianRupee, CheckCircle2, Clock } from 'lucide-react';
import { payoutService } from '../../services/payoutService';
import { PageHeader } from '../../components/layout/PageHeader';
import { DataTable } from '../../components/shared/DataTable';
import { StatusBadge } from '../../components/shared/StatusBadge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Select } from '../../components/ui/Select';

export const PayrollPage = () => {
  const [page, setPage] = useState(1);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());

  const { data, isLoading } = useQuery({
    queryKey: ['payroll', { page, month, year }],
    queryFn: async () => {
      const res = await payoutService.getPayroll({ page, limit: 10, month, year });
      return res.data;
    }
  });

  const payrollRecords = data?.data || [];
  const pendingRecords = payrollRecords.filter(record => record.status === 'PENDING');
  const visibleNetSalary = payrollRecords.reduce((total, record) => total + Number(record.netSalary || 0), 0);
  const visiblePendingAmount = pendingRecords.reduce((total, record) => total + Number(record.netSalary || 0), 0);

  const columns = [
    { header: 'Employee', cell: ({ row }) => (
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center font-bold text-slate-500 text-xs">
          {row.original.userId?.slice(-2).toUpperCase()}
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-900">Staff {row.original.userId?.slice(-8).toUpperCase()}</p>
          <p className="text-[10px] text-slate-500 uppercase tracking-wider">Payroll record</p>
        </div>
      </div>
    )},
    { header: 'Base Salary', accessorKey: 'basicSalary', cell: ({ row }) => (
      <div className="text-sm font-medium text-slate-700">₹{Number(row.original.basicSalary || 0).toLocaleString()}</div>
    )},
    { header: 'Allowances', accessorKey: 'allowances', cell: ({ row }) => (
      <div className="text-sm text-emerald-600">+₹{(row.original.allowances || 0).toLocaleString()}</div>
    )},
    { header: 'Deductions', accessorKey: 'deductions', cell: ({ row }) => (
      <div className="text-sm text-red-500">-₹{(row.original.deductions || 0).toLocaleString()}</div>
    )},
    { header: 'Net Salary', cell: ({ row }) => (
      <div className="font-bold text-slate-900">₹{Number(row.original.netSalary || 0).toLocaleString()}</div>
    )},
    { header: 'Status', cell: ({ row }) => <StatusBadge status={row.original.status} /> },
    { header: 'Actions', cell: ({ row }) => (
      <Button variant="ghost" size="sm" icon={Download}>Payslip</Button>
    )},
  ];

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Staff Payroll" 
        description="Manage employee salaries, allowances, and monthly payouts."
        actions={
          <div className="flex gap-2">
            <Button variant="secondary" icon={Plus}>Generate Payroll</Button>
            <Button icon={CheckCircle2}>Approve All</Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 bg-primary-900 text-white border-none">
          <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center">
              <IndianRupee className="w-6 h-6 text-white" />
            </div>
            <Badge className="bg-white/20 text-white border-none">Current Page</Badge>
          </div>
            <p className="text-xs text-primary-200 uppercase font-medium tracking-widest">Net Salary</p>
            <p className="text-2xl font-bold mt-1">₹{visibleNetSalary.toLocaleString()}</p>
          <div className="mt-4 flex items-center gap-2 text-xs text-primary-300">
            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
              <span>{payrollRecords.filter(record => record.status === 'PAID').length} Payrolls Paid</span>
          </div>
        </Card>

        <Card className="p-6 flex flex-col justify-center gap-2">
          <p className="text-xs text-slate-500 uppercase font-medium tracking-widest">Pending Approval</p>
            <p className="text-2xl font-bold text-slate-900">₹{visiblePendingAmount.toLocaleString()}</p>
          <div className="flex items-center gap-2 text-xs text-amber-600">
            <Clock className="w-3 h-3" />
              <span>{pendingRecords.length} Payrolls Pending</span>
          </div>
        </Card>

        <Card className="p-6 flex items-center justify-center gap-6">
          <div className="text-center">
            <p className="text-xs text-slate-500 uppercase font-medium mb-1">Month</p>
            <Select value={month} onChange={(e) => setMonth(parseInt(e.target.value))} className="w-32">
              <option value={1}>January</option>
              <option value={2}>February</option>
              <option value={3}>March</option>
              <option value={4}>April</option>
              <option value={5}>May</option>
              <option value={6}>June</option>
              <option value={7}>July</option>
              <option value={8}>August</option>
              <option value={9}>September</option>
              <option value={10}>October</option>
              <option value={11}>November</option>
              <option value={12}>December</option>
            </Select>
          </div>
          <div className="text-center">
            <p className="text-xs text-slate-500 uppercase font-medium mb-1">Year</p>
            <Select value={year} onChange={(e) => setYear(parseInt(e.target.value))} className="w-24">
              <option value={2026}>2026</option>
              <option value={2025}>2025</option>
              <option value={2024}>2024</option>
            </Select>
          </div>
        </Card>
      </div>

      <Card>
        <DataTable 
          columns={columns} 
          data={payrollRecords} 
          isLoading={isLoading} 
          pagination={{ page, totalPages: data?.pagination?.totalPages || 1 }}
          onPageChange={setPage}
          emptyStateTitle="No payroll records"
          emptyStateDescription="Payroll records for the selected month will appear here."
        />
      </Card>
    </div>
  );
};
