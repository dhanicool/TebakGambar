import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  Sparkles,
  Lock,
  LogOut,
  Layers,
  FileText,
  Users,
  Settings,
  Award,
  BookOpen,
  School,
  Bot,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  Github,
  Cloud,
  Database,
  Eye,
  RefreshCw,
  Home
} from 'lucide-react';
import { store } from './lib/store';
import { Teacher } from './types';
import { StudentExamFlow } from './components/student/StudentExamFlow';
import { TeacherDashboard } from './components/teacher/TeacherDashboard';
import { TeacherBankSoal } from './components/teacher/TeacherBankSoal';
import { TeacherStudents } from './components/teacher/TeacherStudents';
import { TeacherExamConfig } from './components/teacher/TeacherExamConfig';
import { TeacherResults } from './components/teacher/TeacherResults';
import { TeacherAiAssistant } from './components/teacher/TeacherAiAssistant';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AdminSchoolIdentity } from './components/admin/AdminSchoolIdentity';
import { AdminClasses } from './components/admin/AdminClasses';
import { AdminSubjects } from './components/admin/AdminSubjects';
import { AdminTeachers } from './components/admin/AdminTeachers';
import { LoginModal } from './components/common/LoginModal';
import { DeploymentGuideModal } from './components/common/DeploymentGuideModal';

