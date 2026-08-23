import React, { useState } from 'react';
import {
  Settings,
  Plus,
  Edit2,
  Trash2,
  CheckCircle,
  ToggleLeft,
  ToggleRight,
  Sparkles,
  Sliders,
  X
} from 'lucide-react';
import { store } from '../../lib/store';
import { ExamConfig } from '../../types';

export const TeacherExamConfig: React.FC = () => {
  const [exams, setExams] = useState<ExamConfig[]>(store.getExams());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [classId, setClassId] = useState('');
  const [questionCount, setQuestionCount] = useState(10);
  const [randomQuestion, setRandomQuestion] = useState(true);
  const [randomOption, setRandomOption] = useState(true);
  const [showScore, setShowScore] = useState(true);
  const [passingGrade, setPassingGrade] = useState(75);
  const [status, setStatus] = useState<'active' | 'inactive'>('active');

  const subjects = store.getSubjects();
  const classes = store.getClasses();

  const handleOpenAdd = () => {
    setEditingId(null);
    setTitle('Ujian Tebak Gambar Baru');
    setSubjectId(subjects[0]?.id || '');
    setClassId(classes[0]?.id || '');
    setQuestionCount(10);
    setRandomQuestion(true);
    setRandomOption(true);
    setShowScore(true);
    setPassingGrade(75);
    setStatus('active');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (e: ExamConfig) => {
    setEditingId(e.id);
    setTitle(e.title);
    setSubjectId(e.subjectId);
    setClassId(e.classId);
    setQuestionCount(e.questionCount);
    setRandomQuestion(e.randomQuestion);
    setRandomOption(e.randomOption);
    setShowScore(e.showScore);
    setPassingGrade(e.passingGrade);
    setStatus(e.status);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Hapus konfigurasi ujian ini?')) {
      store.deleteExam(id);
      setExams(store.getExams());
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      store.updateExam(editingId, {
        title,
        subjectId,
        classId,
        questionCount,
        randomQuestion,
        randomOption,
        showScore,
        passingGrade,
        status
      });
    } else {
      store.addExam({
        title,
        subjectId,
        classId,
        createdBy: 'teacher',
        questionCount,
        randomQuestion,
        randomOption,
        showScore,
        passingGrade,
        status
      });
    }
    setExams(store.getExams());
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">
            Pengaturan Ujian & Kuis
          </h2>
          <p className="text-xs text-slate-500">
            Konfigurasi randomisasi soal, KKM kelulusan, dan pengaturan tampilan nilai siswa
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-5 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 transition flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          + Buat Pengaturan Ujian
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {exams.map((ex) => {
          const sub = subjects.find((s) => s.id === ex.subjectId);
          const cls = classes.find((c) => c.id === ex.classId);

          return (
            <div
              key={ex.id}
              className="p-6 bg-white rounded-3xl border border-slate-200 shadow-sm space-y-4 hover:shadow-md transition"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span
                    className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      ex.status === 'active'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {ex.status === 'active' ? '● Aktif' : '○ Nonaktif'}
                  </span>
                  <h3 className="font-extrabold text-slate-900 text-base mt-1">
                    {ex.title}
                  </h3>
                  <p className="text-xs text-slate-500 font-semibold">
                    {sub?.name || 'Semua Mapel'} • Kelas {cls?.name || 'Semua'}
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenEdit(ex)}
                    className="p-2 rounded-xl text-slate-600 hover:bg-amber-50 hover:text-amber-600 transition"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(ex.id)}
                    className="p-2 rounded-xl text-slate-600 hover:bg-rose-50 hover:text-rose-600 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Parameter Badges Grid (PRD 5.7) */}
              <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-3 rounded-2xl border border-slate-200 text-slate-700">
                <div className="flex justify-between">
                  <span className="text-slate-500">Jumlah Soal:</span>
                  <strong>{ex.questionCount} Soal</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">KKM Ketuntasan:</span>
                  <strong className="text-blue-700">{ex.passingGrade}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Acak Soal:</span>
                  <span className={ex.randomQuestion ? 'text-emerald-700 font-bold' : 'text-slate-500'}>
                    {ex.randomQuestion ? 'ON' : 'OFF'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Acak Pilihan:</span>
                  <span className={ex.randomOption ? 'text-emerald-700 font-bold' : 'text-slate-500'}>
                    {ex.randomOption ? 'ON' : 'OFF'}
                  </span>
                </div>
                <div className="col-span-2 flex justify-between pt-1 border-t border-slate-200">
                  <span className="text-slate-500">Tampilkan Nilai ke Siswa:</span>
                  <span className={ex.showScore ? 'text-emerald-700 font-bold' : 'text-amber-700 font-bold'}>
                    {ex.showScore ? 'Tampilkan (ON)' : 'Sembunyikan (OFF)'}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Add / Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="font-bold text-base text-slate-900">
                {editingId ? 'Edit Pengaturan Ujian' : 'Tambah Pengaturan Ujian'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Judul Ujian *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Mata Pelajaran
                  </label>
                  <select
                    value={subjectId}
                    onChange={(e) => setSubjectId(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl text-slate-800"
                  >
                    {subjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Target Kelas
                  </label>
                  <select
                    value={classId}
                    onChange={(e) => setClassId(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl text-slate-800"
                  >
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        Kelas {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Jumlah Soal per Ujian
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={20}
                    value={questionCount}
                    onChange={(e) => setQuestionCount(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    KKM / Nilai Ketuntasan
                  </label>
                  <input
                    type="number"
                    min={50}
                    max={100}
                    value={passingGrade}
                    onChange={(e) => setPassingGrade(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl"
                  />
                </div>
              </div>

              {/* Toggles */}
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2.5 text-xs">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="font-semibold text-slate-800">Acak Urutan Soal (Random Soal)</span>
                  <input
                    type="checkbox"
                    checked={randomQuestion}
                    onChange={(e) => setRandomQuestion(e.target.checked)}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                </label>

                <label className="flex items-center justify-between cursor-pointer">
                  <span className="font-semibold text-slate-800">Acak Urutan Pilihan (A, B, C, D)</span>
                  <input
                    type="checkbox"
                    checked={randomOption}
                    onChange={(e) => setRandomOption(e.target.checked)}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                </label>

                <label className="flex items-center justify-between cursor-pointer">
                  <div>
                    <span className="font-semibold text-slate-800 block">Tampilkan Nilai ke Siswa</span>
                    <span className="text-[11px] text-slate-500">
                      Jika OFF, siswa hanya melihat ucapan terima kasih selesai ujian
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={showScore}
                    onChange={(e) => setShowScore(e.target.checked)}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                </label>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-2.5 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-500/25"
                >
                  Simpan Konfigurasi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
