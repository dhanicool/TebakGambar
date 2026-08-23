import { ExamResult } from '../types';

export function exportResultsToCSV(results: ExamResult[], filename = 'hasil-ujian-smp.csv') {
  const headers = [
    'No',
    'Nama Siswa',
    'Kelas',
    'Mata Pelajaran',
    'Jumlah Benar',
    'Jumlah Salah',
    'Nilai',
    'Batas Ketuntasan',
    'Status',
    'Waktu Submit'
  ];

  const rows = results.map((r, index) => [
    index + 1,
    `"${r.studentName.replace(/"/g, '""')}"`,
    `"${r.className}"`,
    `"${r.subjectName}"`,
    r.correctCount,
    r.wrongCount,
    r.score,
    r.passingGrade,
    `"${r.status}"`,
    `"${new Date(r.submittedAt).toLocaleString('id-ID')}"`
  ]);

  const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
  const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportResultsToJSON(results: ExamResult[], filename = 'hasil-ujian-smp.json') {
  const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
    JSON.stringify(results, null, 2)
  )}`;
  const link = document.createElement('a');
  link.setAttribute('href', jsonString);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
