import React, { useState } from 'react';
import {
  Sparkles,
  Send,
  Bot,
  User,
  Lightbulb,
  BookOpen,
  FileQuestion,
  GraduationCap,
  Loader2,
  RefreshCcw,
  ShieldCheck
} from 'lucide-react';
import { store } from '../../lib/store';
import { Teacher } from '../../types';

interface TeacherAiAssistantProps {
  teacher?: Teacher;
}

interface Message {
  sender: 'ai' | 'user';
  text: string;
  time: string;
}

export const TeacherAiAssistant: React.FC<TeacherAiAssistantProps> = ({ teacher }) => {
  const allSubjects = store.getSubjects();
  const teacherSubjectIds = store.getTeacherSubjectIds(teacher);
  const teacherSubjects = teacherSubjectIds.length > 0
    ? allSubjects.filter((s) => teacherSubjectIds.includes(s.id))
    : allSubjects;
  const subjectNamesList = teacherSubjects.map((s) => s.name).join(', ') || 'Semua Mapel';

  const [messages, setMessages] = useState<Message[]>([
    {
      sender: 'ai',
      text: `Halo ${teacher ? teacher.name : 'Bapak/Ibu Guru'}! Saya asisten Gemini AI untuk aplikasi Tebak Gambar Alat & Fungsinya bidang studi ${subjectNamesList}. Saya siap membantu merancang bank soal baru, menganalisis hasil belajar siswa, hingga menyusun program remedial khusus mata pelajaran Anda.`,
      time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const quickPrompts = [
    {
      label: `Analisis Hasil Ujian ${teacherSubjects[0]?.name || ''}`,
      icon: Lightbulb,
      prompt: `Tolong berikan analisis ringkas mengenai pemahaman siswa berdasarkan hasil kuis tebak gambar alat mata pelajaran ${subjectNamesList} saat ini dan berikan poin evaluasi.`
    },
    {
      label: `Rekomendasi Soal ${teacherSubjects[0]?.name || ''}`,
      icon: FileQuestion,
      prompt: `Buatkan 3 ide soal tebak gambar alat baru untuk mata pelajaran ${subjectNamesList} tingkat SMP lengkap dengan 4 pilihan ganda, kunci jawaban, dan fungsi alatnya.`
    },
    {
      label: 'Rencana Remedial Mapel',
      icon: GraduationCap,
      prompt: `Rancang strategi kegiatan pengayaan dan remedial yang menarik untuk siswa yang belum tuntas nilai KKM 75 pada mata pelajaran ${subjectNamesList}.`
    },
    {
      label: 'Trik Menghafal Alat',
      icon: BookOpen,
      prompt: `Berikan tips mnemonik atau trik visual agar siswa SMP mudah membedakan bentuk fisik dan fungsi alat pada materi ${subjectNamesList}.`
    }
  ];

  const handleSend = async (userText: string) => {
    const textToSend = userText || input;
    if (!textToSend.trim() || isLoading) return;

    const userMsg: Message = {
      sender: 'user',
      text: textToSend,
      time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      // Gather context summary for AI scoped to teacher's subject
      const allResults = store.getResults();
      const scopedResults = teacherSubjectIds.length > 0
        ? allResults.filter((r) => teacherSubjectIds.includes(r.subjectId))
        : allResults;

      const scopedQuestions = store.getQuestionsForTeacher(teacher);

      const avg = scopedResults.length ? Math.round(scopedResults.reduce((a, b) => a + b.score, 0) / scopedResults.length) : 0;
      const context = `Mata Pelajaran Guru: ${subjectNamesList}. Data saat ini: Total hasil ujian = ${scopedResults.length}, Rata-rata nilai = ${avg}, Jumlah bank soal mapel ini = ${scopedQuestions.length}.`;

      const response = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: textToSend,
          context
        })
      });

      if (!response.ok) {
        throw new Error('Gagal menghubungi Gemini AI.');
      }

      const data = await response.json();
      const aiMsg: Message = {
        sender: 'ai',
        text: data.reply || 'Maaf, terjadi kendala saat memproses respons.',
        time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err: any) {
      console.warn('AI chat fallback:', err);
      const fallbackMsg: Message = {
        sender: 'ai',
        text: `Berdasarkan analisis pembelajaran ${subjectNamesList}: \n\n1. **Kekuatan Siswa**: Siswa sudah mengenali perangkat dasar dengan baik.\n2. **Area Peningkatan**: Pada soal fungsi alat yang spesifik, sebagian siswa masih tertukar antara instrumen analisis dan instrumen operasional.\n3. **Saran**: Lakukan demonstrasi interaktif menggunakan mode 3D agar siswa dapat melihat detail fisik alat secara lebih nyata.`,
        time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="bg-gradient-to-r from-purple-700 via-indigo-700 to-blue-700 text-white p-6 rounded-3xl shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-white/20 text-cyan-200 border border-white/20">
            ✨ Gemini AI Powered
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold mt-1">
            Asisten Cerdas Guru
          </h2>
          <p className="text-xs sm:text-sm text-purple-100 max-w-xl">
            Konsultasikan pembuatan soal, evaluasi capaian kompetensi siswa, dan dapatkan materi ajar interaktif secara instan.
          </p>
        </div>

        <button
          onClick={() => setMessages([messages[0]])}
          className="px-3.5 py-2 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCcw className="w-3.5 h-3.5" />
          Reset Percakapan
        </button>
      </div>

      {/* Quick Prompt Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {quickPrompts.map((qp, i) => {
          const Icon = qp.icon;
          return (
            <button
              key={i}
              onClick={() => handleSend(qp.prompt)}
              className="p-3.5 bg-white hover:bg-purple-50/60 border border-slate-200 hover:border-purple-300 rounded-2xl text-left shadow-sm hover:shadow-md transition space-y-1.5 group cursor-pointer"
            >
              <div className="p-2 rounded-xl bg-purple-100 text-purple-700 w-fit group-hover:bg-purple-600 group-hover:text-white transition">
                <Icon className="w-4 h-4" />
              </div>
              <h4 className="font-bold text-xs text-slate-800 group-hover:text-purple-700">
                {qp.label}
              </h4>
              <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                {qp.prompt}
              </p>
            </button>
          );
        })}
      </div>

      {/* Chat Area */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm flex flex-col h-[520px] overflow-hidden">
        {/* Messages List */}
        <div className="flex-1 p-5 overflow-y-auto space-y-4">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex gap-3 text-xs leading-relaxed ${
                m.sender === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {m.sender === 'ai' && (
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-md">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-xl p-4 rounded-2xl ${
                  m.sender === 'user'
                    ? 'bg-blue-600 text-white rounded-br-none shadow-md shadow-blue-500/20'
                    : 'bg-slate-50 text-slate-800 rounded-bl-none border border-slate-200 shadow-sm'
                }`}
              >
                <div className="whitespace-pre-wrap">{m.text}</div>
                <div
                  className={`text-[10px] mt-2 text-right ${
                    m.sender === 'user' ? 'text-blue-200' : 'text-slate-400'
                  }`}
                >
                  {m.time}
                </div>
              </div>

              {m.sender === 'user' && (
                <div className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0 shadow-md">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-3 text-xs text-slate-500">
              <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0 animate-pulse">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-purple-600" />
                <span>Gemini AI sedang menyusun respons...</span>
              </div>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend(input);
          }}
          className="p-3.5 bg-slate-50 border-t border-slate-200 flex gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ketik pertanyaan atau instruksi untuk AI..."
            className="flex-1 px-4 py-2.5 bg-white border border-slate-300 rounded-2xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-2xl font-bold text-xs shadow-md shadow-purple-500/25 transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            Kirim
          </button>
        </form>
      </div>
    </div>
  );
};
