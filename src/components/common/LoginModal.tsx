import React, { useState } from 'react';
import {
  Lock,
  User,
  ShieldCheck,
  GraduationCap,
  X,
  AlertCircle,
  LogIn,
  KeyRound
} from 'lucide-react';
import { CaptchaBox } from './CaptchaBox';
import { store } from '../../lib/store';
import { AdminPasswordModal } from '../admin/AdminPasswordModal';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: { role: 'admin' | 'teacher'; data: any }) => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose, onLoginSuccess }) => {
  const [role, setRole] = useState<'teacher' | 'admin'>('teacher');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [captchaInput, setCaptchaInput] = useState('');
  const [isCaptchaValid, setIsCaptchaValid] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showAdminPasswordModal, setShowAdminPasswordModal] = useState(false);
  const [pendingAdminData, setPendingAdminData] = useState<any>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // 1. Verify captcha
    if (!isCaptchaValid) {
      setErrorMessage('Kode captcha tidak valid. Silakan ketik karakter captcha dengan benar.');
      return;
    }

    // 2. Perform authentication
    const authResult = store.login(role, username, password);
    if (!authResult.success) {
      setErrorMessage(authResult.message);
      return;
    }

    // 3. If admin must change password (PRD 6.2)
    if (role === 'admin' && (authResult.user as any).mustChangePassword) {
      setPendingAdminData(authResult.user);
      setShowAdminPasswordModal(true);
      return;
    }

    // Success
    onLoginSuccess({ role, data: authResult.user });
    onClose();
  };

  const handleAdminPasswordSuccess = () => {
    setShowAdminPasswordModal(false);
    onLoginSuccess({ role: 'admin', data: pendingAdminData });
    onClose();
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md animate-in fade-in">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
          {/* Header */}
          <div className="p-6 bg-gradient-to-r from-blue-600 via-indigo-600 to-slate-900 text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-white/10 rounded-2xl border border-white/20">
                <Lock className="w-6 h-6 text-cyan-300" />
              </div>
              <div>
                <h3 className="font-extrabold text-lg">Portal Masuk Guru & Admin</h3>
                <p className="text-xs text-blue-200">
                  Akses Terproteksi Keamanan Sekolah
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {/* Role Switcher */}
            <div className="flex rounded-2xl bg-slate-100 p-1 border border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setRole('teacher');
                  setUsername('');
                  setPassword('');
                  setErrorMessage(null);
                }}
                className={`flex-1 py-2 text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer ${
                  role === 'teacher'
                    ? 'bg-white text-blue-700 shadow-sm'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <GraduationCap className="w-4 h-4" />
                Login Guru
              </button>
              <button
                type="button"
                onClick={() => {
                  setRole('admin');
                  setUsername('admin');
                  setPassword('');
                  setErrorMessage(null);
                }}
                className={`flex-1 py-2 text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer ${
                  role === 'admin'
                    ? 'bg-white text-indigo-700 shadow-sm'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                Login Admin
              </button>
            </div>

            {/* Hint credentials for testing convenience */}
            <div className="p-3 bg-blue-50/80 border border-blue-200 rounded-2xl text-[11px] text-blue-900 space-y-1.5">
              <span className="font-bold block flex items-center justify-between">
                <span>💡 Akun Siap Pakai Sesuai Mapel:</span>
                <span className="text-[10px] font-normal text-blue-700">Klik untuk isi otomatis</span>
              </span>
              {role === 'teacher' ? (
                <div className="flex flex-col gap-1">
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setUsername('guru_informatika');
                        setPassword('Guru123!');
                      }}
                      className="px-2 py-1 rounded-lg bg-blue-100/80 hover:bg-blue-200 text-blue-800 text-[10px] font-bold transition flex items-center gap-1 cursor-pointer"
                    >
                      💻 Informatika (<code className="text-blue-900">guru_informatika</code>)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setUsername('guru_ipa');
                        setPassword('Guru123!');
                      }}
                      className="px-2 py-1 rounded-lg bg-emerald-100/80 hover:bg-emerald-200 text-emerald-800 text-[10px] font-bold transition flex items-center gap-1 cursor-pointer"
                    >
                      🔬 IPA (<code className="text-emerald-900">guru_ipa</code>)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setUsername('guru_prakarya');
                        setPassword('Guru123!');
                      }}
                      className="px-2 py-1 rounded-lg bg-amber-100/80 hover:bg-amber-200 text-amber-800 text-[10px] font-bold transition flex items-center gap-1 cursor-pointer"
                    >
                      🛠️ Prakarya (<code className="text-amber-900">guru_prakarya</code>)
                    </button>
                  </div>
                  <div className="text-[10px] text-blue-600 font-medium mt-0.5">
                    Password semua guru: <code className="font-bold bg-white px-1.5 py-0.5 rounded border border-blue-200">Guru123!</code>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between">
                  <div>Username: <code className="font-bold">admin</code> • Password: <code className="font-bold">Admin123</code></div>
                  <button
                    type="button"
                    onClick={() => {
                      setUsername('admin');
                      setPassword('Admin123');
                    }}
                    className="px-2 py-0.5 rounded bg-indigo-100 hover:bg-indigo-200 text-indigo-800 text-[10px] font-bold transition cursor-pointer"
                  >
                    Isi Admin
                  </button>
                </div>
              )}
            </div>

            {/* Username input */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Username {role === 'teacher' ? 'Guru' : 'Admin'}
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={role === 'teacher' ? 'guru_rina' : 'admin'}
                  className="w-full pl-10 pr-3.5 py-2.5 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900"
                />
              </div>
            </div>

            {/* Password input */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Kata Sandi (Password)
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-3.5 py-2.5 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900"
                />
              </div>
            </div>

            {/* Captcha Box Component */}
            <CaptchaBox
              onVerify={(valid) => setIsCaptchaValid(valid)}
              value={captchaInput}
              onChange={(val) => setCaptchaInput(val)}
            />

            {errorMessage && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-2 text-xs text-rose-700 font-medium">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-2xl font-bold text-xs shadow-lg shadow-blue-500/25 transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              Masuk ke Dashboard
            </button>
          </form>
        </div>
      </div>

      <AdminPasswordModal
        isOpen={showAdminPasswordModal}
        onSuccess={handleAdminPasswordSuccess}
      />
    </>
  );
};
