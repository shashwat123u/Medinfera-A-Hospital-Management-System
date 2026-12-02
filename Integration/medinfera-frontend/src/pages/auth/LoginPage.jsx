import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [attempts, setAttempts] = useState(0);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data) => {
    if (attempts >= 10) {
      toast.error('Too many failed attempts. Please try again later.');
      return;
    }

    try {
      const user = await login(data.email, data.password);
      toast.success('Successfully logged in');
      navigate(user?.role === 'SUPER_ADMIN' ? '/hospitals' : '/dashboard');
    } catch (error) {
      setAttempts(prev => prev + 1);
      toast.error(error.response?.data?.message || 'Invalid credentials');
    }
  };

  return (
    <Card className="w-full border-none shadow-none sm:shadow-sm sm:border-slate-100 p-0 sm:p-8 bg-transparent sm:bg-white">
      <div className="mb-8 text-center sm:text-left">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Sign in</h1>
        <p className="text-sm text-slate-500 mt-2">Enter your credentials to access your account</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="relative">
          <Input
            id="email"
            label="Email address"
            type="email"
            placeholder="name@hospital.com"
            autoComplete="email"
            {...register('email')}
            error={errors.email?.message}
            className="pl-10"
          />
          <Mail className="w-5 h-5 text-slate-400 absolute left-3 top-9 pointer-events-none" />
        </div>

        <div className="relative">
          <Input
            id="password"
            label="Password"
            type={showPassword ? 'text' : 'password'}
            placeholder="••••••••"
            autoComplete="current-password"
            {...register('password')}
            error={errors.password?.message}
            className="pl-10 pr-10"
          />
          <Lock className="w-5 h-5 text-slate-400 absolute left-3 top-9 pointer-events-none" />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-9 text-slate-400 hover:text-slate-600 focus:outline-none"
          >
            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        </div>

        {attempts >= 10 && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm font-medium">
            Account temporarily locked due to too many failed attempts.
          </div>
        )}

        <Button
          type="submit"
          className="w-full h-11"
          isLoading={isSubmitting}
          disabled={attempts >= 10}
        >
          Sign in
        </Button>
      </form>

      {import.meta.env.DEV && (
        <div className="mt-10 pt-8 border-t border-slate-100">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest text-center mb-6">Demo Accounts</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              { label: 'Admin', email: 'admin@medinfera.com' },
              { label: 'Staff', email: 'staff@medinfera.com' },
              { label: 'Patient', email: 'patient@medinfera.com' },
              { label: 'Pharmacist', email: 'pharmacist@medinfera.com' },
              { label: 'Doctor', email: 'doctor@medinfera.com' },
            ].map((demo) => (
              <button
                key={demo.email}
                type="button"
                onClick={() => {
                  setAttempts(0);
                  const pass = 'Password@123';
                  setValue('email', demo.email);
                  setValue('password', pass);
                  onSubmit({ email: demo.email, password: pass });
                }}
                className="flex flex-col items-center justify-center p-3 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-white hover:border-primary-200 hover:shadow-sm transition-all group"
              >
                <span className="text-[10px] font-bold text-slate-400 group-hover:text-primary-600 uppercase tracking-tighter mb-1">
                  {demo.label}
                </span>
                <span className="text-[9px] text-slate-400 truncate w-full text-center">
                  {demo.email.split('@')[0]}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
};
