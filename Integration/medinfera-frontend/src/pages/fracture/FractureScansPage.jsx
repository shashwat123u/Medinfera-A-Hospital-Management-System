import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, Bone, CheckCircle2, FileImage, ScanLine, Send, ShieldAlert } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth';
import { fractureScanService } from '../../services/fractureScanService';
import { patientService } from '../../services/patientService';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Select } from '../../components/ui/Select';
import { Textarea } from '../../components/ui/Textarea';
import { Badge } from '../../components/ui/Badge';
import { Skeleton } from '../../components/ui/Skeleton';

const readImage = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.onerror = () => reject(new Error('Could not read the selected image'));
  reader.readAsDataURL(file);
});

export const FractureScansPage = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const isDoctor = user?.role === 'DOCTOR';
  const [patientId, setPatientId] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [selectedScanId, setSelectedScanId] = useState('');
  const [notes, setNotes] = useState('');
  const [recommendations, setRecommendations] = useState('');

  const { data: scans, isLoading } = useQuery({
    queryKey: ['fracture-scans'],
    queryFn: async () => (await fractureScanService.getAll()).data.data,
  });

  const { data: patients } = useQuery({
    queryKey: ['patients', 'fracture-scans'],
    queryFn: async () => (await patientService.getAll({ limit: 100 })).data.data,
    enabled: isDoctor,
  });

  const { data: selectedScan, isLoading: isScanLoading } = useQuery({
    queryKey: ['fracture-scans', selectedScanId],
    queryFn: async () => (await fractureScanService.getById(selectedScanId)).data.data,
    enabled: Boolean(selectedScanId),
  });

  const analyzeMutation = useMutation({
    mutationFn: async () => {
      if (!imageFile || !patientId) throw new Error('Choose a patient and an X-ray image first');
      if (!['image/png', 'image/jpeg'].includes(imageFile.type)) {
        throw new Error('Choose a PNG or JPEG image');
      }
      if (imageFile.size > 5 * 1024 * 1024) throw new Error('Image must be no larger than 5 MB');
      const imageData = await readImage(imageFile);
      return fractureScanService.analyze({ patientId, imageData });
    },
    onSuccess: (res) => {
      const scan = res.data.data;
      setSelectedScanId(scan.id);
      setNotes('');
      setRecommendations('');
      queryClient.invalidateQueries({ queryKey: ['fracture-scans'] });
      toast.success('Analysis complete. Review the result before sending it.');
    },
    onError: (error) => toast.error(error.response?.data?.message || error.message || 'Analysis failed'),
  });

  const sendMutation = useMutation({
    mutationFn: () => fractureScanService.send(selectedScanId, {
      doctorNotes: notes,
      recommendations,
    }),
    onSuccess: () => {
      toast.success('Reviewed report sent to the patient');
      setSelectedScanId('');
      setImageFile(null);
      setPatientId('');
      setNotes('');
      setRecommendations('');
      queryClient.invalidateQueries({ queryKey: ['fracture-scans'] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
    onError: (error) => toast.error(error.response?.data?.message || 'Could not send the report'),
  });

  const openScan = (scan) => {
    setSelectedScanId(scan.id);
    setNotes(scan.doctorNotes || '');
    setRecommendations(scan.recommendations || '');
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <PageHeader
        title={isDoctor ? 'X-ray fracture review' : 'My X-ray reports'}
        description={isDoctor
          ? 'Review an AI-assisted X-ray result, then approve and send the report to your patient.'
          : 'View X-ray reports reviewed and shared by your doctor.'}
      />

      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 flex gap-3 text-amber-900">
        <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
        <p className="text-sm">
          AI results are experimental decision support, not a medical diagnosis. A qualified clinician must review the X-ray and confirm the report.
        </p>
      </div>

      {isDoctor && (
        <Card>
          <CardContent className="space-y-5">
            <div className="flex items-center gap-2 text-slate-800">
              <ScanLine className="w-5 h-5 text-primary-600" />
              <h2 className="font-semibold">Analyze an X-ray</h2>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <Select label="Patient" value={patientId} onChange={(event) => setPatientId(event.target.value)}>
                <option value="">Select a patient</option>
                {patients?.map((patient) => (
                  <option key={patient.id} value={patient.id}>
                    {patient.firstName} {patient.lastName} ({patient.patientCode})
                  </option>
                ))}
              </Select>
              <label className="block text-sm font-medium text-slate-700">
                X-ray image (PNG or JPEG, max 5 MB)
                <input
                  type="file"
                  accept="image/png,image/jpeg"
                  className="mt-2 block w-full rounded-xl border border-slate-300 p-2 text-sm"
                  onChange={(event) => setImageFile(event.target.files?.[0] || null)}
                />
              </label>
            </div>
            <Button
              icon={ScanLine}
              isLoading={analyzeMutation.isPending}
              disabled={!patientId || !imageFile}
              onClick={() => analyzeMutation.mutate()}
            >
              Analyze image
            </Button>
          </CardContent>
        </Card>
      )}

      {selectedScanId && (
        isScanLoading ? <Skeleton className="h-80 rounded-2xl" /> : selectedScan && (
          <Card>
            <CardContent className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    {isDoctor
                      ? `${selectedScan.patient.firstName} ${selectedScan.patient.lastName}`
                      : `Report from Dr. ${selectedScan.doctor.user.firstName} ${selectedScan.doctor.user.lastName}`}
                  </h2>
                  <p className="text-sm text-slate-500">
                    {new Date(selectedScan.createdAt).toLocaleString()}
                  </p>
                </div>
                <Badge variant={selectedScan.status === 'SENT' ? 'success' : 'warning'}>
                  {selectedScan.status}
                </Badge>
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                <img
                  src={selectedScan.imageData}
                  alt="Patient X-ray"
                  className="max-h-[28rem] w-full rounded-xl border border-slate-200 bg-slate-50 object-contain"
                />
                <div className="space-y-4">
                  <div className={`rounded-xl p-4 ${selectedScan.isFractured ? 'bg-red-50 text-red-800' : 'bg-emerald-50 text-emerald-800'}`}>
                    <div className="flex items-center gap-2 font-semibold">
                      {selectedScan.isFractured ? <AlertTriangle className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5" />}
                      AI flag: {selectedScan.isFractured ? 'Possible fracture' : 'No fracture flagged'}
                    </div>
                    <p className="mt-1 text-sm">Model confidence: {selectedScan.confidenceScore.toFixed(1)}% (not a measure of diagnostic certainty)</p>
                  </div>

                  {isDoctor && selectedScan.status === 'DRAFT' ? (
                    <>
                      <Textarea
                        label="Doctor's assessment"
                        value={notes}
                        onChange={(event) => setNotes(event.target.value)}
                        rows={3}
                        placeholder="Required: record your independent clinical assessment"
                      />
                      <Textarea
                        label="Recommendations for the patient"
                        value={recommendations}
                        onChange={(event) => setRecommendations(event.target.value)}
                        rows={3}
                        placeholder="Add follow-up or care recommendations"
                      />
                      <Button
                        icon={Send}
                        isLoading={sendMutation.isPending}
                        disabled={!notes.trim()}
                        onClick={() => sendMutation.mutate()}
                      >
                        Confirm review and send to patient
                      </Button>
                    </>
                  ) : (
                    <>
                      <div>
                        <h3 className="text-sm font-semibold text-slate-700">Doctor's assessment</h3>
                        <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">{selectedScan.doctorNotes || 'No additional notes.'}</p>
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-slate-700">Recommendations</h3>
                        <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">{selectedScan.recommendations || 'No recommendations recorded.'}</p>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )
      )}

      <section className="space-y-3">
        <h2 className="font-semibold text-slate-800">{isDoctor ? 'Your scans' : 'Shared reports'}</h2>
        {isLoading ? (
          <Skeleton className="h-40 rounded-2xl" />
        ) : scans?.length ? (
          scans.map((scan) => (
            <Card key={scan.id}>
              <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-primary-50 p-3 text-primary-600">
                    {isDoctor ? <Bone className="w-5 h-5" /> : <FileImage className="w-5 h-5" />}
                  </div>
                  <div>
                    <p className="font-medium text-slate-900">
                      {isDoctor
                        ? `${scan.patient.firstName} ${scan.patient.lastName}`
                        : `Dr. ${scan.doctor.user.firstName} ${scan.doctor.user.lastName}`}
                    </p>
                    <p className="text-xs text-slate-500">
                      {new Date(scan.createdAt).toLocaleDateString()} · {scan.isFractured ? 'Possible fracture flagged' : 'No fracture flagged'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={scan.status === 'SENT' ? 'success' : 'warning'}>{scan.status}</Badge>
                  <Button variant="secondary" size="sm" onClick={() => openScan(scan)}>View report</Button>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card>
            <CardContent className="py-10 text-center text-sm text-slate-500">
              {isDoctor ? 'No X-ray scans yet.' : 'No X-ray reports have been shared with you yet.'}
            </CardContent>
          </Card>
        )}
      </section>
    </div>
  );
};
