import {
  School,
  Teacher,
  ClassRoom,
  Student,
  Subject,
  Question,
  ExamConfig,
  ExamResult,
  ExamSession,
  AdminUser,
  UserRole
} from '../types';
import {
  INITIAL_SCHOOL,
  INITIAL_SUBJECTS,
  INITIAL_CLASSES,
  INITIAL_TEACHERS,
  INITIAL_STUDENTS,
  INITIAL_QUESTIONS,
  INITIAL_EXAMS,
  INITIAL_RESULTS
} from './initialData';

const STORAGE_KEYS = {
  SCHOOL: 'tebak_gambar_school_v1',
  SUBJECTS: 'tebak_gambar_subjects_v1',
  CLASSES: 'tebak_gambar_classes_v1',
  TEACHERS: 'tebak_gambar_teachers_v1',
  STUDENTS: 'tebak_gambar_students_v1',
  QUESTIONS: 'tebak_gambar_questions_v1',
  EXAMS: 'tebak_gambar_exams_v1',
  RESULTS: 'tebak_gambar_results_v1',
  ADMIN: 'tebak_gambar_admin_v1',
  AUTH: 'tebak_gambar_auth_session_v1',
  FIREBASE_CONFIG: 'tebak_gambar_firebase_config_v1'
};

export interface AuthSession {
  role: UserRole;
  user: Teacher | AdminUser | null;
  token?: string;
  loginAt: string;
}

export interface FirebaseConnectionConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  isLive: boolean;
}

class AppStore {
  private listeners: Set<() => void> = new Set();

  private school: School;
  private subjects: Subject[];
  private classes: ClassRoom[];
  private teachers: Teacher[];
  private students: Student[];
  private questions: Question[];
  private exams: ExamConfig[];
  private results: ExamResult[];
  private adminPasswordHash: string;
  private adminMustChangePassword: boolean;
  private currentAuth: AuthSession | null;
  private firebaseConfig: FirebaseConnectionConfig;

  constructor() {
    this.school = this.load(STORAGE_KEYS.SCHOOL, INITIAL_SCHOOL);
    this.subjects = this.load(STORAGE_KEYS.SUBJECTS, INITIAL_SUBJECTS);
    this.classes = this.load(STORAGE_KEYS.CLASSES, INITIAL_CLASSES);
    this.teachers = this.load(STORAGE_KEYS.TEACHERS, INITIAL_TEACHERS);
    this.students = this.load(STORAGE_KEYS.STUDENTS, INITIAL_STUDENTS);
    this.questions = this.load(STORAGE_KEYS.QUESTIONS, INITIAL_QUESTIONS);
    this.exams = this.load(STORAGE_KEYS.EXAMS, INITIAL_EXAMS);
    this.results = this.load(STORAGE_KEYS.RESULTS, INITIAL_RESULTS);

    const storedAdmin = this.load(STORAGE_KEYS.ADMIN, {
      passwordHash: 'Admin123',
      mustChangePassword: true
    });
    this.adminPasswordHash = storedAdmin.passwordHash;
    this.adminMustChangePassword = storedAdmin.mustChangePassword;

    this.currentAuth = this.load(STORAGE_KEYS.AUTH, null);
    this.firebaseConfig = this.load(STORAGE_KEYS.FIREBASE_CONFIG, {
      apiKey: '',
      authDomain: 'smp-tebakgambar.firebaseapp.com',
      projectId: 'smp-tebakgambar-2026',
      storageBucket: 'smp-tebakgambar.appspot.com',
      messagingSenderId: '870437888739',
      appId: '1:870437888739:web:a9812f8a927c',
      isLive: false
    });
  }

  private load<T>(key: string, fallback: T): T {
    try {
      const data = localStorage.getItem(key);
      if (!data) return fallback;
      return JSON.parse(data);
    } catch {
      return fallback;
    }
  }

