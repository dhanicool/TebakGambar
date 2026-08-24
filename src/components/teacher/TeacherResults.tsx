import React, { useState, useEffect } from 'react';
import {
  FileSpreadsheet,
  Download,
  Search,
  Filter,
  Eye,
  Trash2,
  CheckCircle2,
  XCircle,
  Clock,
  X,
  Sparkles,
  Layers,
  Award,
  BookOpen,
  ShieldCheck
} from 'lucide-react';
import { store } from '../../lib/store';
import { ExamResult, Teacher } from '../../types';
import { exportResultsToCSV, exportResultsToJSON } from '../../lib/exportUtils';
import { Pseudo3DViewer } from '../Pseudo3DViewer';

interface TeacherResultsProps {
  teacher?: Teacher;
}

export const TeacherResults: React.FC<TeacherResultsProps> = ({ teacher }) => {
  const allSubjects = store.getSubjects();
  const classes = store.getClasses();

  const teacherSubjectIds = store.getTeacherSubjectIds(teacher);
  const teacherSubjects = teacherSubjectIds.length > 0
    ? allSubjects.filter((s) => teacherSubjectIds.includes(s.id))
    : allSubjects;

  const subjectNamesList = teacherSubjects.map((s) => s.name).join(', ');

  const getFilteredResults = () => {
    const all = store.getResults();
    if (teacherSubjectIds.length > 0) {
      return all.filter((r) => teacherSubjectIds.includes(r.subjectId));
    }
    return all;
  };

  const [results, setResults] = useState<ExamResult[]>(getFilteredResults);
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('all');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [selectedResult, setSelectedResult] = useState<ExamResult | null>(null);

  useEffect(() => {
    setResults(getFilteredResults());
  }, [teacher]);

  const handleDelete = (id: string) => {
    const target = results.find((r) => r.id === id);
    if (target && teacherSubjectIds.length > 0 && !teacherSubjectIds.includes(target.subjectId)) {
      alert('Akses Ditolak: Anda tidak memiliki wewenang untuk menghapus rekam nilai mata pelajaran lain.');
      return;
    }

    if (window.confirm('Hapus rekam hasil ujian ini?')) {
      store.deleteResult(id);
      setResults(getFilteredResults());
    }
  };

  const filtered = results.filter((r) => {
    if (classFilter !== 'all' && r.classId !== classFilter) return false;
    if (subjectFilter !== 'all' && r.subjectId !== subjectFilter) return false;
    if (search && !r.studentName.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Subject Scope Notice & Role Badge */}
      {teacher && (
        <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-blue-50 via-indigo-50 to-sky-50 border border-blue-200/80 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3.5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20 shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-blue-950">Mata Pelajaran yang Diampu:</span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-blue-600 text-white shadow-xs">
                  {subjectNamesList || 'Semua Mapel'}
                </span>
              </div>
              <p className="text-[11px] text-slate-600 mt-0.5">
                🔒 Rekap nilai dan evaluasi di bawah hanya menampilkan hasil pengerjaan siswa pada mapel <strong>{subjectNamesList}</strong>.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto shrink-0 text-xs font-semibold text-blue-800 bg-white/80 px-3 py-1.5 rounded-xl border border-blue-200">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>{results.length} Rekam Nilai Siswa</span>
          </div>
        </div>
      )}

      {/* Header with Export buttons (PRD 5.8 & FR-17) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">
            Hasil Ujian & Nilai Siswa
          </h2>
          <p className="text-xs text-slate-500">
            Daftar perolehan nilai, jumlah benar/salah, dan status ketuntasan siswa untuk mata pelajaran {subjectNamesList}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => exportResultsToCSV(filtered)}
            className="px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-500/20 transition flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
          <button
            onClick={() => exportResultsToJSON(filtered)}
            className="px-4 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs shadow-md transition flex items-center gap-1.5 cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-cyan-400" />
            Export JSON
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama siswa..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-700 font-medium"
          >
            <option value="all">Semua Kelas</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                Kelas {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-700 font-medium"
          >
            {teacherSubjects.length > 1 ? (
              <>
                <option value="all">Semua Mapel Anda ({teacherSubjects.length})</option>
                {teacherSubjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </>
            ) : (
              teacherSubjects.map((s) => (
                <option key={s.id} value="all">
                  Mapel: {s.name}
                </option>
              ))
            )}
          </select>
        </div>
      </div>

      {/* Results Table (PRD 5.8) */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 text-slate-500 uppercase font-bold text-[11px] border-b border-slate-200">
              <tr>
                <th className="px-4 py-3.5 w-12 text-center">No</th>
                <th className="px-4 py-3.5">Nama Siswa</th>
                <th className="px-4 py-3.5">Kelas</th>
                <th className="px-4 py-3.5">Mata Pelajaran</th>
                <th className="px-4 py-3.5 text-center">Benar</th>
                <th className="px-4 py-3.5 text-center">Salah</th>
                <th className="px-4 py-3.5 text-center">Nilai</th>
                <th className="px-4 py-3.5 text-center">Status</th>
                <th className="px-4 py-3.5 text-center">Waktu Selesai</th>
                <th className="px-4 py-3.5 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filtered.length > 0 ? (
                filtered.map((r, idx) => (
                  <tr key={r.id} className="hover:bg-slate-50/80 transition">
                    <td className="px-4 py-3.5 text-center text-slate-400 font-bold">
                      {idx + 1}
                    </td>
                    <td className="px-4 py-3.5 font-bold text-slate-900">
                      {r.studentName}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-800">
                      {r.className}
                    </td>
                    <td className="px-4 py-3.5 text-blue-700 font-semibold">
                      <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-800 border border-blue-200">
                        {r.subjectName}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-center font-bold text-emerald-700">
                      {r.correctCount}
                    </td>
                    <td className="px-4 py-3.5 text-center font-bold text-rose-600">
                      {r.wrongCount}
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <span
                        className={`text-sm font-black ${
                          r.score >= r.passingGrade
                            ? 'text-emerald-700'
                            : 'text-rose-700'
                        }`}
                      >
                        {r.score}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          r.status === 'Tuntas'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-center text-slate-500 font-mono text-[11px]">
                      {new Date(r.submittedAt).toLocaleDateString('id-ID', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => setSelectedResult(r)}
                          className="p-1.5 rounded-lg text-slate-600 hover:bg-blue-50 hover:text-blue-600 transition cursor-pointer"
                          title="Lihat Detail Jawaban"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(r.id)}
                          className="p-1.5 rounded-lg text-slate-600 hover:bg-rose-50 hover:text-rose-600 transition cursor-pointer"
                          title="Hapus Rekam Hasil"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={10} className="px-4 py-12 text-center text-slate-400">
                    Belum ada hasil ujian siswa untuk mata pelajaran {subjectNamesList}.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Answer Modal */}
      {selectedResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in overflow-y-auto">
          <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 p-6 space-y-5 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <h3 className="font-bold text-base text-slate-900">
                  Detail Ujian: {selectedResult.studentName}
                </h3>
                <p className="text-xs text-slate-500">
                  {selectedResult.className} • {selectedResult.subjectName} • Nilai:{' '}
                  <strong className="text-blue-700">{selectedResult.score}</strong>
                </p>
              </div>
              <button
                onClick={() => setSelectedResult(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
              {selectedResult.details && selectedResult.details.length > 0 ? (
                selectedResult.details.map((d, index) => (
                  <div
                    key={d.questionId || index}
                    className={`p-3.5 rounded-2xl border flex items-start gap-3.5 text-xs ${
                      d.isCorrect
                        ? 'bg-emerald-50/60 border-emerald-200'
                        : 'bg-rose-50/60 border-rose-200'
                    }`}
                  >
                    <div className="w-16 h-14 bg-slate-900 rounded-xl overflow-hidden shrink-0 flex items-center justify-center p-1">
                      {d.imageUrl ? (
                        <img
                          src={d.imageUrl}
                          alt={d.toolName}
                          referrerPolicy="no-referrer"
                          className="max-h-full max-w-full object-contain"
                        />
                      ) : (
                        <span className="text-[9px] text-slate-400">Gambar</span>
                      )}
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex justify-between items-center">
                        <strong className="text-slate-900 font-bold">
                          #{index + 1} {d.toolName}
                        </strong>
                        <span
                          className={`font-bold px-2 py-0.5 rounded-md text-[10px] ${
                            d.isCorrect
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {d.isCorrect ? 'Benar' : 'Salah'}
                        </span>
                      </div>
                      <p className="text-slate-600">
                        Jawaban Siswa: <strong>{d.selectedText}</strong>
                      </p>
                      {!d.isCorrect && (
                        <p className="text-slate-700">
                          Kunci Jawaban: <strong className="text-emerald-700">{d.correctText}</strong>
                        </p>
                      )}
                      {d.functionDesc && (
                        <p className="text-[11px] text-slate-500 pt-0.5">
                          <em>Fungsi: {d.functionDesc}</em>
                        </p>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-500 text-center py-4">
                  Detail lembar jawaban tersimpan di rekam agregat session.
                </p>
              )}
            </div>

            <div className="text-right pt-2">
              <button
                onClick={() => setSelectedResult(null)}
                className="px-5 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold transition cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
