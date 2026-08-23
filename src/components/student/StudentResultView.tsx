import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  Trophy,
  CheckCircle,
  XCircle,
  RotateCcw,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Eye,
  Info,
  Clock
} from 'lucide-react';
import { ExamResult } from '../../types';
import { Pseudo3DViewer } from '../Pseudo3DViewer';

interface StudentResultViewProps {
  result: ExamResult;
  onReset: () => void;
}

export const StudentResultView: React.FC<StudentResultViewProps> = ({ result, onReset }) => {
  useEffect(() => {
    if (result.showToStudent && result.score >= result.passingGrade) {
      // Fire celebration confetti
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch (e) {
        console.log('Confetti triggered', e);
      }
    }
  }, [result]);

  const isPassed = result.score >= result.passingGrade;

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
      {/* Result Hero Banner */}
      <div className="relative overflow-hidden bg-white rounded-3xl shadow-xl border border-slate-200 p-6 sm:p-8 text-center">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-blue-100/50 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-64 h-64 bg-amber-100/50 rounded-full blur-3xl pointer-events-none" />

        {result.showToStudent ? (
          <div>
            <div className="inline-flex p-4 rounded-3xl bg-gradient-to-tr from-amber-400 to-yellow-300 shadow-lg shadow-amber-300/40 text-slate-900 mb-4 animate-bounce">
              <Trophy className="w-10 h-10" />
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {isPassed ? '🎉 Hebat! Ujian Selesai' : 'Ujian Telah Selesai'}
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Hasil evaluasi untuk <strong className="text-slate-900">{result.studentName}</strong> ({result.className} • {result.subjectName})
            </p>

            {/* Score Big Display */}
            <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8">
              <div className="p-5 bg-gradient-to-b from-slate-900 to-slate-950 text-white rounded-3xl shadow-2xl border border-slate-800 w-full sm:w-56 text-center">
                <span className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                  Nilai Akhir
                </span>
                <div className="text-5xl sm:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-200 to-white mt-1">
                  {result.score}
                </div>
                <div className="mt-2">
                  <span
                    className={`inline-flex px-3 py-1 text-xs font-bold rounded-full ${
                      isPassed
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                    }`}
                  >
                    {result.status} (KKM {result.passingGrade})
                  </span>
                </div>
              </div>

              {/* Breakdown metrics */}
              <div className="grid grid-cols-2 gap-3 w-full sm:w-auto">
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-left">
                  <div className="flex items-center gap-2 text-emerald-700 text-xs font-bold">
                    <CheckCircle className="w-4 h-4" /> Jawaban Benar
                  </div>
                  <div className="text-2xl font-black text-emerald-800 mt-1">
                    {result.correctCount} <span className="text-xs font-normal text-emerald-600">/ 10 soal</span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-left">
                  <div className="flex items-center gap-2 text-rose-700 text-xs font-bold">
                    <XCircle className="w-4 h-4" /> Jawaban Salah
                  </div>
                  <div className="text-2xl font-black text-rose-800 mt-1">
                    {result.wrongCount} <span className="text-xs font-normal text-rose-600">/ 10 soal</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="py-4 space-y-4">
            <div className="inline-flex p-4 rounded-3xl bg-blue-100 text-blue-700 shadow-md">
              <ShieldCheck className="w-10 h-10" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">Ujian Berhasil Disimpan</h2>
            <div className="max-w-md mx-auto p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed">
              <p className="font-semibold text-slate-900 mb-1">
                Terima kasih, {result.studentName}!
              </p>
              Jawaban Anda untuk mata pelajaran <strong>{result.subjectName}</strong> telah berhasil direkam ke database. Sesuai kebijakan guru, pengumuman nilai akan disampaikan kemudian oleh guru mata pelajaran.
            </div>
            <div className="text-xs text-slate-500 flex items-center justify-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              Waktu selesai: {new Date(result.submittedAt).toLocaleTimeString('id-ID')}
            </div>
          </div>
        )}

        <div className="mt-8 flex justify-center">
          <button
            onClick={onReset}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-bold text-sm shadow-lg shadow-blue-500/25 transition flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Selesai & Kembali ke Menu Utama
          </button>
        </div>
      </div>

      {/* Answer Review Section if showToStudent */}
      {result.showToStudent && result.details && result.details.length > 0 && (
        <div className="bg-white rounded-3xl shadow-lg border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
              <Eye className="w-5 h-5 text-blue-600" />
              Pembahasan & Review Soal
            </h3>
            <span className="text-xs font-medium text-slate-500">
              10 Soal Evaluasi
            </span>
          </div>

          <div className="space-y-4">
            {result.details.map((det, index) => (
              <div
                key={det.questionId || index}
                className={`p-4 rounded-2xl border transition ${
                  det.isCorrect
                    ? 'bg-emerald-50/40 border-emerald-200'
                    : 'bg-rose-50/40 border-rose-200'
                }`}
              >
                <div className="flex flex-col sm:flex-row gap-4">
                  {/* Tool Image Thumbnail with 3D/2D badge */}
                  <div className="w-full sm:w-40 shrink-0">
                    <div className="h-28 rounded-xl overflow-hidden bg-slate-900 border border-slate-700 relative flex items-center justify-center p-2">
                      <img
                        src={det.imageUrl}
                        alt={det.toolName}
                        referrerPolicy="no-referrer"
                        className="max-h-full max-w-full object-contain"
                      />
                      <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 text-[10px] font-bold rounded bg-slate-800 text-cyan-300 border border-slate-700">
                        {det.imageType}
                      </span>
                    </div>
                  </div>

                  {/* Text details */}
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-500 uppercase">
                        Soal #{index + 1}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full ${
                          det.isCorrect
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {det.isCorrect ? (
                          <>
                            <CheckCircle className="w-3.5 h-3.5" /> Benar (+10)
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3.5 h-3.5" /> Kurang Tepat
                          </>
                        )}
                      </span>
                    </div>

                    <h4 className="font-bold text-slate-900 text-sm">
                      {det.toolName}
                    </h4>

                    <div className="text-xs space-y-1">
                      <p className="text-slate-600">
                        <strong>Jawaban Anda:</strong>{' '}
                        <span className={det.isCorrect ? 'text-emerald-700 font-semibold' : 'text-rose-700 line-through'}>
                          {det.selectedText}
                        </span>
                      </p>
                      {!det.isCorrect && (
                        <p className="text-slate-700">
                          <strong>Kunci Jawaban:</strong>{' '}
                          <span className="text-emerald-700 font-semibold">
                            {det.correctText}
                          </span>
                        </p>
                      )}
                      {det.functionDesc && (
                        <div className="mt-2 p-2.5 bg-white rounded-xl border border-slate-200 text-slate-600 text-[11px] leading-relaxed flex items-start gap-2">
                          <Info className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                          <span><strong>Fungsi Alat:</strong> {det.functionDesc}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
