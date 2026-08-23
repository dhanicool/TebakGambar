import React, { useState } from 'react';
import {
  GraduationCap,
  Sparkles,
  BookOpen,
  User,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  AlertTriangle,
  Play,
  HelpCircle,
  Laptop,
  FlaskConical,
  Wrench,
  Search,
  Check,
  ChevronRight
} from 'lucide-react';
import { store } from '../../lib/store';
import { ClassRoom, Student, Subject, ExamConfig, ExamResult } from '../../types';
import { Pseudo3DViewer } from '../Pseudo3DViewer';
import { StudentResultView } from './StudentResultView';

type Step = 'class' | 'student' | 'subject' | 'intro' | 'exam' | 'result';

interface PreparedQuestion {
  id: string;
  imageUrl: string;
  imageType: '2D' | '3D';
  toolName: string;
  function: string;
  questionType: 'guess_name' | 'guess_function';
  prompt: string;
  options: { key: string; text: string }[];
}

export const StudentExamFlow: React.FC = () => {
  const [step, setStep] = useState<Step>('class');
  const [selectedClass, setSelectedClass] = useState<ClassRoom | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [studentSearch, setStudentSearch] = useState('');
  const [showConfirmStudentModal, setShowConfirmStudentModal] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);

  // Exam taking state
  const [examQuestions, setExamQuestions] = useState<PreparedQuestion[]>([]);
  const [examConfig, setExamConfig] = useState<ExamConfig | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({}); // questionId -> optionText
  const [showFinishConfirmModal, setShowFinishConfirmModal] = useState(false);
  const [examError, setExamError] = useState<string | null>(null);
  const [finalResult, setFinalResult] = useState<ExamResult | null>(null);

  const school = store.getSchool();
  const classes = store.getClasses();
  const subjects = store.getSubjects();

  // Step 1: Select Class
  const handleSelectClass = (cls: ClassRoom) => {
    setSelectedClass(cls);
    setSelectedStudent(null);
    setStudentSearch('');
    setStep('student');
  };

  // Step 2: Select Student with confirmation
  const handlePromptStudent = (student: Student) => {
    setSelectedStudent(student);
    setShowConfirmStudentModal(true);
  };

  const handleConfirmStudent = () => {
    setShowConfirmStudentModal(false);
    setStep('subject');
  };

  // Step 3: Select Subject
  const handleSelectSubject = (sub: Subject) => {
    setSelectedSubject(sub);
    setExamError(null);
    setStep('intro');
  };

  // Step 4: Start Exam Preparation
  const handleStartExam = () => {
    if (!selectedClass || !selectedSubject) return;

    const prep = store.prepareExamSession(selectedClass.id, selectedSubject.id);
    if (!prep.success || !prep.questions || !prep.examConfig) {
      setExamError(prep.message || 'Gagal memulai ujian.');
      return;
    }

    setExamQuestions(prep.questions);
    setExamConfig(prep.examConfig);
    setCurrentIndex(0);
    setAnswers({});
    setExamError(null);
    setStep('exam');
  };

  // Answer selection
  const handleSelectOption = (questionId: string, optionText: string) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: optionText
    }));
  };

  // Check unanswered count
  const answeredCount = Object.keys(answers).length;
  const totalQuestions = examQuestions.length;
  const unansweredCount = totalQuestions - answeredCount;

  // Submit Exam
  const handleSubmitExam = () => {
    setShowFinishConfirmModal(false);
    if (!selectedStudent || !selectedSubject || !selectedClass || !examConfig) return;

    const result = store.evaluateExam(
      examQuestions.map((q) => ({ id: q.id })),
      answers,
      examConfig,
      selectedStudent,
      selectedSubject,
      selectedClass
    );

    setFinalResult(result);
    setStep('result');
  };

  // Reset entire flow
  const handleResetAll = () => {
    setStep('class');
    setSelectedClass(null);
    setSelectedStudent(null);
    setSelectedSubject(null);
    setExamQuestions([]);
    setAnswers({});
    setFinalResult(null);
    setExamError(null);
  };

  const getSubjectIcon = (name: string) => {
    if (name.toLowerCase().includes('info') || name.toLowerCase().includes('komputer')) {
      return Laptop;
    }
    if (name.toLowerCase().includes('ipa') || name.toLowerCase().includes('alam')) {
      return FlaskConical;
    }
    return Wrench;
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb Progress Header for Setup */}
      {step !== 'exam' && step !== 'result' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4">
          <div className="flex items-center justify-between overflow-x-auto text-xs font-semibold gap-2">
            {[
              { id: 'class', label: '1. Pilih Kelas', active: step === 'class', done: !!selectedClass },
              { id: 'student', label: '2. Pilih Nama', active: step === 'student', done: !!selectedStudent },
              { id: 'subject', label: '3. Mata Pelajaran', active: step === 'subject', done: !!selectedSubject },
              { id: 'intro', label: '4. Mulai Ujian', active: step === 'intro', done: false }
            ].map((st, i) => (
              <div key={st.id} className="flex items-center gap-2 shrink-0">
                <span
                  className={`px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 ${
                    st.active
                      ? 'bg-blue-600 text-white shadow-md'
                      : st.done
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {st.done ? <Check className="w-3.5 h-3.5" /> : null}
                  {st.label}
                </span>
                {i < 3 && <ChevronRight className="w-4 h-4 text-slate-300" />}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* STEP 1: PILIH KELAS */}
      {step === 'class' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <div className="inline-flex p-3 rounded-2xl bg-blue-100 text-blue-600 mb-2">
              <GraduationCap className="w-8 h-8" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Pilih Kelas Anda
            </h2>
            <p className="text-sm text-slate-600">
              Silakan pilih rombongan belajar / kelas Anda untuk melanjutkan ke evaluasi kuis.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {classes.map((cls) => {
              const studentCount = store.getStudents(cls.id).length;
              return (
                <button
                  key={cls.id}
                  onClick={() => handleSelectClass(cls)}
                  className="group relative p-6 bg-white hover:bg-gradient-to-b hover:from-blue-50 hover:to-white rounded-3xl border-2 border-slate-200 hover:border-blue-500 shadow-sm hover:shadow-xl transition-all duration-200 text-center flex flex-col items-center justify-center gap-2 cursor-pointer"
                >
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 group-hover:bg-blue-100 group-hover:text-blue-700">
                    Tingkat {cls.grade}
                  </span>
                  <div className="text-2xl sm:text-3xl font-black text-slate-800 group-hover:text-blue-600">
                    {cls.name}
                  </div>
                  <span className="text-xs text-slate-500">
                    {studentCount} Siswa terdaftar
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* STEP 2: PILIH SISWA */}
      {step === 'student' && selectedClass && (
        <div className="space-y-6 animate-in fade-in duration-200 max-w-3xl mx-auto">
          <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-200">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setStep('class')}
                className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h3 className="font-bold text-base text-slate-900">
                  Kelas: {selectedClass.name}
                </h3>
                <p className="text-xs text-slate-500">
                  Klik pada nama Anda di daftar berikut
                </p>
              </div>
            </div>

            <div className="relative w-48 sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                placeholder="Cari nama Anda..."
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Student Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {store
              .getStudents(selectedClass.id)
              .filter((s) => s.name.toLowerCase().includes(studentSearch.toLowerCase()))
              .map((std) => (
                <button
                  key={std.id}
                  onClick={() => handlePromptStudent(std)}
                  className="p-4 bg-white hover:bg-blue-50/70 border border-slate-200 hover:border-blue-400 rounded-2xl shadow-sm hover:shadow-md transition text-left flex items-center justify-between group cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm shrink-0 group-hover:bg-blue-600 group-hover:text-white transition">
                      {std.name.charAt(0)}
                    </div>
                    <div>
                      <div className="font-bold text-sm text-slate-900 group-hover:text-blue-700">
                        {std.name}
                      </div>
                      <div className="text-xs text-slate-500">
                        NIS: {std.nis || '-'}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition" />
                </button>
              ))}
          </div>

          {/* Confirmation Modal */}
          {showConfirmStudentModal && selectedStudent && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in">
              <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 p-6 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-blue-100 text-blue-600 mx-auto flex items-center justify-center">
                  <User className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Konfirmasi Identitas
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Apakah nama di bawah ini benar identitas Anda?
                  </p>
                </div>

                <div className="p-4 bg-blue-50 rounded-2xl border border-blue-200">
                  <div className="text-lg font-black text-blue-900">
                    {selectedStudent.name}
                  </div>
                  <div className="text-xs text-blue-700 font-semibold mt-0.5">
                    Kelas {selectedClass.name} • NIS: {selectedStudent.nis}
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => setShowConfirmStudentModal(false)}
                    className="flex-1 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-100 transition cursor-pointer"
                  >
                    Kembali
                  </button>
                  <button
                    onClick={handleConfirmStudent}
                    className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-500/25 transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Check className="w-4 h-4" /> Ya, Lanjutkan
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* STEP 3: PILIH MATA PELAJARAN */}
      {step === 'subject' && selectedStudent && selectedClass && (
        <div className="space-y-6 animate-in fade-in duration-200 max-w-3xl mx-auto">
          <div className="p-4 bg-white rounded-2xl border border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setStep('student')}
                className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <span className="text-xs text-slate-500">
                  Siswa: {selectedStudent.name} ({selectedClass.name})
                </span>
                <h3 className="font-bold text-base text-slate-900">
                  Pilih Mata Pelajaran
                </h3>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {subjects.map((sub) => {
              const Icon = getSubjectIcon(sub.name);
              const questionCount = store.getQuestions(sub.id).length;
              return (
                <button
                  key={sub.id}
                  onClick={() => handleSelectSubject(sub)}
                  className="p-6 bg-white hover:bg-gradient-to-b hover:from-blue-50 hover:to-white border-2 border-slate-200 hover:border-blue-500 rounded-3xl shadow-sm hover:shadow-xl transition-all duration-200 text-left space-y-4 group cursor-pointer"
                >
                  <div className="p-3.5 rounded-2xl bg-blue-100 text-blue-600 w-fit group-hover:bg-blue-600 group-hover:text-white transition">
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-lg group-hover:text-blue-700">
                      {sub.name}
                    </h4>
                    <p className="text-xs text-slate-500 mt-1">
                      Bank Soal: {questionCount} soal tersedia
                    </p>
                  </div>
                  <div className="pt-2 flex items-center justify-between text-xs font-bold text-blue-600">
                    <span>Mulai Kuis</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* STEP 4: HALAMAN INFORMASI UJIAN (PRD 3.5) */}
      {step === 'intro' && selectedStudent && selectedClass && selectedSubject && (
        <div className="max-w-xl mx-auto bg-white rounded-3xl shadow-xl border border-slate-200 p-6 sm:p-8 space-y-6 animate-in fade-in">
          <div className="text-center space-y-2">
            <div className="inline-flex p-3 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/30">
              <BookOpen className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-black text-slate-900">
              UJIAN TEBAK GAMBAR
            </h2>
            <p className="text-xs text-slate-500">
              Platform Evaluasi Pembelajaran Berbasis AI SMP
            </p>
          </div>

          <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2.5 text-xs text-slate-700 font-mono">
            <div className="flex justify-between pb-2 border-b border-slate-200">
              <span className="text-slate-500">Nama Siswa</span>
              <strong className="text-slate-900">{selectedStudent.name}</strong>
            </div>
            <div className="flex justify-between pb-2 border-b border-slate-200">
              <span className="text-slate-500">Kelas</span>
              <strong className="text-slate-900">{selectedClass.name}</strong>
            </div>
            <div className="flex justify-between pb-2 border-b border-slate-200">
              <span className="text-slate-500">Mata Pelajaran</span>
              <strong className="text-blue-700">{selectedSubject.name}</strong>
            </div>
            <div className="flex justify-between pb-2 border-b border-slate-200">
              <span className="text-slate-500">Jumlah Soal</span>
              <strong className="text-slate-900">10 Soal Berbeda (Acak)</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Format Ujian</span>
              <strong className="text-slate-900">Tebak Gambar 2D / 3D</strong>
            </div>
          </div>

          {examError && (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-800 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{examError}</span>
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={() => setStep('subject')}
              className="flex-1 py-3 rounded-2xl border border-slate-300 font-bold text-xs text-slate-700 hover:bg-slate-100 transition cursor-pointer"
            >
              Kembali
            </button>
            <button
              onClick={handleStartExam}
              className="flex-2 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-2xl font-bold text-xs sm:text-sm shadow-lg shadow-blue-500/25 transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-white" />
              MULAI MENGERJAKAN
            </button>
          </div>
        </div>
      )}

      {/* STEP 5: ACTIVE EXAM TAKING ARENA (PRD 3.7) */}
      {step === 'exam' && examQuestions.length > 0 && (
        <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in duration-200">
          {/* Top Sticky Header & Progress */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                  {selectedSubject?.name} • {selectedClass?.name}
                </span>
                <h3 className="font-extrabold text-base sm:text-lg text-slate-900">
                  SOAL {currentIndex + 1} DARI {totalQuestions}
                </h3>
              </div>

              {/* Status counter badge */}
              <div className="text-xs font-bold px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 border border-slate-200">
                Dijawab: {answeredCount}/{totalQuestions}
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-600 to-cyan-500 rounded-full transition-all duration-300"
                style={{ width: `${((currentIndex + 1) / totalQuestions) * 100}%` }}
              />
            </div>

            {/* Quick Question Jump Dots */}
            <div className="flex flex-wrap gap-1.5 pt-1 justify-center sm:justify-start">
              {examQuestions.map((q, idx) => {
                const isAnswered = !!answers[q.id];
                const isCurrent = idx === currentIndex;
                return (
                  <button
                    key={q.id}
                    onClick={() => setCurrentIndex(idx)}
                    className={`w-7 h-7 rounded-lg text-xs font-bold transition flex items-center justify-center cursor-pointer ${
                      isCurrent
                        ? 'bg-blue-600 text-white ring-2 ring-blue-400'
                        : isAnswered
                        ? 'bg-emerald-500 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                    title={`Lompat ke Soal #${idx + 1} (${isAnswered ? 'Sudah dijawab' : 'Belum dijawab'})`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Current Question Card */}
          {(() => {
            const currentQ = examQuestions[currentIndex];
            const currentSelected = answers[currentQ.id];

            return (
              <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden p-6 sm:p-8 space-y-6">
                {/* 2D / 3D Interactive Visualizer */}
                <Pseudo3DViewer
                  imageUrl={currentQ.imageUrl}
                  toolName={currentQ.toolName}
                  imageType={currentQ.imageType}
                  heightClass="h-64 sm:h-80"
                />

                {/* Prompt Question Text */}
                <div className="space-y-1 text-center sm:text-left">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Pertanyaan Pilihan Ganda
                  </span>
                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900 leading-snug">
                    {currentQ.prompt}
                  </h3>
                </div>

                {/* 4 Choices */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {currentQ.options.map((opt) => {
                    const isSelected = currentSelected === opt.text;
                    return (
                      <button
                        key={opt.key + opt.text}
                        onClick={() => handleSelectOption(currentQ.id, opt.text)}
                        className={`p-4 rounded-2xl border-2 text-left transition-all duration-150 flex items-start gap-3 cursor-pointer ${
                          isSelected
                            ? 'bg-blue-50/80 border-blue-600 text-blue-900 shadow-md ring-1 ring-blue-500/30'
                            : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-800'
                        }`}
                      >
                        <span
                          className={`w-7 h-7 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 transition ${
                            isSelected
                              ? 'bg-blue-600 text-white'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {opt.key}
                        </span>
                        <span className="font-semibold text-sm leading-snug pt-0.5">
                          {opt.text}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Navigation Buttons (Sebelumnya / Selanjutnya / Selesai) */}
                <div className="flex items-center justify-between pt-4 border-t border-slate-200">
                  <button
                    disabled={currentIndex === 0}
                    onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                    className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition ${
                      currentIndex === 0
                        ? 'opacity-40 cursor-not-allowed text-slate-400'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer'
                    }`}
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Sebelumnya
                  </button>

                  {currentIndex < totalQuestions - 1 ? (
                    <button
                      onClick={() => setCurrentIndex((prev) => Math.min(totalQuestions - 1, prev + 1))}
                      className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-blue-500/20 transition cursor-pointer"
                    >
                      Selanjutnya
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      onClick={() => setShowFinishConfirmModal(true)}
                      className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-emerald-500/25 transition cursor-pointer animate-pulse"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      SELESAI UJIAN
                    </button>
                  )}
                </div>
              </div>
            );
          })()}

          {/* Confirm Finish Modal (PRD 3.8) */}
          {showFinishConfirmModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
              <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 p-6 text-center space-y-4">
                <div
                  className={`w-14 h-14 rounded-full mx-auto flex items-center justify-center ${
                    unansweredCount > 0
                      ? 'bg-amber-100 text-amber-600'
                      : 'bg-emerald-100 text-emerald-600'
                  }`}
                >
                  {unansweredCount > 0 ? (
                    <AlertTriangle className="w-7 h-7" />
                  ) : (
                    <CheckCircle2 className="w-7 h-7" />
                  )}
                </div>

                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Konfirmasi Penyelesaian
                  </h3>
                  <p className="text-xs text-slate-600 mt-1">
                    Anda telah menjawab <strong>{answeredCount}</strong> dari{' '}
                    <strong>{totalQuestions}</strong> soal.
                  </p>
                  {unansweredCount > 0 && (
                    <p className="text-xs text-amber-700 font-bold mt-1">
                      ⚠️ Masih ada {unansweredCount} soal yang belum dijawab!
                    </p>
                  )}
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => setShowFinishConfirmModal(false)}
                    className="flex-1 py-2.5 rounded-xl border border-slate-300 font-bold text-xs text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                  >
                    Kembali Periksa
                  </button>
                  <button
                    onClick={handleSubmitExam}
                    className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-500/25 transition cursor-pointer"
                  >
                    Ya, Selesaikan
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* STEP 6: RESULT VIEW */}
      {step === 'result' && finalResult && (
        <StudentResultView result={finalResult} onReset={handleResetAll} />
      )}
    </div>
  );
};
