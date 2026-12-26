export const initialMembers = [
  { id: 'MEM-001', name: 'Sokha Chan', email: 'sokha.chan@example.com', phone: '012-345-678', status: 'Active', joined: '2026-01-15', maxLoans: 3 },
  { id: 'MEM-002', name: 'Dara Pich', email: 'dara.pich@example.com', phone: '015-987-654', status: 'Active', joined: '2026-02-20', maxLoans: 3 },
  { id: 'MEM-003', name: 'Malis Keo', email: 'malis.keo@example.com', phone: '096-112-233', status: 'Suspended', joined: '2025-11-05', maxLoans: 3 },
  { id: 'MEM-004', name: 'Vanna Lim', email: 'vanna.lim@example.com', phone: '077-445-566', status: 'Active', joined: '2026-03-10', maxLoans: 3 },
];

export const initialBooks = [
  { id: 'BK-101', title: 'Clean Code', author: 'Robert C. Martin', category: 'Software Engineering', isbn: '978-0132350884', status: 'Available' },
  { id: 'BK-102', title: 'Database System Concepts', author: 'Abraham Silberschatz', category: 'Database', isbn: '978-0078022159', status: 'Borrowed' },
  { id: 'BK-103', title: 'Design Patterns', author: 'Erich Gamma', category: 'Software Engineering', isbn: '978-0201633610', status: 'Available' },
  { id: 'BK-104', title: 'Computer Networking', author: 'James F. Kurose', category: 'Networking', isbn: '978-0133594140', status: 'Borrowed' },
  { id: 'BK-105', title: 'Introduction to Algorithms', author: 'Thomas H. Cormen', category: 'Algorithms', isbn: '978-0262046305', status: 'Available' },
];

export const initialLoans = [
  { id: 'LN-501', memberId: 'MEM-001', memberName: 'Sokha Chan', bookId: 'BK-102', bookTitle: 'Database System Concepts', borrowDate: '2026-12-01', dueDate: '2026-12-15', status: 'Overdue' },
  { id: 'LN-502', memberId: 'MEM-002', memberName: 'Dara Pich', bookId: 'BK-104', bookTitle: 'Computer Networking', borrowDate: '2026-12-18', dueDate: '2027-01-01', status: 'Active' },
];

export const initialFines = [
  { id: 'FN-301', loanId: 'LN-501', memberId: 'MEM-001', memberName: 'Sokha Chan', reason: 'Overdue (11 days)', amount: 5.5, status: 'Unpaid', date: '2026-12-26' },
  { id: 'FN-302', loanId: 'LN-489', memberId: 'MEM-003', memberName: 'Malis Keo', reason: 'Damaged Cover', amount: 12.0, status: 'Paid', date: '2026-12-10' },
];
