import React, { useState } from 'react';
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
  Award
} from 'lucide-react';
import { store } from '../../lib/store';
import { ExamResult } from '../../types';
import { exportResultsToCSV, exportResultsToJSON } from '../../lib/exportUtils';
import { Pseudo3DViewer } from '../Pseudo3DViewer';

export const TeacherResults: React.FC = () => {
  const [results, setResults] = useState<ExamResult[]>(store.getResults());
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('all');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [selectedResult, setSelectedResult] = useState<ExamResult | null>(null);

  const classes = store.getClasses();
  const subjects = store.getSubjects();

  const handleDelete = (id: string) => {
    if (window.confirm('Hapus rekam hasil ujian ini?')) {
      store.deleteResult(id);
      setResults(store.getResults());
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
      {/* Header with Export buttons (PRD 5.8 & FR-17) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">
            Hasil Ujian & Nilai Siswa
          </h2>
          <p className="text-xs text-slate-500">
            Daftar perolehan nilai, jumlah benar/salah, dan status ketuntasan siswa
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
            className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-700"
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
            className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-700"
          >
            <option value="all">Semua Mata Pelajaran</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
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
                      {r.subjectName}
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
                          className="p-1.5 rounded-lg text-slate-600 hover:bg-blue-50 hover:text-blue-600 transition"
                          title="Lihat Detail Jawaban"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(r.id)}
                          className="p-1.5 rounded-lg text-slate-600 hover:bg-rose-50 hover:text-rose-600 transition"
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
                  <td colSpan={10} className="px-4 py-8 text-center text-slate-400">
                    Belum ada hasil ujian yang sesuai dengan kriteria.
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
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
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
                className="px-5 py-2 bg-slate-800 text-white rounded-xl text-xs font-bold"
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
