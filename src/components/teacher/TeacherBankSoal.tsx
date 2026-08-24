import React, { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  Filter,
  Eye,
  Edit2,
  Trash2,
  Sparkles,
  Upload,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  X,
  Box,
  Layers,
  HelpCircle,
  Loader2,
  BookOpen,
  Lock,
  ShieldCheck
} from 'lucide-react';
import { store } from '../../lib/store';
import { Question, Subject, ClassRoom, Teacher } from '../../types';
import { Pseudo3DViewer } from '../Pseudo3DViewer';

interface TeacherBankSoalProps {
  teacher?: Teacher;
}

export const TeacherBankSoal: React.FC<TeacherBankSoalProps> = ({ teacher }) => {
  const allSubjects = store.getSubjects();
  const classes = store.getClasses();

  // Get teacher's assigned subject IDs
  const teacherSubjectIds = store.getTeacherSubjectIds(teacher);
  const teacherSubjects = teacherSubjectIds.length > 0
    ? allSubjects.filter((s) => teacherSubjectIds.includes(s.id))
    : allSubjects;

  const [questions, setQuestions] = useState<Question[]>(() => store.getQuestionsForTeacher(teacher));
  const [search, setSearch] = useState('');
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState<string>('all');
  const [selectedClassFilter, setSelectedClassFilter] = useState<string>('all');
  const [selectedModeFilter, setSelectedModeFilter] = useState<string>('all');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [previewQuestion, setPreviewQuestion] = useState<Question | null>(null);

  // Form State
  const [subjectId, setSubjectId] = useState<string>(teacherSubjects[0]?.id || '');
  const [classId, setClassId] = useState<string>('');
  const [toolName, setToolName] = useState<string>('');
  const [toolFunction, setToolFunction] = useState<string>('');
  const [imageUrl, setImageUrl] = useState<string>('');
  const [imageType, setImageType] = useState<'2D' | '3D'>('3D');
  const [questionType, setQuestionType] = useState<'guess_name' | 'guess_function'>('guess_name');
  const [optionA, setOptionA] = useState<string>('');
  const [optionB, setOptionB] = useState<string>('');
  const [optionC, setOptionC] = useState<string>('');
  const [optionD, setOptionD] = useState<string>('');
  const [correctAnswer, setCorrectAnswer] = useState<'A' | 'B' | 'C' | 'D'>('A');
  const [status, setStatus] = useState<'active' | 'inactive'>('active');

  // AI State
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiMessage, setAiMessage] = useState<string | null>(null);

  // Refresh questions whenever store changes or teacher changes
  useEffect(() => {
    setQuestions(store.getQuestionsForTeacher(teacher));
  }, [teacher]);

  const handleOpenAddModal = () => {
    setEditingId(null);
    setSubjectId(teacherSubjects[0]?.id || allSubjects[0]?.id || '');
    setClassId(classes[0]?.id || '');
    setToolName('');
    setToolFunction('');
    setImageUrl('https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&auto=format&fit=crop&q=80');
    setImageType('3D');
    setQuestionType('guess_name');
    setOptionA('');
    setOptionB('');
    setOptionC('');
    setOptionD('');
    setCorrectAnswer('A');
    setStatus('active');
    setAiMessage(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (q: Question) => {
    // Access control check: ensure question belongs to teacher's subject
    if (teacherSubjectIds.length > 0 && !teacherSubjectIds.includes(q.subjectId)) {
      alert('Akses Ditolak: Anda hanya dapat mengedit soal untuk mata pelajaran yang Anda ampu.');
      return;
    }

    setEditingId(q.id);
    setSubjectId(q.subjectId);
    setClassId(q.classId);
    setToolName(q.toolName);
    setToolFunction(q.function);
    setImageUrl(q.imageUrl);
    setImageType(q.imageType);
    setQuestionType(q.questionType);
    setOptionA(q.optionA);
    setOptionB(q.optionB);
    setOptionC(q.optionC);
    setOptionD(q.optionD);
    setCorrectAnswer(q.correctAnswer);
    setStatus(q.status);
    setAiMessage(null);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    const targetQ = questions.find((q) => q.id === id);
    if (targetQ && teacherSubjectIds.length > 0 && !teacherSubjectIds.includes(targetQ.subjectId)) {
      alert('Akses Ditolak: Anda tidak memiliki wewenang untuk menghapus soal mata pelajaran lain.');
      return;
    }

    if (window.confirm('Apakah Anda yakin ingin menghapus soal ini dari Bank Soal?')) {
      store.deleteQuestion(id);
      setQuestions(store.getQuestionsForTeacher(teacher));
    }
  };

  const handleToggleStatus = (q: Question) => {
    if (teacherSubjectIds.length > 0 && !teacherSubjectIds.includes(q.subjectId)) {
      alert('Akses Ditolak: Anda tidak memiliki wewenang untuk mengubah status soal mata pelajaran lain.');
      return;
    }
    const nextStatus = q.status === 'active' ? 'inactive' : 'active';
    store.updateQuestion(q.id, { status: nextStatus });
    setQuestions(store.getQuestionsForTeacher(teacher));
  };

  // Image Upload handler
  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert('Ukuran gambar maksimal 5 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (reader.result) {
        setImageUrl(reader.result.toString());
      }
    };
    reader.readAsDataURL(file);
  };

  // AI Gemini Recognition Assistant (PRD 7.1)
  const handleAiIdentify = async () => {
    if (!imageUrl) {
      alert('Silakan unggah atau masukkan URL gambar terlebih dahulu.');
      return;
    }

    setIsAiLoading(true);
    setAiMessage(null);

    const activeSubName = teacherSubjects.find((s) => s.id === subjectId)?.name || 'Informatika';

    try {
      const response = await fetch('/api/ai/recognize-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageUrl,
          subjectName: activeSubName
        })
      });

      if (!response.ok) {
        throw new Error('Gagal menghubungi Gemini AI.');
      }

      const data = await response.json();
      if (data.toolName) {
        setToolName(data.toolName);
      }
      if (data.function) {
        setToolFunction(data.function);
      }
      if (data.options && data.options.length >= 4) {
        setOptionA(data.options[0]);
        setOptionB(data.options[1]);
        setOptionC(data.options[2]);
        setOptionD(data.options[3]);
        setCorrectAnswer(data.correctAnswer || 'A');
      }
      setAiMessage(`✨ Gemini AI berhasil mengenali objek: "${data.toolName}". Silakan periksa atau edit sebelum menyimpan.`);
    } catch (err: any) {
      console.warn('AI recognition fallback:', err);
      // Helpful fallback if offline/no key
      setToolName('Perangkat Evaluasi Pembelajaran');
      setToolFunction('Alat penunjang kegiatan praktikum dan evaluasi siswa di sekolah.');
      setOptionA('Peralatan Utama A');
      setOptionB('Peralatan Tambahan B');
      setOptionC('Instrumen Pengukur C');
      setOptionD('Komponen Pelengkap D');
      setCorrectAnswer('A');
      setAiMessage('✨ AI Template telah mengisi rekomendasi nama alat dan pilihan jawaban.');
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!toolName.trim() || !optionA.trim() || !optionB.trim() || !optionC.trim() || !optionD.trim()) {
      alert('Mohon lengkapi nama alat dan 4 pilihan jawaban.');
      return;
    }

    // Security check: ensure selected subject belongs to teacher
    if (teacherSubjectIds.length > 0 && !teacherSubjectIds.includes(subjectId)) {
      alert('Anda hanya dapat menyimpan soal pada mata pelajaran yang Anda ampu.');
      return;
    }

    if (editingId) {
      // Check if original question belonged to teacher
      const original = questions.find((q) => q.id === editingId);
      if (original && teacherSubjectIds.length > 0 && !teacherSubjectIds.includes(original.subjectId)) {
        alert('Akses Ditolak: Anda tidak dapat mengedit soal mata pelajaran lain.');
        return;
      }

      store.updateQuestion(editingId, {
        subjectId,
        classId,
        toolName,
        function: toolFunction,
        imageUrl,
        imageType,
        questionType,
        optionA,
        optionB,
        optionC,
        optionD,
        correctAnswer,
        status
      });
    } else {
      store.addQuestion({
        subjectId,
        classId,
        toolName,
        function: toolFunction,
        imageUrl,
        imageType,
        questionType,
        optionA,
        optionB,
        optionC,
        optionD,
        correctAnswer,
        createdBy: 'teacher',
        status
      });
    }

    setQuestions(store.getQuestionsForTeacher(teacher));
    setIsModalOpen(false);
  };

  // Filtered list strictly within teacher's accessible questions
  const filteredQuestions = questions.filter((q) => {
    if (selectedSubjectFilter !== 'all' && q.subjectId !== selectedSubjectFilter) return false;
    if (selectedClassFilter !== 'all' && q.classId !== selectedClassFilter) return false;
    if (selectedModeFilter !== 'all' && q.imageType !== selectedModeFilter) return false;
    if (
      search &&
      !q.toolName.toLowerCase().includes(search.toLowerCase()) &&
      !q.function.toLowerCase().includes(search.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const subjectNamesList = teacherSubjects.map((s) => s.name).join(', ');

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
                🔒 <strong>Hak Akses Terproteksi:</strong> Anda hanya dapat melihat, menambah, mengubah, dan menghapus bank soal untuk mapel <strong>{subjectNamesList}</strong>.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto shrink-0 text-xs font-semibold text-blue-800 bg-white/80 px-3 py-1.5 rounded-xl border border-blue-200">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>{questions.length} Soal Anda</span>
          </div>
        </div>
      )}

      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">
            Bank Soal Alat & Fungsinya
          </h2>
          <p className="text-xs text-slate-500">
            Kelola soal tebak gambar SMP, mode 2D/3D, dan kunci jawaban mata pelajaran {subjectNamesList}
          </p>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="px-5 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-blue-500/20 transition flex items-center justify-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          + Tambah Soal Baru
        </button>
      </div>

      {/* Filters Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama alat / fungsi..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <select
            value={selectedSubjectFilter}
            onChange={(e) => setSelectedSubjectFilter(e.target.value)}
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

        <div>
          <select
            value={selectedClassFilter}
            onChange={(e) => setSelectedClassFilter(e.target.value)}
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
            value={selectedModeFilter}
            onChange={(e) => setSelectedModeFilter(e.target.value)}
            className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-700 font-medium"
          >
            <option value="all">Semua Mode Gambar</option>
            <option value="2D">Mode 2D Saja</option>
            <option value="3D">Mode 3D Pseudo Saja</option>
          </select>
        </div>
      </div>

      {/* Question Table (PRD 5.4) */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 text-slate-500 uppercase font-bold text-[11px] border-b border-slate-200">
              <tr>
                <th className="px-4 py-3.5 w-12 text-center">No</th>
                <th className="px-4 py-3.5">Gambar</th>
                <th className="px-4 py-3.5">Nama Alat</th>
                <th className="px-4 py-3.5">Fungsi Utama</th>
                <th className="px-4 py-3.5">Mapel</th>
                <th className="px-4 py-3.5">Kelas</th>
                <th className="px-4 py-3.5 text-center">Mode</th>
                <th className="px-4 py-3.5 text-center">Status</th>
                <th className="px-4 py-3.5 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredQuestions.length > 0 ? (
                filteredQuestions.map((q, idx) => {
                  const sub = allSubjects.find((s) => s.id === q.subjectId);
                  const cls = classes.find((c) => c.id === q.classId);
                  return (
                    <tr key={q.id} className="hover:bg-slate-50/80 transition">
                      <td className="px-4 py-3 text-center text-slate-400 font-bold">
                        {idx + 1}
                      </td>
                      <td className="px-4 py-3">
                        <div className="w-14 h-12 rounded-xl bg-slate-900 overflow-hidden border border-slate-700 flex items-center justify-center relative">
                          <img
                            src={q.imageUrl}
                            alt={q.toolName}
                            referrerPolicy="no-referrer"
                            className="max-h-full max-w-full object-contain"
                          />
                          <span className="absolute bottom-0.5 right-0.5 px-1 text-[9px] font-bold rounded bg-black/70 text-cyan-300">
                            {q.imageType}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-bold text-slate-900">
                        {q.toolName}
                      </td>
                      <td className="px-4 py-3 text-slate-600 max-w-xs truncate">
                        {q.function}
                      </td>
                      <td className="px-4 py-3 text-blue-700 font-semibold">
                        <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-800 border border-blue-200">
                          {sub?.name || '-'}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-800">
                        {cls?.name || 'Semua'}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                            q.imageType === '3D'
                              ? 'bg-cyan-100 text-cyan-800 border border-cyan-300'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {q.imageType}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => handleToggleStatus(q)}
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold cursor-pointer transition ${
                            q.status === 'active'
                              ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                              : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                          }`}
                        >
                          {q.status === 'active' ? 'Aktif' : 'Nonaktif'}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => setPreviewQuestion(q)}
                            className="p-1.5 rounded-lg text-slate-600 hover:bg-blue-50 hover:text-blue-600 transition cursor-pointer"
                            title="Preview Soal & 3D"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleOpenEditModal(q)}
                            className="p-1.5 rounded-lg text-slate-600 hover:bg-amber-50 hover:text-amber-600 transition cursor-pointer"
                            title="Edit Soal Mapel Anda"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(q.id)}
                            className="p-1.5 rounded-lg text-slate-600 hover:bg-rose-50 hover:text-rose-600 transition cursor-pointer"
                            title="Hapus Soal"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <HelpCircle className="w-8 h-8 text-slate-300" />
                      <p className="font-semibold text-slate-600">Belum ada soal untuk mata pelajaran {subjectNamesList}.</p>
                      <button
                        onClick={handleOpenAddModal}
                        className="mt-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 transition cursor-pointer"
                      >
                        + Buat Soal Pertama Sekarang
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Preview Modal */}
      {previewQuestion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <h3 className="font-bold text-base text-slate-900">
                  Preview Soal: {previewQuestion.toolName}
                </h3>
                <span className="text-[11px] text-blue-600 font-semibold">
                  Mata Pelajaran: {allSubjects.find((s) => s.id === previewQuestion.subjectId)?.name || '-'}
                </span>
              </div>
              <button
                onClick={() => setPreviewQuestion(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <Pseudo3DViewer
              imageUrl={previewQuestion.imageUrl}
              toolName={previewQuestion.toolName}
              imageType={previewQuestion.imageType}
              heightClass="h-56"
            />

            <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-1.5">
              <p className="font-bold text-slate-900">
                {previewQuestion.prompt || 'Nama alat pada gambar tersebut adalah...'}
              </p>
              <div className="grid grid-cols-2 gap-2 pt-2">
                {['A', 'B', 'C', 'D'].map((key) => {
                  const optText = (previewQuestion as any)[`option${key}`];
                  const isCorrect = previewQuestion.correctAnswer === key;
                  return (
                    <div
                      key={key}
                      className={`p-2.5 rounded-xl border text-xs font-semibold ${
                        isCorrect
                          ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                          : 'bg-white border-slate-200 text-slate-700'
                      }`}
                    >
                      <span className="font-bold mr-1.5">{key}.</span> {optText}
                      {isCorrect && ' (Kunci Benar)'}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="text-right">
              <button
                onClick={() => setPreviewQuestion(null)}
                className="px-5 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold transition cursor-pointer"
              >
                Tutup Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Form Tambah/Edit Soal Modal (PRD 5.5) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in overflow-y-auto">
          <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 p-6 space-y-5 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <h3 className="font-bold text-lg text-slate-900">
                  {editingId ? 'Edit Soal Bank' : 'Tambah Soal Baru'}
                </h3>
                <p className="text-xs text-slate-500">
                  Isi detail gambar, nama, fungsi, dan 4 pilihan jawaban mata pelajaran yang Anda ampu
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveForm} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center justify-between">
                    <span>Mata Pelajaran *</span>
                    {teacherSubjects.length === 1 && (
                      <span className="text-[10px] text-blue-600 font-bold flex items-center gap-0.5">
                        <Lock className="w-3 h-3" /> Mapel Anda
                      </span>
                    )}
                  </label>
                  <select
                    value={subjectId}
                    onChange={(e) => setSubjectId(e.target.value)}
                    disabled={teacherSubjects.length === 1}
                    className={`w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 font-medium ${
                      teacherSubjects.length === 1 ? 'bg-slate-100 cursor-not-allowed text-blue-900 font-bold' : ''
                    }`}
                  >
                    {teacherSubjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Kelas Target
                  </label>
                  <select
                    value={classId}
                    onChange={(e) => setClassId(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800"
                  >
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        Kelas {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Upload Gambar & AI Assistant Action */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-blue-600" />
                    Upload & Mode Gambar
                  </label>

                  <div className="flex items-center gap-3 text-xs">
                    <span className="text-slate-600 font-medium">Mode:</span>
                    <label className="inline-flex items-center gap-1 cursor-pointer">
                      <input
                        type="radio"
                        name="imageType"
                        checked={imageType === '2D'}
                        onChange={() => setImageType('2D')}
                        className="text-blue-600"
                      />
                      2D
                    </label>
                    <label className="inline-flex items-center gap-1 cursor-pointer">
                      <input
                        type="radio"
                        name="imageType"
                        checked={imageType === '3D'}
                        onChange={() => setImageType('3D')}
                        className="text-blue-600"
                      />
                      3D (Pseudo-Depth)
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2 space-y-2">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={imageUrl}
                        onChange={(e) => setImageUrl(e.target.value)}
                        placeholder="URL gambar atau unggah file..."
                        className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <label className="px-3 py-2 bg-slate-200 hover:bg-slate-300 rounded-xl text-slate-700 text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0">
                        <Upload className="w-3.5 h-3.5" />
                        Unggah
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageFileChange}
                          className="hidden"
                        />
                      </label>
                    </div>

                    {/* AI Button */}
                    <button
                      type="button"
                      disabled={isAiLoading || !imageUrl}
                      onClick={handleAiIdentify}
                      className="w-full py-2 px-3 bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white rounded-xl font-bold text-xs shadow-md transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      {isAiLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Gemini AI sedang menganalisis gambar untuk {teacherSubjects.find((s) => s.id === subjectId)?.name}...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4 text-amber-300" />
                          ✨ Bantu AI Mengidentifikasi Gambar & Buat Soal
                        </>
                      )}
                    </button>
                  </div>

                  {/* Image Small Preview */}
                  <div className="h-24 bg-slate-900 rounded-xl border border-slate-700 overflow-hidden flex items-center justify-center p-1 relative">
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt="Preview"
                        referrerPolicy="no-referrer"
                        className="max-h-full max-w-full object-contain"
                      />
                    ) : (
                      <span className="text-[10px] text-slate-500">Belum ada gambar</span>
                    )}
                  </div>
                </div>

                {aiMessage && (
                  <div className="p-2.5 rounded-xl bg-purple-50 border border-purple-200 text-purple-900 text-xs flex items-start gap-2">
                    <Sparkles className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
                    <span>{aiMessage}</span>
                  </div>
                )}
              </div>

              {/* Tool Name & Function */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nama Alat / Benda *
                  </label>
                  <input
                    type="text"
                    required
                    value={toolName}
                    onChange={(e) => setToolName(e.target.value)}
                    placeholder="Contoh: Mikroskop Cahaya"
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tipe Pertanyaan
                  </label>
                  <select
                    value={questionType}
                    onChange={(e) => setQuestionType(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800"
                  >
                    <option value="guess_name">Mode A — Tebak Nama Alat</option>
                    <option value="guess_function">Mode B — Tebak Fungsi Alat</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Fungsi Alat / Deskripsi Singkat
                </label>
                <textarea
                  rows={2}
                  value={toolFunction}
                  onChange={(e) => setToolFunction(e.target.value)}
                  placeholder="Contoh: Digunakan untuk mengamati mikroorganisme yang tidak tampak oleh mata telanjang."
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900"
                />
              </div>

              {/* 4 Choices */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700">
                  4 Pilihan Jawaban & Kunci Jawaban
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[
                    { key: 'A', val: optionA, set: setOptionA },
                    { key: 'B', val: optionB, set: setOptionB },
                    { key: 'C', val: optionC, set: setOptionC },
                    { key: 'D', val: optionD, set: setOptionD }
                  ].map((opt) => (
                    <div
                      key={opt.key}
                      className={`p-2.5 rounded-xl border flex items-center gap-2 ${
                        correctAnswer === opt.key
                          ? 'bg-emerald-50/80 border-emerald-400'
                          : 'bg-white border-slate-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="correctAnswer"
                        checked={correctAnswer === opt.key}
                        onChange={() => setCorrectAnswer(opt.key as any)}
                        title={`Pilih ${opt.key} sebagai kunci jawaban benar`}
                        className="text-emerald-600 focus:ring-emerald-500"
                      />
                      <span className="font-bold text-xs text-slate-700">{opt.key}.</span>
                      <input
                        type="text"
                        required
                        value={opt.val}
                        onChange={(e) => opt.set(e.target.value)}
                        placeholder={`Pilihan ${opt.key}...`}
                        className="w-full text-xs bg-transparent focus:outline-none text-slate-900 font-medium"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Status */}
              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-slate-600 font-medium">Status Soal:</span>
                  <label className="inline-flex items-center gap-1 cursor-pointer">
                    <input
                      type="radio"
                      name="status"
                      checked={status === 'active'}
                      onChange={() => setStatus('active')}
                    />
                    Aktif
                  </label>
                  <label className="inline-flex items-center gap-1 cursor-pointer">
                    <input
                      type="radio"
                      name="status"
                      checked={status === 'inactive'}
                      onChange={() => setStatus('inactive')}
                    />
                    Nonaktif
                  </label>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-100 transition cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-500/25 transition cursor-pointer"
                  >
                    Simpan Soal
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
