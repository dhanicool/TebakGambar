import React, { useState } from 'react';
import {
  X,
  Github,
  Flame,
  Globe,
  Sparkles,
  CheckCircle2,
  Copy,
  ExternalLink,
  ShieldAlert,
  Layers,
  Terminal,
  Database
} from 'lucide-react';
import { store } from '../../lib/store';

interface DeploymentGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DeploymentGuideModal: React.FC<DeploymentGuideModalProps> = ({ isOpen, onClose }) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'vercel' | 'github' | 'firebase'>('overview');

  if (!isOpen) return null;

  const fbConfig = store.getFirebaseConfig();

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl max-h-[90vh] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-950 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-blue-600/30 border border-blue-400/30">
              <Layers className="w-6 h-6 text-cyan-300" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Panduan Arsitektur & Deployment</h2>
              <p className="text-xs text-slate-300">
                Google AI Studio → GitHub → Vercel Production + Firebase Database
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-6 gap-2 pt-2">
          {[
            { id: 'overview', label: 'Ringkasan Alur', icon: Globe },
            { id: 'github', label: '1. GitHub Sync', icon: Github },
            { id: 'vercel', label: '2. Vercel Deploy', icon: ExternalLink },
            { id: 'firebase', label: '3. Firebase Real-Time', icon: Flame }
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-t-xl transition border-t-2 ${
                  active
                    ? 'bg-white text-blue-600 border-blue-600 shadow-sm'
                    : 'text-slate-600 border-transparent hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-slate-800 text-sm">
          {activeTab === 'overview' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-blue-900">Arsitektur Terpadu Sesuai PRD</h4>
                  <p className="text-xs text-blue-800 mt-1">
                    Aplikasi ini dirancang modular full-stack: Siswa mengakses <code className="bg-blue-100 px-1 py-0.5 rounded font-mono">/ujian</code> tanpa login, sedangkan Guru dan Admin login via <code className="bg-blue-100 px-1 py-0.5 rounded font-mono">/guru</code> atau <code className="bg-blue-100 px-1 py-0.5 rounded font-mono">/admin</code> dengan captcha & validasi password ketat.
                  </p>
                </div>
              </div>

              {/* Architecture Steps Grid */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="text-xs font-bold text-slate-500 mb-1">LANGKAH 1</div>
                  <div className="flex items-center gap-2 font-bold text-slate-900">
                    <Sparkles className="w-4 h-4 text-purple-600" />
                    AI Studio
                  </div>
                  <p className="text-xs text-slate-600 mt-2">
                    Mengembangkan fitur & Gemini AI Image Recognition untuk bank soal alat SMP.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="text-xs font-bold text-slate-500 mb-1">LANGKAH 2</div>
                  <div className="flex items-center gap-2 font-bold text-slate-900">
                    <Github className="w-4 h-4 text-slate-900" />
                    GitHub
                  </div>
                  <p className="text-xs text-slate-600 mt-2">
                    Sinkronisasi kode ke repositori <code className="bg-slate-200 px-1 rounded font-mono text-[11px]">tebak-gambar-smp</code>.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="text-xs font-bold text-slate-500 mb-1">LANGKAH 3</div>
                  <div className="flex items-center gap-2 font-bold text-slate-900">
                    <Globe className="w-4 h-4 text-emerald-600" />
                    Vercel
                  </div>
                  <p className="text-xs text-slate-600 mt-2">
                    Otomatis deploy continuous integration dengan domain sekolah kencang & HTTPS.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="text-xs font-bold text-slate-500 mb-1">LANGKAH 4</div>
                  <div className="flex items-center gap-2 font-bold text-slate-900">
                    <Flame className="w-4 h-4 text-amber-600" />
                    Firebase
                  </div>
                  <p className="text-xs text-slate-600 mt-2">
                    Penyimpanan Firestore real-time & Storage gambar alat dengan security rules.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <span>
                  <strong>Keamanan Jawaban & Captcha:</strong> Kunci jawaban tidak diekspos sembarangan ke client. Penilaian dilakukan terverifikasi dan captcha divalidasi dinamis pada setiap sesi login.
                </span>
              </div>
            </div>
          )}

          {activeTab === 'github' && (
            <div className="space-y-4">
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <Github className="w-5 h-5 text-slate-900" />
                Menghubungkan ke Repositori GitHub
              </h3>
              <p className="text-xs text-slate-600">
                Gunakan menu ekspor di AI Studio (ikon Settings di pojok atas) atau jalankan instruksi git di bawah:
              </p>

              <div className="bg-slate-900 text-slate-100 p-4 rounded-2xl font-mono text-xs space-y-2 relative">
                <button
                  onClick={() =>
                    handleCopy(
                      'git init\ngit add .\ngit commit -m "feat: Tebak Gambar Alat SMP fullstack"\ngit branch -M main\ngit remote add origin https://github.com/USERNAME/tebak-gambar-smp.git\ngit push -u origin main',
                      'git-cmd'
                    )
                  }
                  className="absolute top-3 right-3 px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded text-slate-300 flex items-center gap-1 text-[11px]"
                >
                  {copiedKey === 'git-cmd' ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  Salin
                </button>
                <p className="text-slate-400"># Inisialisasi dan push ke GitHub</p>
                <p className="text-cyan-300">git init</p>
                <p className="text-cyan-300">git add .</p>
                <p className="text-cyan-300">git commit -m "feat: Tebak Gambar Alat SMP fullstack"</p>
                <p className="text-cyan-300">git branch -M main</p>
                <p className="text-cyan-300">git remote add origin https://github.com/USERNAME/tebak-gambar-smp.git</p>
                <p className="text-cyan-300">git push -u origin main</p>
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs text-slate-700">
                <strong>Struktur Branch Rekomendasi PRD:</strong>
                <ul className="list-disc pl-5 mt-1 space-y-0.5 font-mono text-slate-600">
                  <li>main (production ready)</li>
                  <li>development (staging)</li>
                  <li>feature/student-dashboard</li>
                  <li>feature/question-bank</li>
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'vercel' && (
            <div className="space-y-4">
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <ExternalLink className="w-5 h-5 text-blue-600" />
                Deployment ke Vercel (Production)
              </h3>
              <ol className="list-decimal pl-5 space-y-2 text-xs text-slate-700">
                <li>
                  Buka <a href="https://vercel.com/new" target="_blank" rel="noreferrer" className="text-blue-600 font-semibold underline">vercel.com/new</a> dan pilih repositori <strong>tebak-gambar-smp</strong> dari akun GitHub Anda.
                </li>
                <li>
                  Framework Preset: <strong>Vite</strong> atau <strong>Other</strong>.
                </li>
                <li>
                  Tambahkan <strong>Environment Variables</strong> di dashboard Vercel:
                </li>
              </ol>

              <div className="bg-slate-900 text-slate-100 p-4 rounded-2xl font-mono text-xs space-y-2 relative">
                <button
                  onClick={() =>
                    handleCopy(
                      'GEMINI_API_KEY=your_gemini_api_key_here\nAPP_URL=https://namasekolah.vercel.app',
                      'env-vars'
                    )
                  }
                  className="absolute top-3 right-3 px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded text-slate-300 flex items-center gap-1 text-[11px]"
                >
                  {copiedKey === 'env-vars' ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  Salin Env
                </button>
                <p className="text-emerald-400">GEMINI_API_KEY=your_gemini_api_key_here</p>
                <p className="text-cyan-300">APP_URL=https://namasekolah.vercel.app</p>
              </div>

              <p className="text-xs text-slate-600">
                Setelah deploy selesai, siswa dapat langsung mengakses <code className="bg-slate-100 px-1 py-0.5 rounded font-mono font-semibold">https://namasekolah.vercel.app/ujian</code> melalui laptop, HP, atau tablet sekolah.
              </p>
            </div>
          )}

          {activeTab === 'firebase' && (
            <div className="space-y-4">
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <Flame className="w-5 h-5 text-amber-500" />
                Konfigurasi Firebase Firestore & Storage Real-Time
              </h3>
              <p className="text-xs text-slate-600">
                Aplikasi ini mendukung penyimpanan real-time dengan skema koleksi Firestore terstruktur:
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono text-xs">
                {['schools', 'teachers', 'classes', 'students', 'subjects', 'questions', 'exams', 'exam_sessions', 'exam_results', 'settings'].map((col) => (
                  <div key={col} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-1.5 text-slate-800">
                    <Database className="w-3.5 h-3.5 text-amber-600" />
                    <span>/{col}</span>
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-2xl bg-slate-900 text-slate-200 text-xs font-mono">
                <p className="text-amber-400 font-bold mb-1">// Firebase Security Rules Ringkasan:</p>
                <p className="text-slate-400">rules_version = '2';</p>
                <p className="text-slate-400">service cloud.firestore {'{'}</p>
                <p className="text-slate-300 pl-4">match /databases/{'{database}'}/documents {'{'}</p>
                <p className="text-cyan-300 pl-8">match /questions/{'{qId}'} {'{'} allow read: if true; allow write: if request.auth != null; {'}'}</p>
                <p className="text-cyan-300 pl-8">match /exam_results/{'{rId}'} {'{'} allow create: if true; allow read: if request.auth != null; {'}'}</p>
                <p className="text-slate-300 pl-4">{'}'}</p>
                <p className="text-slate-400">{'}'}</p>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <div className="text-xs text-slate-500">
            SMP Evaluasi v1.0 • Standar PRD 23 Agustus 2026
          </div>
          <button
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-md transition"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
