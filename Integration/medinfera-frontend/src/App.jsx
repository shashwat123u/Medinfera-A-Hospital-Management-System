import React from 'react';
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import { AuthProvider } from './contexts/AuthContext';
import { SocketProvider } from './contexts/SocketContext';
import { ProtectedRoute } from './components/guards/ProtectedRoute';
import { RoleGuard } from './components/guards/RoleGuard';

import { AuthLayout } from './components/layout/AuthLayout';
import { AppLayout } from './components/layout/AppLayout';

import { LoginPage } from './pages/auth/LoginPage';
import { ChangePasswordPage } from './pages/auth/ChangePasswordPage';
import { DashboardSelector } from './pages/dashboard';

import { HospitalListPage } from './pages/hospitals/HospitalListPage';
import { HospitalDetailPage } from './pages/hospitals/HospitalDetailPage';
import { HospitalFormPage } from './pages/hospitals/HospitalFormPage';
import { UserListPage } from './pages/users/UserListPage';
import { UserFormPage } from './pages/users/UserFormPage';
import { DoctorListPage } from './pages/doctors/DoctorListPage';
import { DoctorDetailPage } from './pages/doctors/DoctorDetailPage';
import { DoctorSchedulePage } from './pages/doctors/DoctorSchedulePage';
import { DoctorRegistrationPage } from './pages/doctors/DoctorRegistrationPage';
import { PatientListPage } from './pages/patients/PatientListPage';
import { PatientDetailPage } from './pages/patients/PatientDetailPage';
import { PatientRegistrationPage } from './pages/patients/PatientRegistrationPage';
import { MedicalHistoryPage } from './pages/patients/MedicalHistoryPage';
import { AppointmentListPage } from './pages/appointments/AppointmentListPage';
import { AppointmentDetailPage } from './pages/appointments/AppointmentDetailPage';
import { BookAppointmentPage } from './pages/appointments/BookAppointmentPage';
import { WardListPage } from './pages/beds/WardListPage';
import { BedMapPage } from './pages/beds/BedMapPage';
import { BedStatsPage } from './pages/beds/BedStatsPage';
import { IpdListPage } from './pages/ipd/IpdListPage';
import { IpdDetailPage } from './pages/ipd/IpdDetailPage';
import { AdmitPatientPage } from './pages/ipd/AdmitPatientPage';
import { PrescriptionListPage } from './pages/prescriptions/PrescriptionListPage';
import { CreatePrescriptionPage } from './pages/prescriptions/CreatePrescriptionPage';
import { DispensePage } from './pages/prescriptions/DispensePage';
import { MedicineListPage } from './pages/medicines/MedicineListPage';
import { AddMedicinePage } from './pages/medicines/AddMedicinePage';
import { LowStockPage } from './pages/medicines/LowStockPage';
import { SupplierListPage } from './pages/medicines/SupplierListPage';
import { PurchaseOrderPage } from './pages/medicines/PurchaseOrderPage';
import { LabOrderListPage } from './pages/lab/LabOrderListPage';
import { LabOrderDetailPage } from './pages/lab/LabOrderDetailPage';
import { CreateLabOrderPage } from './pages/lab/CreateLabOrderPage';
import { TestCatalogPage } from './pages/lab/TestCatalogPage';
import { EnterResultsPage } from './pages/lab/EnterResultsPage';
import { InvoiceListPage } from './pages/invoices/InvoiceListPage';
import { InvoiceDetailPage } from './pages/invoices/InvoiceDetailPage';
import { CreateInvoicePage } from './pages/invoices/CreateInvoicePage';
import { PaymentHistoryPage } from './pages/invoices/PaymentHistoryPage';
import { AmbulanceListPage } from './pages/ambulance/AmbulanceListPage';
import { DispatchPage } from './pages/ambulance/DispatchPage';
import { TrackingPage } from './pages/ambulance/TrackingPage';
import { PayrollPage } from './pages/payouts/PayrollPage';
import { PayoutsPage } from './pages/payouts/PayoutsPage';
import { NotificationsPage } from './pages/notifications/NotificationsPage';
import { FractureScansPage } from './pages/fracture/FractureScansPage';

