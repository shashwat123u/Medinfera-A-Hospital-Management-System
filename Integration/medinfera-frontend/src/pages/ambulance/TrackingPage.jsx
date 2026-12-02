import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Truck, MapPin, Navigation, Clock, ShieldCheck, AlertTriangle } from 'lucide-react';
import { ambulanceService } from '../../services/ambulanceService';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { formatDistanceToNow } from 'date-fns';

export const TrackingPage = () => {
  const { data: dispatches, isLoading } = useQuery({
    queryKey: ['dispatches', 'active'],
    queryFn: async () => {
      const res = await ambulanceService.getDispatches({ status: 'ACTIVE' });
      return res.data.dispatches;
    }
  });

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Ambulance Tracking" 
        description="Monitor live location and progress of emergency response units."
      />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1 space-y-4 max-h-[calc(100vh-200px)] overflow-y-auto pr-2">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest px-2 mb-2">Active Trips ({dispatches?.length || 0})</h3>
          
          {dispatches?.map((trip) => (
            <Card key={trip.id} className="cursor-pointer hover:border-primary-300 transition-all active:scale-[0.98]">
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex gap-2 items-center">
                    <div className="w-8 h-8 bg-primary-900 rounded-lg flex items-center justify-center">
                      <Truck className="w-4 h-4 text-white" />
                    </div>
                    <span className="font-bold text-slate-900">{trip.ambulance?.vehicleNumber}</span>
                  </div>
                  <Badge variant="info" className="animate-pulse">Active</Badge>
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-start gap-2">
                    <div className="mt-1 w-1.5 h-1.5 rounded-full bg-emerald-500 ring-4 ring-emerald-50"></div>
                    <p className="text-xs text-slate-600 font-medium truncate">{trip.pickupLocation}</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="mt-1 w-1.5 h-1.5 rounded-full bg-red-500 ring-4 ring-red-50"></div>
                    <p className="text-xs text-slate-600 font-medium truncate">{trip.destinationLocation}</p>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-50 flex justify-between items-center">
                  <div className="flex items-center gap-1 text-[10px] text-slate-400">
                    <Clock className="w-3 h-3" />
                    <span>Started {formatDistanceToNow(new Date(trip.createdAt))} ago</span>
                  </div>
                  <Button variant="ghost" size="sm" className="h-7 text-[10px] px-2">Details</Button>
                </div>
              </CardContent>
            </Card>
          ))}

          {dispatches?.length === 0 && (
            <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
              <ShieldCheck className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-sm text-slate-500">No active dispatches</p>
            </div>
          )}
        </div>

        <div className="lg:col-span-3">
          <Card className="h-full min-h-[500px] overflow-hidden relative bg-slate-100 border-none">
            {/* Simulated Map UI */}
            <div className="absolute inset-0 bg-[url('https://api.mapbox.com/styles/v1/mapbox/light-v10/static/0,0,1,0,0/800x600?access_token=pk.xxx')] bg-cover opacity-50 grayscale"></div>
            
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center space-y-4 max-w-sm px-6">
                <div className="w-20 h-20 bg-white/80 backdrop-blur rounded-full flex items-center justify-center mx-auto shadow-2xl border-4 border-white">
                  <Navigation className="w-10 h-10 text-primary-600 animate-bounce" />
                </div>
                <h4 className="text-lg font-bold text-slate-800">Live Map Integration</h4>
                <p className="text-sm text-slate-500 leading-relaxed">
                  Real-time GPS tracking is active. Drivers are updating their coordinates every 30 seconds via the mobile data link.
                </p>
                <div className="flex gap-3 justify-center pt-4">
                  <Badge className="bg-slate-800 text-white border-none py-1.5 px-3">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 mr-2 inline-block animate-pulse"></span>
                    Systems Nominal
                  </Badge>
                </div>
              </div>
            </div>

            {/* Map Controls Overlays */}
            <div className="absolute top-4 right-4 space-y-2">
              <button className="w-10 h-10 bg-white rounded-xl shadow-lg border border-slate-100 flex items-center justify-center font-bold text-slate-600 hover:bg-slate-50 transition-all">+</button>
              <button className="w-10 h-10 bg-white rounded-xl shadow-lg border border-slate-100 flex items-center justify-center font-bold text-slate-600 hover:bg-slate-50 transition-all">-</button>
            </div>

            <div className="absolute bottom-4 left-4 right-4">
              <div className="bg-white/90 backdrop-blur p-4 rounded-2xl shadow-xl border border-white flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5 text-red-600" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase">Emergency Alert</p>
                    <p className="text-sm font-semibold text-slate-800">Accident reported near Sector 5</p>
                  </div>
                </div>
                <Button size="sm" className="bg-red-600 hover:bg-red-700">View Alert</Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
