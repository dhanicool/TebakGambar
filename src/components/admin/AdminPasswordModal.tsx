import React, { useState } from 'react';
import { Lock, ShieldAlert, CheckCircle2, AlertCircle, KeyRound } from 'lucide-react';
import { store } from '../../lib/store';

interface AdminPasswordModalProps {
  isOpen: boolean;
  onSuccess: () => void;
}

export const AdminPasswordModal: React.FC<AdminPasswordModalProps> = ({ isOpen, onSuccess }) => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const checks = [
    { label: 'Minimal 8 karakter', valid: newPassword.length >= 8 },
    { label: 'Minimal 1 huruf besar (A-Z)', valid: /[A-Z]/.test(newPassword) },
    { label: 'Minimal 1 huruf kecil (a-z)', valid: /[a-z]/.test(newPassword) },
    { label: 'Minimal 1 angka (0-9)', valid: /[0-9]/.test(newPassword) },
    {
      label: 'Minimal 1 karakter khusus (!@#$%^&*...)',
      valid: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(newPassword)
    }
  ];

  const allPassed = checks.every((c) => c.valid);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!allPassed) {
      setError('Harap penuhi semua kriteria keamanan password di bawah.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Konfirmasi password tidak cocok.');
      return;
    }

    const res = store.setAdminNewPassword(newPassword);
    if (!res.success) {
      setError(res.message);
      return;
    }

    setError(null);
    onSuccess();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
        <div className="p-6 bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white flex items-center gap-3">
          <div className="p-3 bg-white/20 rounded-2xl">
            <ShieldAlert className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-lg">Wajib Ganti Password</h3>
            <p className="text-xs text-white/90">
              Keamanan Login Pertama Administrator
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed">
            Password bootstrap default (<code className="font-mono font-bold">Admin123</code>) wajib diganti untuk mematuhi kebijakan keamanan sistem sekolah.
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
              Password Baru
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Contoh: Admin@2026"
                className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
              Konfirmasi Password Baru
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ketik ulang password baru"
                className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>

          {/* Password Strength Checklist */}
          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-1.5 text-xs">
            <span className="font-semibold text-slate-700 block mb-1">Standar Keamanan:</span>
            {checks.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2">
                {item.valid ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <div className="w-4 h-4 rounded-full border border-slate-300 shrink-0" />
                )}
                <span className={item.valid ? 'text-emerald-700 font-medium' : 'text-slate-500'}>
                  {item.label}
                </span>
              </div>
            ))}
          </div>

          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2 text-xs text-rose-700 font-medium">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={!allPassed}
            className={`w-full py-3 rounded-xl font-bold text-sm text-white shadow-lg transition flex items-center justify-center gap-2 ${
              allPassed
                ? 'bg-amber-600 hover:bg-amber-700 shadow-amber-500/25 cursor-pointer'
                : 'bg-slate-300 cursor-not-allowed text-slate-500'
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            Simpan Password & Masuk
          </button>
        </form>
      </div>
    </div>
  );
};
