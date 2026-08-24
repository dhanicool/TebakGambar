import React from 'react';
import {
  FileText,
  Users,
  Award,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  BarChart3,
  PieChart as PieIcon,
  Sparkles,
  PlusCircle,
  Play
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { store } from '../../lib/store';
import { Teacher } from '../../types';

interface TeacherDashboardProps {
  teacher: Teacher;
  onNavigate: (tab: string) => void;
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({ teacher, onNavigate }) => {
  const allSubjects = store.getSubjects();
  const teacherSubjectIds = store.getTeacherSubjectIds(teacher);
  const teacherSubjects = teacherSubjectIds.length > 0
    ? allSubjects.filter((s) => teacherSubjectIds.includes(s.id))
    : allSubjects;

  const subjectNamesList = teacherSubjects.map((s) => s.name).join(', ');

  const teacherQuestions = store.getQuestionsForTeacher(teacher);
  const allStudents = store.getAllStudents();
  const allExams = store.getExams();
  const teacherExams = teacherSubjectIds.length > 0
    ? allExams.filter((e) => teacherSubjectIds.includes(e.subjectId))
    : allExams;

  const allResults = store.getResults();
  const teacherResults = teacherSubjectIds.length > 0
    ? allResults.filter((r) => teacherSubjectIds.includes(r.subjectId))
    : allResults;

  // Metrics calculation tailored to teacher's subject
  const totalQuestions = teacherQuestions.length;
  const totalStudents = allStudents.length;
  const totalExams = teacherExams.length;
  const totalSubmissions = teacherResults.length;

  const scores = teacherResults.map((r) => r.score);
  const avgScore = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
  const maxScore = scores.length ? Math.max(...scores) : 0;
  const minScore = scores.length ? Math.min(...scores) : 0;

  const passedCount = teacherResults.filter((r) => r.status === 'Tuntas').length;
  const failedCount = teacherResults.filter((r) => r.status === 'Belum Tuntas').length;
  const passRate = totalSubmissions ? Math.round((passedCount / totalSubmissions) * 100) : 0;

  // Chart Data 1: Score distribution buckets
  const scoreBuckets = [
    { range: '0-50', count: scores.filter((s) => s <= 50).length },
    { range: '51-74', count: scores.filter((s) => s > 50 && s < 75).length },
    { range: '75-89', count: scores.filter((s) => s >= 75 && s < 90).length },
    { range: '90-100', count: scores.filter((s) => s >= 90).length }
  ];

  // Chart Data 2: Pie data for Tuntas vs Belum
  const pieData = [
    { name: 'Tuntas (≥75)', value: passedCount, color: '#10b981' },
    { name: 'Belum Tuntas (<75)', value: failedCount, color: '#f43f5e' }
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-800 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-12 -mt-12 w-48 h-48 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-white/20 text-white border border-white/20">
                Dashboard Guru
              </span>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-400 text-slate-950">
                📚 Pengampu: {subjectNamesList || 'Semua Mapel'}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">
              Selamat Datang, {teacher.name}
            </h2>
            <p className="text-xs sm:text-sm text-blue-100 max-w-xl">
              Kelola bank soal 2D/3D untuk mata pelajaran <strong>{subjectNamesList}</strong>, pantau hasil ujian siswa, dan gunakan bantuan AI untuk menyusun soal serta evaluasi pembelajaran.
            </p>
          </div>

          <div className="flex gap-2.5">
            <button
              onClick={() => onNavigate('bank-soal')}
              className="px-4 py-2.5 rounded-xl bg-white text-blue-700 hover:bg-blue-50 font-bold text-xs shadow-md transition flex items-center gap-1.5 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              + Buat Soal
            </button>
            <button
              onClick={() => onNavigate('ai-assistant')}
              className="px-4 py-2.5 rounded-xl bg-cyan-400 text-slate-950 hover:bg-cyan-300 font-bold text-xs shadow-md transition flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-slate-950" />
              AI Assistant
            </button>
          </div>
        </div>
      </div>

      {/* 8 Stats Metrics Grid (PRD 5.3) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold mb-1">
            <span>SOAL MAPEL ANDA</span>
            <FileText className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">{totalQuestions}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">{subjectNamesList}</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold mb-1">
            <span>TOTAL SISWA</span>
            <Users className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">{totalStudents}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Seluruh Kelas</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold mb-1">
            <span>SISWA SUDAH UJIAN</span>
            <Award className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">{totalSubmissions}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Sesi Tersimpan</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold mb-1">
            <span>RATA-RATA NILAI</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-700">{avgScore}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Dari 100 Poin</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold mb-1">
            <span>NILAI TERTINGGI</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">{maxScore}</div>
          <div className="text-[11px] text-emerald-600 font-medium mt-0.5">Skor Terbaik</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold mb-1">
            <span>NILAI TERENDAH</span>
            <AlertCircle className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-2xl font-black text-slate-900">{minScore}</div>
          <div className="text-[11px] text-rose-500 font-medium mt-0.5">Butuh Remedial</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold mb-1">
            <span>PERSENTASE TUNTAS</span>
            <Award className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-blue-700">{passRate}%</div>
          <div className="text-[11px] text-slate-400 mt-0.5">{passedCount} Tuntas</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold mb-1">
            <span>UJIAN AKTIF</span>
            <Play className="w-4 h-4 text-cyan-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">{totalExams}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Konfigurasi</div>
        </div>
      </div>

      {/* Analytics Charts Section (PRD 5.3 & 10.4) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bar Chart: Score Distribution */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-blue-600" />
                Distribusi Nilai Siswa
              </h3>
              <p className="text-xs text-slate-500">
                Pengelompokan rentang nilai hasil ujian yang telah diselesaikan
              </p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={scoreBuckets} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="range" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderRadius: '12px',
                    color: '#fff',
                    border: 'none',
                    fontSize: '12px'
                  }}
                />
                <Bar dataKey="count" fill="#3b82f6" radius={[8, 8, 0, 0]} name="Jumlah Siswa" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart: Tuntas vs Belum Tuntas */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div>
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <PieIcon className="w-5 h-5 text-emerald-600" />
              Ketuntasan Belajar
            </h3>
            <p className="text-xs text-slate-500">
              Batas KKM minimal 75
            </p>
          </div>

          <div className="h-64 w-full flex items-center justify-center">
            {totalSubmissions > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderRadius: '12px',
                      color: '#fff',
                      border: 'none',
                      fontSize: '12px'
                    }}
                  />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-xs text-slate-400 text-center">
                Belum ada data ujian yang diserahkan.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