const router = createBrowserRouter([
  {
    path: '/login',
    element: <AuthLayout />,
    children: [
      { index: true, element: <LoginPage /> },
    ],
  },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: 'dashboard', element: <DashboardSelector /> },
      
      { path: 'hospitals', element: <RoleGuard allowedRoles={['SUPER_ADMIN']}><HospitalListPage /></RoleGuard> },
      { path: 'hospitals/new', element: <RoleGuard allowedRoles={['SUPER_ADMIN']}><HospitalFormPage /></RoleGuard> },
      { path: 'hospitals/:id', element: <RoleGuard allowedRoles={['SUPER_ADMIN']}><HospitalDetailPage /></RoleGuard> },
      
      { path: 'users', element: <RoleGuard allowedRoles={['ADMIN']}><UserListPage /></RoleGuard> },
      { path: 'users/new', element: <RoleGuard allowedRoles={['ADMIN']}><UserFormPage /></RoleGuard> },
      
      { path: 'doctors', element: <DoctorListPage /> },
      { path: 'doctors/register', element: <RoleGuard allowedRoles={['ADMIN']}><DoctorRegistrationPage /></RoleGuard> },
      { path: 'doctors/:id', element: <DoctorDetailPage /> },
      { path: 'doctors/:id/schedule', element: <DoctorSchedulePage /> },
      
      { path: 'patients', element: <PatientListPage /> },
      { path: 'patients/register', element: <RoleGuard allowedRoles={['ADMIN', 'RECEPTIONIST', 'NURSE', 'STAFF']}><PatientRegistrationPage /></RoleGuard> },
      { path: 'patients/:id', element: <PatientDetailPage /> },
      { path: 'patients/:id/history', element: <MedicalHistoryPage /> },
      
      { path: 'appointments', element: <AppointmentListPage /> },
      { path: 'appointments/book', element: <RoleGuard allowedRoles={['STAFF']}><BookAppointmentPage /></RoleGuard> },
      { path: 'appointments/:id', element: <AppointmentDetailPage /> },
      
      { path: 'beds/wards', element: <WardListPage /> },
      { path: 'beds', element: <BedMapPage /> },
      { path: 'beds/stats', element: <BedStatsPage /> },
      
      { path: 'ipd', element: <IpdListPage /> },
      { path: 'ipd/admit', element: <AdmitPatientPage /> },
      { path: 'ipd/:id', element: <IpdDetailPage /> },
      
      { path: 'medicines', element: <MedicineListPage /> },
      { path: 'medicines/new', element: <AddMedicinePage /> },
      { path: 'medicines/low-stock', element: <LowStockPage /> },
      { path: 'medicines/suppliers', element: <SupplierListPage /> },
      { path: 'medicines/purchase-orders', element: <PurchaseOrderPage /> },
      
      { path: 'prescriptions', element: <PrescriptionListPage /> },
      { path: 'prescriptions/create', element: <CreatePrescriptionPage /> },
      { path: 'prescriptions/dispense', element: <DispensePage /> },
      
      { path: 'lab/orders', element: <LabOrderListPage /> },
      { path: 'lab/orders/new', element: <CreateLabOrderPage /> },
      { path: 'lab/orders/:id', element: <LabOrderDetailPage /> },
      { path: 'lab/orders/:id/results', element: <EnterResultsPage /> },
      { path: 'lab/tests', element: <TestCatalogPage /> },
      
      { path: 'billing/invoices', element: <InvoiceListPage /> },
      { path: 'billing/invoices/create', element: <CreateInvoicePage /> },
      { path: 'billing/invoices/:id', element: <InvoiceDetailPage /> },
      { path: 'billing/invoices/payments', element: <PaymentHistoryPage /> },
      
      { path: 'ambulance', element: <RoleGuard allowedRoles={['ADMIN', 'RECEPTIONIST', 'STAFF', 'DRIVER', 'NURSE']}><AmbulanceListPage /></RoleGuard> },
      { path: 'ambulance/dispatch', element: <RoleGuard allowedRoles={['ADMIN', 'RECEPTIONIST', 'STAFF']}><DispatchPage /></RoleGuard> },
      { path: 'ambulance/tracking', element: <RoleGuard allowedRoles={['ADMIN', 'RECEPTIONIST', 'STAFF', 'DRIVER', 'NURSE']}><TrackingPage /></RoleGuard> },
      
      { path: 'payroll', element: <PayrollPage /> },
      { path: 'payouts', element: <PayoutsPage /> },
      
      { path: 'notifications', element: <NotificationsPage /> },
      { path: 'fracture-scans', element: <RoleGuard allowedRoles={['DOCTOR', 'PATIENT']}><FractureScansPage /></RoleGuard> },
      { path: 'settings/password', element: <ChangePasswordPage /> },
    ],
  },
  {
    path: '/403',
    element: <div className="flex h-screen items-center justify-center"><h1 className="text-2xl font-bold">403 - Forbidden</h1></div>
  },
  {
    path: '*',
    element: <Navigate to="/" replace />
  }
]);

function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <RouterProvider router={router} />
        <Toaster position="top-right" />
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;
