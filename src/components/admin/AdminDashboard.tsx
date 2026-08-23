import React from 'react';
import {
  School,
  Users,
  GraduationCap,
  BookOpen,
  FileText,
  ShieldCheck,
  Building,
  KeyRound,
  Database,
  ArrowRight
} from 'lucide-react';
import { store } from '../../lib/store';

interface AdminDashboardProps {
  onNavigate: (tab: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigate }) => {
  const school = store.getSchool();
  const teachers = store.getTeachers();
  const classes = store.getClasses();
  const students = store.getAllStudents();
  const subjects = store.getSubjects();
  const questions = store.getAllQuestions();

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* School Card Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-700/60 relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-12 -mt-12 w-48 h-48 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center p-2 shrink-0">
              <School className="w-9 h-9 text-cyan-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-cyan-400/20 text-cyan-300 border border-cyan-400/30">
                  NPSN: {school.npsn}
                </span>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
                  Tahun Ajaran {school.academicYear}
                </span>
              </div>
              <h2 className="text-2xl font-black mt-1">
                {school.name}
              </h2>
              <p className="text-xs text-slate-300">
                {school.address} • Kepala Sekolah: {school.principalName}
              </p>
            </div>
          </div>

          <button
            onClick={() => onNavigate('school')}
            className="px-4 py-2.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
          >
            <Building className="w-4 h-4" />
            Edit Identitas Sekolah
          </button>
        </div>
      </div>

      {/* Admin Quick Metrics Grid (PRD 6.3) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        <div
          onClick={() => onNavigate('teachers')}
          className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm hover:border-blue-400 transition cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold mb-1">
            <span>GURU TERDAFTAR</span>
            <Users className="w-4 h-4 text-blue-600 group-hover:scale-110 transition" />
          </div>
          <div className="text-2xl font-black text-slate-900">{teachers.length}</div>
          <div className="text-[11px] text-blue-600 font-semibold mt-0.5 flex items-center gap-1">
            Kelola Akun Guru <ArrowRight className="w-3 h-3" />
          </div>
        </div>

        <div
          onClick={() => onNavigate('classes')}
          className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm hover:border-purple-400 transition cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold mb-1">
            <span>ROMBEL / KELAS</span>
            <GraduationCap className="w-4 h-4 text-purple-600 group-hover:scale-110 transition" />
          </div>
          <div className="text-2xl font-black text-slate-900">{classes.length}</div>
          <div className="text-[11px] text-purple-600 font-semibold mt-0.5 flex items-center gap-1">
            Daftar Kelas <ArrowRight className="w-3 h-3" />
          </div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold mb-1">
            <span>TOTAL SISWA</span>
            <Users className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">{students.length}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Aktif di Sistem</div>
        </div>

        <div
          onClick={() => onNavigate('subjects')}
          className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm hover:border-amber-400 transition cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold mb-1">
            <span>MATA PELAJARAN</span>
            <BookOpen className="w-4 h-4 text-amber-600 group-hover:scale-110 transition" />
          </div>
          <div className="text-2xl font-black text-slate-900">{subjects.length}</div>
          <div className="text-[11px] text-amber-600 font-semibold mt-0.5 flex items-center gap-1">
            Kelola Mapel <ArrowRight className="w-3 h-3" />
          </div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold mb-1">
            <span>TOTAL BANK SOAL</span>
            <FileText className="w-4 h-4 text-cyan-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">{questions.length}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Semua Mapel</div>
        </div>
      </div>

      {/* Security Status Info Card (PRD 6.2) */}
      <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-emerald-100 text-emerald-700 rounded-2xl">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-slate-900">
              Sistem Keamanan Administrator & Database
            </h4>
            <p className="text-xs text-slate-500">
              Status autentikasi aktif, captcha login siap, dan sinkronisasi real-time Firebase & local storage siap digunakan.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            Sistem Aktif & Terlindungi
          </span>
        </div>
      </div>
    </div>
  );
};
