// Synthetic examples for the admin preview. No record represents a real user or submission.
export const ADMIN_DEMO_USERS = [
  { id: 'u-1001', name: 'Aylin Məmmədova', email: 'aylin.demo@example.test', university: 'ADA', major: 'Computer Science', registeredAt: '2026-01-09' },
  { id: 'u-1002', name: 'Murad Əliyev', email: 'murad.demo@example.test', university: 'ASOIU', major: 'Petroleum Engineering', registeredAt: '2026-02-14' },
  { id: 'u-1003', name: 'Leyla Həsənova', email: 'leyla.demo@example.test', university: 'UNEC', major: 'Economics', registeredAt: '2026-03-03' },
  { id: 'u-1004', name: 'Rəşad Quliyev', email: 'rashad.demo@example.test', university: 'BSU', major: 'Mathematics', registeredAt: '2026-03-20' },
  { id: 'u-1005', name: 'Nigar İsmayılova', email: 'nigar.demo@example.test', university: 'ADA', major: 'Business Administration', registeredAt: '2026-04-05' },
  { id: 'u-1006', name: 'Kamal Hüseynov', email: 'kamal.demo@example.test', university: 'DIA', major: 'Public Administration', registeredAt: '2026-05-12' },
];

export const ADMIN_DEMO_MATERIALS = [
  { id: 'm-2001', title: 'Calculus I — Limits and Continuity', author: 'Aylin Məmmədova', university: 'ADA', subject: 'Mathematics', uploadedAt: '2026-06-10', category: 'Lecture Notes' },
  { id: 'm-2002', title: 'Python Functions: Practice Set', author: 'Murad Əliyev', university: 'ASOIU', subject: 'Programming', uploadedAt: '2026-06-13', category: 'Practice Exercises' },
  { id: 'm-2003', title: 'Introduction to Microeconomics', author: 'Leyla Həsənova', university: 'UNEC', subject: 'Economics', uploadedAt: '2026-06-15', category: 'Summaries' },
  { id: 'm-2004', title: 'Statistics Midterm Questions', author: 'Rəşad Quliyev', university: 'BSU', subject: 'Statistics', uploadedAt: '2026-06-18', category: 'Exam Questions' },
  { id: 'm-2005', title: 'Business Strategy Slides', author: 'Nigar İsmayılova', university: 'AZTU', subject: 'Business Management', uploadedAt: '2026-06-20', category: 'Presentations' },
];

export const ADMIN_DEMO_ACTIVITY = [
  { id: 'a1', type: 'material', text: 'A new material was submitted for review.', textAz: 'Yeni material yoxlanış üçün göndərildi.', date: '2026-06-20' },
  { id: 'a2', type: 'user', text: 'A new student joined the demo community.', textAz: 'Nümunə icmaya yeni tələbə qoşuldu.', date: '2026-06-19' },
  { id: 'a3', type: 'quiz', text: 'A demo quiz was added to the library.', textAz: 'Kitabxanaya nümunə test əlavə edildi.', date: '2026-06-17' },
  { id: 'a4', type: 'material', text: 'A material was approved in the demo queue.', textAz: 'Nümunə növbəsində material təsdiqləndi.', date: '2026-06-16' },
];