export default function App() {
  const [currentUser, setCurrentUser] = useState<{
    role: 'guest' | 'teacher' | 'admin';
    data: any;
  }>({ role: 'guest', data: null });

  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isDeployGuideOpen, setIsDeployGuideOpen] = useState(false);
  const [previewStudentMode, setPreviewStudentMode] = useState(false);

  const school = store.getSchool();

  // Handle Login success
  const handleLoginSuccess = (user: { role: 'admin' | 'teacher'; data: any }) => {
    setCurrentUser(user);
    setActiveTab('dashboard');
    setPreviewStudentMode(false);
  };

  // Handle Logout
  const handleLogout = () => {
    store.logout();
    setCurrentUser({ role: 'guest', data: null });
    setActiveTab('dashboard');
    setPreviewStudentMode(false);
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col font-sans selection:bg-blue-500 selection:text-white">
      {/* Top Main Navigation */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20">
            {/* Logo and School Name */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-lg shadow-blue-500/25 shrink-0">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-extrabold text-sm sm:text-base text-slate-900 tracking-tight leading-tight">
                    TEBAK GAMBAR ALAT & FUNGSINYA
                  </h1>
                  <span className="hidden sm:inline-flex px-2 py-0.5 text-[10px] font-bold rounded-full bg-blue-100 text-blue-800 border border-blue-200">
                    SMP • AI Ready
                  </span>
                </div>
                <p className="text-xs text-slate-500 font-medium">
                  {school.name} • T.A {school.academicYear}
                </p>
              </div>
            </div>

            {/* Top Right Action Controls */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* GitHub, Vercel & Firebase Deployment Guide Button (Required by User Prompt) */}
              <button
                onClick={() => setIsDeployGuideOpen(true)}
                className="px-3 sm:px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-sm transition flex items-center gap-1.5 cursor-pointer border border-slate-700"
                title="Panduan Koneksi GitHub, Vercel, dan Firebase"
              >
                <Cloud className="w-3.5 h-3.5 text-cyan-400" />
                <span className="hidden sm:inline">Panduan Deploy:</span>
                <span className="text-cyan-300">GitHub & Vercel</span>
              </button>

              {currentUser.role === 'guest' ? (
                <button
                  onClick={() => setIsLoginModalOpen(true)}
                  className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs rounded-xl shadow-md shadow-blue-500/20 transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5" />
                  Masuk Guru / Admin
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  {/* Student Mode Toggle for logged-in users */}
                  <button
                    onClick={() => setPreviewStudentMode(!previewStudentMode)}
                    className={`px-3 py-1.5 text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer ${
                      previewStudentMode
                        ? 'bg-blue-600 text-white shadow-md'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span className="hidden md:inline">Mode Siswa</span>
                  </button>

                  <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-slate-200">
                    <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs">
                      {currentUser.role === 'admin' ? 'A' : (currentUser.data?.name || 'G').charAt(0)}
                    </div>
                    <div className="text-left">
                      <div className="text-xs font-bold text-slate-900 leading-tight">
                        {currentUser.role === 'admin' ? 'Administrator' : currentUser.data?.name}
                      </div>
                      <div className="text-[10px] text-slate-500 flex items-center gap-1.5">
                        <span>{currentUser.role === 'admin' ? 'Super Admin' : 'Guru Mapel'}</span>
                        {currentUser.role === 'teacher' && currentUser.data && (
                          <span className="px-1.5 py-0.2 rounded bg-blue-100 text-blue-800 font-bold text-[9px]">
                            {store.getTeacherSubjectNames(currentUser.data)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={handleLogout}
                    className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                    title="Keluar / Logout"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Sub Navigation Bar for Teacher / Admin when NOT in student preview */}
          {currentUser.role !== 'guest' && !previewStudentMode && (
            <div className="flex items-center gap-2 overflow-x-auto py-2.5 border-t border-slate-100 no-scrollbar">
              {currentUser.role === 'teacher' && (
                <>
                  {[
                    { id: 'dashboard', label: 'Dashboard', icon: Home },
                    { id: 'bank-soal', label: 'Bank Soal 2D/3D', icon: FileText },
                    { id: 'students', label: 'Daftar Siswa', icon: Users },
                    { id: 'exam-config', label: 'Pengaturan Ujian', icon: Settings },
                    { id: 'results', label: 'Hasil & Nilai', icon: Award },
                    { id: 'ai-assistant', label: '✨ AI Assistant', icon: Sparkles }
                  ].map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition flex items-center gap-1.5 shrink-0 cursor-pointer ${
                          isActive
                            ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        {tab.label}
                      </button>
                    );
                  })}
                </>
              )}

              {currentUser.role === 'admin' && (
                <>
                  {[
                    { id: 'dashboard', label: 'Overview Admin', icon: Home },
                    { id: 'school', label: 'Identitas Sekolah', icon: School },
                    { id: 'classes', label: 'Kelola Kelas', icon: GraduationCap },
                    { id: 'subjects', label: 'Mata Pelajaran', icon: BookOpen },
                    { id: 'teachers', label: 'Akun Guru', icon: Users }
                  ].map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition flex items-center gap-1.5 shrink-0 cursor-pointer ${
                          isActive
                            ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
                            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        {tab.label}
                      </button>
                    );
                  })}
                </>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Main App Content Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Banner if in Preview Mode */}
        {previewStudentMode && (
          <div className="mb-6 p-4 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-blue-900 font-semibold">
              <Eye className="w-4 h-4 text-blue-600" />
              <span>Anda sedang dalam Mode Pratinjau Siswa (Tampilan Siswa Ujian).</span>
            </div>
            <button
              onClick={() => setPreviewStudentMode(false)}
              className="px-3 py-1 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700 transition cursor-pointer"
            >
              Kembali ke Dashboard
            </button>
          </div>
        )}

        {/* 1. GUEST / STUDENT VIEW OR PREVIEW MODE */}
        {(currentUser.role === 'guest' || previewStudentMode) && (
          <StudentExamFlow />
        )}

        {/* 2. TEACHER PORTAL VIEWS */}
        {currentUser.role === 'teacher' && !previewStudentMode && (
          <>
            {activeTab === 'dashboard' && (
              <TeacherDashboard
                teacher={currentUser.data}
                onNavigate={(tab) => setActiveTab(tab)}
              />
            )}
            {activeTab === 'bank-soal' && <TeacherBankSoal teacher={currentUser.data} />}
            {activeTab === 'students' && <TeacherStudents />}
            {activeTab === 'exam-config' && <TeacherExamConfig teacher={currentUser.data} />}
            {activeTab === 'results' && <TeacherResults teacher={currentUser.data} />}
            {activeTab === 'ai-assistant' && <TeacherAiAssistant teacher={currentUser.data} />}
          </>
        )}

        {/* 3. ADMIN PORTAL VIEWS */}
        {currentUser.role === 'admin' && !previewStudentMode && (
          <>
            {activeTab === 'dashboard' && (
              <AdminDashboard onNavigate={(tab) => setActiveTab(tab)} />
            )}
            {activeTab === 'school' && <AdminSchoolIdentity />}
            {activeTab === 'classes' && <AdminClasses />}
            {activeTab === 'subjects' && <AdminSubjects />}
            {activeTab === 'teachers' && <AdminTeachers />}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-auto py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <School className="w-4 h-4 text-blue-600" />
            <span>
              <strong>{school.name}</strong> • Aplikasi Pembelajaran & Evaluasi Tebak Gambar Alat SMP
            </span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsDeployGuideOpen(true)}
              className="text-blue-600 hover:underline flex items-center gap-1 font-semibold"
            >
              <Github className="w-3.5 h-3.5" />
              GitHub & Vercel Guide
            </button>
            <span>•</span>
            <span>Didukung Gemini AI & Firebase Real-time</span>
          </div>
        </div>
      </footer>

      {/* Login Modal */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />

      {/* Deployment & Firebase Guide Modal */}
      <DeploymentGuideModal
        isOpen={isDeployGuideOpen}
        onClose={() => setIsDeployGuideOpen(false)}
      />
    </div>
  );
}
