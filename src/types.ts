export type UserRole = 'student' | 'teacher' | 'admin';

export interface School {
  id: string;
  name: string;
  npsn: string;
  address: string;
  logoUrl: string;
  appName: string;
  primaryColor: string;
  principalName?: string;
  academicYear?: string;
  createdAt: string;
  updatedAt: string;
}

export type SchoolProfile = School;

export interface Teacher {
  id: string;
  name: string;
  nip?: string;
  username: string;
  password?: string;
  email: string;
  subjectId?: string;
  subjectIds: string[];
  role: 'teacher';
  status: 'active' | 'inactive';
  passwordHash?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ClassRoom {
  id: string;
  name: string;
  grade: 'VII' | 'VIII' | 'IX';
  schoolId: string;
  homeroomTeacher?: string;
  status: 'active' | 'inactive';
  createdAt: string;
}

export interface Student {
  id: string;
  name: string;
  nis: string;
  classId: string;
  schoolId: string;
  status: 'active' | 'inactive';
  pin?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  icon?: string;
  teacherIds: string[];
  schoolId: string;
  status: 'active' | 'inactive';
  createdAt: string;
}

export interface Question {
  id: string;
  subjectId: string;
  classId: string;
  imageUrl: string;
  imageType: '2D' | '3D';
  toolName: string;
  function: string;
  questionType: 'guess_name' | 'guess_function';
  prompt?: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctAnswer: 'A' | 'B' | 'C' | 'D';
  createdBy: string;
  status: 'active' | 'inactive';
  createdAt: string;
  updatedAt: string;
}

export interface ExamConfig {
  id: string;
  title: string;
  subjectId: string;
  classId: string;
  createdBy: string;
  questionCount: number;
  randomQuestion: boolean;
  randomOption: boolean;
  showScore: boolean;
  passingGrade: number;
  status: 'active' | 'inactive';
  startAt?: string;
  endAt?: string;
  createdAt: string;
}

export interface ExamSession {
  sessionId: string;
  examId: string;
  studentId: string;
  studentName: string;
  classId: string;
  className: string;
  subjectId: string;
  subjectName: string;
  questionIds: string[];
  answers: Record<string, string>; // questionId -> selectedOption
  startedAt: string;
  finishedAt?: string;
  status: 'in_progress' | 'submitted';
}

export interface ExamResultDetail {
  questionId: string;
  toolName: string;
  imageUrl: string;
  imageType: '2D' | '3D';
  questionType: 'guess_name' | 'guess_function';
  selectedOption: string;
  selectedText: string;
  correctOption: string;
  correctText: string;
  isCorrect: boolean;
  functionDesc: string;
}

export interface ExamResult {
  id: string;
  examId: string;
  sessionId: string;
  studentId: string;
  studentName: string;
  classId: string;
  className: string;
  subjectId: string;
  subjectName: string;
  correctCount: number;
  wrongCount: number;
  score: number;
  passingGrade: number;
  status: 'Tuntas' | 'Belum Tuntas';
  showToStudent: boolean;
  submittedAt: string;
  details?: ExamResultDetail[];
}

export interface AdminUser {
  username: string;
  role: 'admin';
  name: string;
  mustChangePassword?: boolean;
}
