import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { FileText, IndianRupee, Printer, Download, CreditCard, Clock, User, Calendar } from 'lucide-react';
import { invoiceService } from '../../services/invoiceService';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card, CardContent } from '../../components/ui/Card';
import { Skeleton } from '../../components/ui/Skeleton';
import { StatusBadge } from '../../components/shared/StatusBadge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { format } from 'date-fns';

export const InvoiceDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMode, setPaymentMode] = useState('CASH');

  const { data: invoice, isLoading } = useQuery({
    queryKey: ['invoices', id],
    queryFn: async () => {
      const res = await invoiceService.getById(id);
      return res.data.data;
    }
  });

  const issueMutation = useMutation({
    mutationFn: () => invoiceService.issue(id),
    onSuccess: () => {
      toast.success('Invoice issued');
      queryClient.invalidateQueries({ queryKey: ['invoices', id] });
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
    },
    onError: (error) => toast.error(error.response?.data?.message || 'Failed to issue invoice'),
  });

  const paymentMutation = useMutation({
    mutationFn: () => invoiceService.addPayment({
      invoiceId: id,
      paymentMode,
      amount: Number(paymentAmount),
    }),
    onSuccess: () => {
      toast.success('Payment recorded');
      setPaymentAmount('');
      setShowPaymentForm(false);
      queryClient.invalidateQueries({ queryKey: ['invoices', id] });
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      queryClient.invalidateQueries({ queryKey: ['payments', 'history'] });
    },
    onError: (error) => toast.error(error.response?.data?.message || 'Failed to record payment'),
  });

  if (isLoading) return <Skeleton className="h-96 w-full rounded-2xl" />;

  const breadcrumbs = [
    { label: 'Invoices', path: '/billing/invoices' },
    { label: invoice?.invoiceNumber || 'Invoice Details' },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <PageHeader 
        title={`Invoice #${invoice?.invoiceNumber}`} 
        description="Detailed breakdown of charges and payment status."
        breadcrumbs={breadcrumbs}
        actions={
          <div className="flex gap-2">
            <Button variant="secondary" icon={Printer}>Print</Button>
            <Button variant="secondary" icon={Download}>Download PDF</Button>
            {invoice?.status === 'DRAFT' && (
              <Button onClick={() => issueMutation.mutate()} isLoading={issueMutation.isPending}>Issue Invoice</Button>
            )}
            {invoice?.status !== 'PAID' && invoice?.status !== 'CANCELLED' && invoice?.status !== 'DRAFT' && (
              <Button icon={CreditCard} onClick={() => setShowPaymentForm((visible) => !visible)}>Record Payment</Button>
            )}
          </div>
        }
      />

      {showPaymentForm && (
        <Card>
          <CardContent className="pt-6">
            <form
              className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end"
              onSubmit={(event) => {
                event.preventDefault();
                paymentMutation.mutate();
              }}
            >
              <Input
                label={`Amount (due ₹${Number(invoice?.dueAmount || 0).toLocaleString()})`}
                type="number"
                min="0.01"
                max={invoice?.dueAmount}
                step="0.01"
                required
                value={paymentAmount}
                onChange={(event) => setPaymentAmount(event.target.value)}
              />
              <Select label="Payment Method" value={paymentMode} onChange={(event) => setPaymentMode(event.target.value)}>
                <option value="CASH">Cash</option>
                <option value="CARD">Card</option>
                <option value="UPI">UPI</option>
                <option value="NETBANKING">Net Banking</option>
                <option value="CHEQUE">Cheque</option>
                <option value="INSURANCE">Insurance</option>
                <option value="CREDIT">Credit</option>
              </Select>
              <Button type="submit" isLoading={paymentMutation.isPending}>Submit Payment</Button>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardContent className="pt-8">
              {/* Header Info */}
              <div className="flex justify-between items-start mb-10 pb-10 border-b border-slate-100">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center font-bold text-primary-600">
                      MI
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">MedInfera Hospital</h3>
                      <p className="text-xs text-slate-500">123 Healthcare Blvd, Tech City</p>
                    </div>
                  </div>
                  <div className="pt-2">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Billed To</p>
                    <p className="text-sm font-bold text-slate-900">{invoice?.patient?.firstName} {invoice?.patient?.lastName}</p>
                    <p className="text-xs text-slate-500">{invoice?.patient?.phone}</p>
                  </div>
                </div>
                <div className="text-right space-y-4">
                  <StatusBadge status={invoice?.status} />
                  <div className="pt-2">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Date Issued</p>
                    <p className="text-sm font-bold text-slate-900">{invoice?.issuedAt ? format(new Date(invoice.issuedAt), 'dd MMM yyyy') : 'Not issued'}</p>
                  </div>
                </div>
              </div>

              {/* Items Table */}
              <div className="space-y-4">
                <div className="grid grid-cols-12 gap-4 px-2 text-xs font-bold text-slate-400 uppercase tracking-widest">
                  <div className="col-span-6">Description</div>
                  <div className="col-span-2 text-right">Qty</div>
                  <div className="col-span-2 text-right">Price</div>
                  <div className="col-span-2 text-right">Total</div>
                </div>
                
                <div className="divide-y divide-slate-50">
                  {invoice?.items?.map((item, index) => (
                    <div key={index} className="grid grid-cols-12 gap-4 items-center py-4 px-2 hover:bg-slate-50 transition-colors rounded-xl">
                      <div className="col-span-6">
                        <p className="text-sm font-semibold text-slate-900">{item.description}</p>
                        <p className="text-xs text-slate-500">{item.description}</p>
                      </div>
                      <div className="col-span-2 text-right text-sm text-slate-600">{item.quantity}</div>
                      <div className="col-span-2 text-right text-sm text-slate-600">₹{Number(item.unitPrice).toLocaleString()}</div>
                      <div className="col-span-2 text-right text-sm font-bold text-slate-900">₹{Number(item.totalPrice).toLocaleString()}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Summary */}
              <div className="mt-10 pt-10 border-t-2 border-slate-50 flex justify-end">
                <div className="w-64 space-y-3">
                  <div className="flex justify-between text-sm text-slate-500">
                    <span>Subtotal</span>
                    <span className="font-semibold text-slate-900">₹{Number(invoice?.subtotal || 0).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm text-slate-500">
                    <span>Tax (0%)</span>
                    <span className="font-semibold text-slate-900">₹{Number(invoice?.gstAmount || 0).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm text-slate-500 pb-3 border-b border-slate-100">
                    <span>Paid Amount</span>
                    <span className="font-semibold text-emerald-600">-₹{Number(invoice?.paidAmount || 0).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between pt-2">
                    <span className="font-bold text-slate-900 uppercase tracking-wider">Total Due</span>
                    <span className="text-xl font-bold text-primary-600">₹{Number(invoice?.dueAmount || 0).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardContent className="pt-6">
              <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-2">
                <Clock className="w-4 h-4 text-primary-600" />
                Payment History
              </h4>
              <div className="space-y-4">
                {invoice?.payments?.length > 0 ? (
                  invoice.payments.map((payment, idx) => (
                    <div key={idx} className="flex justify-between items-center text-xs p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <div>
                        <p className="font-bold text-slate-900">₹{payment.amount.toLocaleString()}</p>
                        <p className="text-slate-500">{payment.paymentMode} • {format(new Date(payment.createdAt), 'dd MMM')}</p>
                      </div>
                      <StatusBadge status="PAID" size="sm" />
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-500 italic text-center py-4">No payments recorded yet.</p>
                )}
              </div>
            </CardContent>
          </Card>

          <div className="bg-primary-900 rounded-2xl p-6 text-white">
            <h4 className="font-bold mb-2">Need Assistance?</h4>
            <p className="text-xs text-primary-200 mb-4">If you have any questions regarding this invoice, please contact the billing department.</p>
            <Button variant="secondary" className="w-full bg-white/10 border-white/20 text-white hover:bg-white/20">Contact Billing</Button>
          </div>
        </div>
      </div>
    </div>
  );
};
