import React, { useState } from 'react';
import { GraduationCap, Plus, Edit2, Trash2, X } from 'lucide-react';
import { store } from '../../lib/store';
import { ClassRoom } from '../../types';

export const AdminClasses: React.FC = () => {
  const [classes, setClasses] = useState<ClassRoom[]>(store.getClasses());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [grade, setGrade] = useState<'VII' | 'VIII' | 'IX'>('VII');

  const handleOpenAdd = () => {
    setEditingId(null);
    setName('');
    setGrade('VII');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (c: ClassRoom) => {
    setEditingId(c.id);
    setName(c.name);
    setGrade(c.grade);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Hapus rombel/kelas ini? Siswa yang terkait akan terdampak.')) {
      store.deleteClass(id);
      setClasses(store.getClasses());
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editingId) {
      store.updateClass(editingId, { name, grade });
    } else {
      store.addClass({
        name,
        grade,
        schoolId: store.getSchool().id,
        status: 'active'
      });
    }

    setClasses(store.getClasses());
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">
            Kelola Kelas & Rombongan Belajar
          </h2>
          <p className="text-xs text-slate-500">
            Atur kelas SMP tingkat VII, VIII, dan IX untuk distribusi soal dan siswa
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-5 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 transition flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          + Tambah Kelas
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {classes.map((cls) => {
          const studentCount = store.getStudents(cls.id).length;
          return (
            <div
              key={cls.id}
              className="p-5 bg-white rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition flex items-center justify-between"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center font-black text-base shrink-0">
                  {cls.name}
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-sm">
                    Kelas {cls.name}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Tingkat {cls.grade} • {studentCount} Siswa
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleOpenEdit(cls)}
                  className="p-2 rounded-xl text-slate-600 hover:bg-amber-50 hover:text-amber-600 transition"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(cls.id)}
                  className="p-2 rounded-xl text-slate-600 hover:bg-rose-50 hover:text-rose-600 transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="font-bold text-base text-slate-900">
                {editingId ? 'Edit Kelas' : 'Tambah Kelas Baru'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Kelas (contoh: VII A, VIII B, IX C) *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="VII A"
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Tingkat Kelas *
                </label>
                <select
                  value={grade}
                  onChange={(e) => setGrade(e.target.value as any)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl text-slate-800"
                >
                  <option value="VII">Tingkat VII (Kelas 7)</option>
                  <option value="VIII">Tingkat VIII (Kelas 8)</option>
                  <option value="IX">Tingkat IX (Kelas 9)</option>
                </select>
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
                  Simpan Kelas
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