  private save(key: string, val: unknown) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {
      console.warn('Storage save failed:', e);
    }
  }

  private notify() {
    this.listeners.forEach((cb) => cb());
  }

  subscribe(listener: () => void) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  // Getters
  getSchool() {
    return this.school;
  }
  getSubjects() {
    return this.subjects.filter((s) => s.status === 'active');
  }
  getAllSubjects() {
    return this.subjects;
  }
  getClasses() {
    return this.classes.filter((c) => c.status === 'active');
  }
  getAllClasses() {
    return this.classes;
  }
  getTeachers() {
    return this.teachers;
  }
  getStudents(classId?: string) {
    if (!classId) return this.students;
    return this.students.filter((s) => s.classId === classId && s.status === 'active');
  }
  getAllStudents() {
    return this.students;
  }
  getQuestions(subjectId?: string, classId?: string) {
    return this.questions.filter((q) => {
      if (q.status !== 'active') return false;
      if (subjectId && q.subjectId !== subjectId) return false;
      if (classId && q.classId !== classId) return false;
      return true;
    });
  }
  getAllQuestions() {
    return this.questions;
  }
  getTeacherSubjectIds(teacher?: Teacher): string[] {
    if (!teacher) return [];
    if (teacher.subjectIds && teacher.subjectIds.length > 0) {
      return teacher.subjectIds;
    }
    if (teacher.subjectId) {
      return [teacher.subjectId];
    }
    return [];
  }
  getTeacherSubjectNames(teacher?: Teacher): string {
    if (!teacher) return '';
    const subjectIds = this.getTeacherSubjectIds(teacher);
    if (subjectIds.length === 0) return 'Semua Mapel';
    const names = this.subjects
      .filter((s) => subjectIds.includes(s.id))
      .map((s) => s.name);
    return names.join(', ') || 'Mapel Khusus';
  }
  getQuestionsForTeacher(teacher?: Teacher): Question[] {
    if (!teacher) return this.questions;
    const subjectIds = this.getTeacherSubjectIds(teacher);
    if (subjectIds.length === 0) return this.questions;
    return this.questions.filter((q) => subjectIds.includes(q.subjectId));
  }
  canTeacherAccessQuestion(teacher: Teacher | undefined, question: Question): boolean {
    if (!teacher) return true;
    const subjectIds = this.getTeacherSubjectIds(teacher);
    if (subjectIds.length === 0) return true;
    return subjectIds.includes(question.subjectId);
  }
  getExams() {
    return this.exams;
  }
  getResults() {
    return this.results;
  }
  getAuth() {
    return this.currentAuth;
  }
  getFirebaseConfig() {
    return this.firebaseConfig;
  }

  // School Update
  updateSchool(data: Partial<School>) {
    this.school = {
      ...this.school,
      ...data,
      updatedAt: new Date().toISOString()
    };
    this.save(STORAGE_KEYS.SCHOOL, this.school);
    this.notify();
  }

  // Questions CRUD
  addQuestion(q: Omit<Question, 'id' | 'createdAt' | 'updatedAt'>): Question {
    const newQ: Question = {
      ...q,
      id: `q-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.questions = [newQ, ...this.questions];
    this.save(STORAGE_KEYS.QUESTIONS, this.questions);
    this.notify();
    return newQ;
  }

  updateQuestion(id: string, data: Partial<Question>) {
    this.questions = this.questions.map((q) =>
      q.id === id
        ? {
            ...q,
            ...data,
            updatedAt: new Date().toISOString()
          }
        : q
    );
    this.save(STORAGE_KEYS.QUESTIONS, this.questions);
    this.notify();
  }

  deleteQuestion(id: string) {
    this.questions = this.questions.filter((q) => q.id !== id);
    this.save(STORAGE_KEYS.QUESTIONS, this.questions);
    this.notify();
  }

  // Students CRUD
  addStudent(data: Omit<Student, 'id' | 'createdAt' | 'updatedAt'>): Student {
    const newStudent: Student = {
      ...data,
      id: `std-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.students = [...this.students, newStudent];
    this.save(STORAGE_KEYS.STUDENTS, this.students);
    this.notify();
    return newStudent;
  }

  updateStudent(id: string, data: Partial<Student>) {
    this.students = this.students.map((s) =>
      s.id === id ? { ...s, ...data, updatedAt: new Date().toISOString() } : s
    );
    this.save(STORAGE_KEYS.STUDENTS, this.students);
    this.notify();
  }

  deleteStudent(id: string) {
    this.students = this.students.filter((s) => s.id !== id);
    this.save(STORAGE_KEYS.STUDENTS, this.students);
    this.notify();
  }

  // Classes CRUD
  addClass(data: Omit<ClassRoom, 'id' | 'createdAt'>): ClassRoom {
    const newClass: ClassRoom = {
      ...data,
      id: `cls-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    this.classes = [...this.classes, newClass];
    this.save(STORAGE_KEYS.CLASSES, this.classes);
    this.notify();
    return newClass;
  }

  updateClass(id: string, data: Partial<ClassRoom>) {
    this.classes = this.classes.map((c) => (c.id === id ? { ...c, ...data } : c));
    this.save(STORAGE_KEYS.CLASSES, this.classes);
    this.notify();
  }

  deleteClass(id: string) {
    this.classes = this.classes.filter((c) => c.id !== id);
    this.save(STORAGE_KEYS.CLASSES, this.classes);
    this.notify();
  }

  // Teachers CRUD
  addTeacher(data: Omit<Teacher, 'id' | 'createdAt' | 'updatedAt'>): Teacher {
    const newTeacher: Teacher = {
      ...data,
      id: `tea-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.teachers = [...this.teachers, newTeacher];
    this.save(STORAGE_KEYS.TEACHERS, this.teachers);
    this.notify();
    return newTeacher;
  }

  updateTeacher(id: string, data: Partial<Teacher>) {
    this.teachers = this.teachers.map((t) =>
      t.id === id ? { ...t, ...data, updatedAt: new Date().toISOString() } : t
    );
    this.save(STORAGE_KEYS.TEACHERS, this.teachers);
    this.notify();
  }

  deleteTeacher(id: string) {
    this.teachers = this.teachers.filter((t) => t.id !== id);
    this.save(STORAGE_KEYS.TEACHERS, this.teachers);
    this.notify();
  }

  // Subjects CRUD
  addSubject(data: Omit<Subject, 'id' | 'createdAt'>): Subject {
    const newSub: Subject = {
      ...data,
      id: `sub-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    this.subjects = [...this.subjects, newSub];
    this.save(STORAGE_KEYS.SUBJECTS, this.subjects);
    this.notify();
    return newSub;
  }

  updateSubject(id: string, data: Partial<Subject>) {
    this.subjects = this.subjects.map((s) => (s.id === id ? { ...s, ...data } : s));
    this.save(STORAGE_KEYS.SUBJECTS, this.subjects);
    this.notify();
  }

  deleteSubject(id: string) {
    this.subjects = this.subjects.filter((s) => s.id !== id);
    this.save(STORAGE_KEYS.SUBJECTS, this.subjects);
    this.notify();
  }

  // Exam Configs CRUD
  addExam(data: Omit<ExamConfig, 'id' | 'createdAt'>): ExamConfig {
    const newExam: ExamConfig = {
      ...data,
      id: `ex-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    this.exams = [newExam, ...this.exams];
    this.save(STORAGE_KEYS.EXAMS, this.exams);
    this.notify();
    return newExam;
  }

  updateExam(id: string, data: Partial<ExamConfig>) {
    this.exams = this.exams.map((e) => (e.id === id ? { ...e, ...data } : e));
    this.save(STORAGE_KEYS.EXAMS, this.exams);
    this.notify();
  }

  deleteExam(id: string) {
    this.exams = this.exams.filter((e) => e.id !== id);
    this.save(STORAGE_KEYS.EXAMS, this.exams);
    this.notify();
  }

  // Exam Results
  saveResult(result: Omit<ExamResult, 'id' | 'submittedAt'>): ExamResult {
    const newRes: ExamResult = {
      ...result,
      id: `res-${Date.now()}`,
      submittedAt: new Date().toISOString()
    };
    this.results = [newRes, ...this.results];
    this.save(STORAGE_KEYS.RESULTS, this.results);
    this.notify();
    return newRes;
  }

  deleteResult(id: string) {
    this.results = this.results.filter((r) => r.id !== id);
    this.save(STORAGE_KEYS.RESULTS, this.results);
    this.notify();
  }

  // Password Policy validation
  validatePassword(password: string): { valid: boolean; message: string } {
    if (password.length < 8) {
      return { valid: false, message: 'Password minimal 8 karakter.' };
    }
    if (!/[A-Z]/.test(password)) {
      return { valid: false, message: 'Password harus mengandung minimal 1 huruf besar (A-Z).' };
    }
    if (!/[a-z]/.test(password)) {
      return { valid: false, message: 'Password harus mengandung minimal 1 huruf kecil (a-z).' };
    }
    if (!/[0-9]/.test(password)) {
      return { valid: false, message: 'Password harus mengandung minimal 1 angka (0-9).' };
    }
    if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password)) {
      return { valid: false, message: 'Password harus mengandung minimal 1 karakter khusus (contoh: @, #, !, $).' };
    }
    const banned = ['12345678', 'password', 'admin123', 'Admin123', 'guru1234'];
    if (banned.includes(password.trim())) {
      return { valid: false, message: 'Password terlalu umum dan mudah ditebak.' };
    }
    return { valid: true, message: 'Password kuat dan memenuhi standar keamanan.' };
  }

  login(role: 'admin' | 'teacher', username: string, password?: string): { success: boolean; user?: any; message?: string } {
    if (role === 'admin') {
      const res = this.loginAdmin(password || '');
      if (res.success) {
        return {
          success: true,
          user: {
            username: 'admin',
            role: 'admin',
            name: 'Administrator Sekolah',
            mustChangePassword: res.mustChangePassword
          }
        };
      }
      return { success: false, message: res.message || 'Password admin salah.' };
    } else {
      const teacher = this.teachers.find(
        (t) => t.username.toLowerCase() === username.toLowerCase().trim() && t.status === 'active'
      );
      if (!teacher) {
        return { success: false, message: 'Akun guru tidak ditemukan atau nonaktif.' };
      }
      const res = this.loginTeacher(username);
      if (res.success) {
        return { success: true, user: teacher };
      }
      return { success: false, message: res.message || 'Login guru gagal.' };
    }
  }

  // Authentication & Password management
  loginAdmin(password: string): { success: boolean; mustChangePassword?: boolean; message?: string } {
    if (password === this.adminPasswordHash) {
      const auth: AuthSession = {
        role: 'admin',
        user: {
          username: 'admin',
          role: 'admin',
          name: 'Administrator Sekolah',
          mustChangePassword: this.adminMustChangePassword
        },
        token: `adm-token-${Date.now()}`,
        loginAt: new Date().toISOString()
      };
      this.currentAuth = auth;
      this.save(STORAGE_KEYS.AUTH, auth);
      this.notify();
      return {
        success: true,
        mustChangePassword: this.adminMustChangePassword
      };
    }
    return { success: false, message: 'Password admin tidak sesuai.' };
  }

  setAdminNewPassword(newPass: string): { success: boolean; message: string } {
    const val = this.validatePassword(newPass);
    if (!val.valid) {
      return { success: false, message: val.message };
    }
    this.adminPasswordHash = newPass;
    this.adminMustChangePassword = false;
    this.save(STORAGE_KEYS.ADMIN, {
      passwordHash: this.adminPasswordHash,
      mustChangePassword: false
    });
    if (this.currentAuth?.role === 'admin') {
      (this.currentAuth.user as AdminUser).mustChangePassword = false;
      this.save(STORAGE_KEYS.AUTH, this.currentAuth);
    }
    this.notify();
    return { success: true, message: 'Password admin berhasil diperbarui!' };
  }

  loginTeacher(username: string): { success: boolean; message?: string } {
    const teacher = this.teachers.find(
      (t) => t.username.toLowerCase() === username.toLowerCase().trim() && t.status === 'active'
    );
    if (teacher) {
      const auth: AuthSession = {
        role: 'teacher',
        user: teacher,
        token: `tea-token-${Date.now()}`,
        loginAt: new Date().toISOString()
      };
      this.currentAuth = auth;
      this.save(STORAGE_KEYS.AUTH, auth);
      this.notify();
      return { success: true };
    }
    return { success: false, message: 'Akun guru tidak ditemukan atau nonaktif.' };
  }

  logout() {
    this.currentAuth = null;
    localStorage.removeItem(STORAGE_KEYS.AUTH);
    this.notify();
  }

  updateFirebaseConfig(config: Partial<FirebaseConnectionConfig>) {
    this.firebaseConfig = { ...this.firebaseConfig, ...config };
    this.save(STORAGE_KEYS.FIREBASE_CONFIG, this.firebaseConfig);
    this.notify();
  }

  // Quiz Engine: 10 random questions from bank soal
  prepareExamSession(
    classId: string,
    subjectId: string
  ): {
    success: boolean;
    message?: string;
    questions?: {
      id: string;
      imageUrl: string;
      imageType: '2D' | '3D';
      toolName: string;
      function: string;
      questionType: 'guess_name' | 'guess_function';
      prompt: string;
      options: { key: string; text: string }[];
    }[];
    examConfig?: ExamConfig;
    examSession?: ExamSession;
  } {
    // Check available active questions for this subject
    let eligible = this.questions.filter(
      (q) => q.status === 'active' && q.subjectId === subjectId
    );

    // If subject has specific class questions, prefer them, or fallback to subject questions
    const classSpecific = eligible.filter((q) => q.classId === classId);
    if (classSpecific.length >= 10) {
      eligible = classSpecific;
    }

    if (eligible.length < 10) {
      return {
        success: false,
        message: `Ujian belum dapat dimulai. Bank soal tersedia: ${eligible.length} soal. Minimal diperlukan: 10 soal aktif.`
      };
    }

    // Shuffle and pick 10 unique
    const shuffled = [...eligible].sort(() => Math.random() - 0.5).slice(0, 10);

    const examConfig = this.exams.find(
      (e) => e.subjectId === subjectId && e.classId === classId && e.status === 'active'
    ) || {
      id: `ex-dyn-${Date.now()}`,
      title: `Ujian ${this.subjects.find((s) => s.id === subjectId)?.name || 'Mata Pelajaran'}`,
      subjectId,
      classId,
      createdBy: 'system',
      questionCount: 10,
      randomQuestion: true,
      randomOption: true,
      showScore: true,
      passingGrade: 75,
      status: 'active',
      createdAt: new Date().toISOString()
    };

    // Prepare randomized options
    const formattedQuestions = shuffled.map((q) => {
      const rawOptions = [
        { key: 'A', text: q.optionA },
        { key: 'B', text: q.optionB },
        { key: 'C', text: q.optionC },
        { key: 'D', text: q.optionD }
      ];

      // Shuffle options if randomOption is true
      const options = examConfig.randomOption
        ? [...rawOptions].sort(() => Math.random() - 0.5)
        : rawOptions;

      let prompt = q.prompt;
      if (!prompt) {
        prompt =
          q.questionType === 'guess_name'
            ? 'Nama alat pada gambar tersebut adalah...'
            : 'Apakah fungsi utama alat pada gambar tersebut?';
      }

      return {
        id: q.id,
        imageUrl: q.imageUrl,
        imageType: q.imageType,
        toolName: q.toolName,
        function: q.function,
        questionType: q.questionType,
        prompt,
        options
      };
    });

    return {
      success: true,
      questions: formattedQuestions,
      examConfig
    };
  }

  // Server/Local evaluation of submitted answers
  evaluateExam(
    sessionQuestions: { id: string }[],
    answers: Record<string, string>, // questionId -> selectedOptionText
    examConfig: ExamConfig,
    student: Student,
    subject: Subject,
    classRoom: ClassRoom
  ): ExamResult {
    let correctCount = 0;
    const details = sessionQuestions.map((sq) => {
      const q = this.questions.find((item) => item.id === sq.id);
      if (!q) {
        return {
          questionId: sq.id,
          toolName: 'Alat',
          imageUrl: '',
          imageType: '2D' as const,
          questionType: 'guess_name' as const,
          selectedOption: '-',
          selectedText: answers[sq.id] || 'Tidak dijawab',
          correctOption: 'A',
          correctText: '-',
          isCorrect: false,
          functionDesc: ''
        };
      }

      const correctOptionMap: Record<string, string> = {
        A: q.optionA,
        B: q.optionB,
        C: q.optionC,
        D: q.optionD
      };

      const correctText = correctOptionMap[q.correctAnswer] || q.optionA;
      const selectedText = answers[q.id] || '';
      const isCorrect = selectedText.trim().toLowerCase() === correctText.trim().toLowerCase();

      if (isCorrect) {
        correctCount++;
      }

      return {
        questionId: q.id,
        toolName: q.toolName,
        imageUrl: q.imageUrl,
        imageType: q.imageType,
        questionType: q.questionType,
        selectedOption: answers[q.id] || '-',
        selectedText: selectedText || '(Belum dijawab)',
        correctOption: q.correctAnswer,
        correctText,
        isCorrect,
        functionDesc: q.function
      };
    });

    const total = sessionQuestions.length || 10;
    const score = Math.round((correctCount / total) * 100);
    const wrongCount = total - correctCount;
    const status = score >= (examConfig.passingGrade || 75) ? ('Tuntas' as const) : ('Belum Tuntas' as const);

    const result: ExamResult = {
      id: `res-${Date.now()}`,
      examId: examConfig.id,
      sessionId: `sess-${Date.now()}`,
      studentId: student.id,
      studentName: student.name,
      classId: classRoom.id,
      className: classRoom.name,
      subjectId: subject.id,
      subjectName: subject.name,
      correctCount,
      wrongCount,
      score,
      passingGrade: examConfig.passingGrade || 75,
      status,
      showToStudent: examConfig.showScore,
      submittedAt: new Date().toISOString(),
      details
    };

    this.saveResult(result);
    return result;
  }

  // Reset to factory sample data
  resetFactoryData() {
    this.school = INITIAL_SCHOOL;
    this.subjects = INITIAL_SUBJECTS;
    this.classes = INITIAL_CLASSES;
    this.teachers = INITIAL_TEACHERS;
    this.students = INITIAL_STUDENTS;
    this.questions = INITIAL_QUESTIONS;
    this.exams = INITIAL_EXAMS;
    this.results = INITIAL_RESULTS;
    this.adminPasswordHash = 'Admin123';
    this.adminMustChangePassword = true;

    this.save(STORAGE_KEYS.SCHOOL, this.school);
    this.save(STORAGE_KEYS.SUBJECTS, this.subjects);
    this.save(STORAGE_KEYS.CLASSES, this.classes);
    this.save(STORAGE_KEYS.TEACHERS, this.teachers);
    this.save(STORAGE_KEYS.STUDENTS, this.students);
    this.save(STORAGE_KEYS.QUESTIONS, this.questions);
    this.save(STORAGE_KEYS.EXAMS, this.exams);
    this.save(STORAGE_KEYS.RESULTS, this.results);
    this.save(STORAGE_KEYS.ADMIN, { passwordHash: 'Admin123', mustChangePassword: true });
    this.notify();
  }
}

export const store = new AppStore();
