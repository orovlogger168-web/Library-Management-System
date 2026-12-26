import React, { useState } from 'react';
import {
  BookOpen,
  Users,
  ArrowLeftRight,
  DollarSign,
  BarChart3,
  Plus,
  Search,
  CheckCircle2,
  AlertCircle,
  Bell,
  CreditCard,
  Trash2,
  Library,
  ShieldCheck,
} from 'lucide-react';
import { initialMembers, initialBooks, initialLoans, initialFines } from './data/mockData';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [role, setRole] = useState('Librarian'); // Admin | Librarian | Member
  const [members, setMembers] = useState(initialMembers);
  const [books, setBooks] = useState(initialBooks);
  const [loans, setLoans] = useState(initialLoans);
  const [fines, setFines] = useState(initialFines);
  const [toast, setToast] = useState(null);

  // Forms & Search states
  const [bookSearch, setBookSearch] = useState('');
  const [newMember, setNewMember] = useState({ name: '', email: '', phone: '' });
  const [newBook, setNewBook] = useState({ title: '', author: '', category: 'Software Engineering', isbn: '' });
  const [borrowForm, setBorrowForm] = useState({ memberId: 'MEM-001', bookId: 'BK-101', dueDate: '2027-01-09' });
  const [selectedCard, setSelectedCard] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // --- 1.0 Member Management ---
  const handleAddMember = (e) => {
    e.preventDefault();
    if (!newMember.name || !newMember.email) return;
    const id = `MEM-00${members.length + 1}`;
    const created = {
      id,
      ...newMember,
      status: 'Active',
      joined: new Date().toISOString().slice(0, 10),
      maxLoans: 3,
    };
    setMembers([created, ...members]);
    setNewMember({ name: '', email: '', phone: '' });
    showToast(`Member ${created.name} (${id}) registered!`);
  };

  const toggleMemberStatus = (id) => {
    setMembers(members.map((m) => (m.id === id ? { ...m, status: m.status === 'Active' ? 'Suspended' : 'Active' } : m)));
    showToast(`Updated status for ${id}`);
  };

  // --- 2.0 Book & Catalog Management ---
  const handleAddBook = (e) => {
    e.preventDefault();
    if (!newBook.title || !newBook.author) return;
    const id = `BK-${101 + books.length}`;
    setBooks([{ id, ...newBook, status: 'Available' }, ...books]);
    setNewBook({ title: '', author: '', category: 'Software Engineering', isbn: '' });
    showToast(`Added "${newBook.title}" to catalog!`);
  };

  const handleDeleteBook = (id) => {
    setBooks(books.filter((b) => b.id !== id));
    showToast(`Removed book ${id}`, 'info');
  };

  // --- 3.0 Book Borrowing & Returning ---
  const handleIssueBook = (e) => {
    e.preventDefault();
    const member = members.find((m) => m.id === borrowForm.memberId);
    const book = books.find((b) => b.id === borrowForm.bookId);

    if (!member || member.status !== 'Active') {
      showToast('Member is not eligible (Suspended or invalid).', 'error');
      return;
    }
    if (!book || book.status !== 'Available') {
      showToast('Book is currently not available.', 'error');
      return;
    }

    const loanId = `LN-${501 + loans.length}`;
    const newLoan = {
      id: loanId,
      memberId: member.id,
      memberName: member.name,
      bookId: book.id,
      bookTitle: book.title,
      borrowDate: new Date().toISOString().slice(0, 10),
      dueDate: borrowForm.dueDate,
      status: 'Active',
    };

    setLoans([newLoan, ...loans]);
    setBooks(books.map((b) => (b.id === book.id ? { ...b, status: 'Borrowed' } : b)));
    showToast(`Issued "${book.title}" to ${member.name} (${loanId})`);
  };

  const handleReturnBook = (loan, isOverdue = false) => {
    setLoans(loans.map((l) => (l.id === loan.id ? { ...l, status: 'Returned' } : l)));
    setBooks(books.map((b) => (b.id === loan.bookId ? { ...b, status: 'Available' } : b)));

    if (isOverdue || loan.status === 'Overdue') {
      const fineId = `FN-${301 + fines.length}`;
      const newFine = {
        id: fineId,
        loanId: loan.id,
        memberId: loan.memberId,
        memberName: loan.memberName,
        reason: 'Overdue Return',
        amount: 5.0,
        status: 'Unpaid',
        date: new Date().toISOString().slice(0, 10),
      };
      setFines([newFine, ...fines]);
      showToast(`Book returned. Overdue fine ${fineId} ($5.00) generated!`, 'error');
    } else {
      showToast(`Book "${loan.bookTitle}" returned successfully.`);
    }
  };

  // --- 4.0 Fine & Payment Management ---
  const handlePayFine = (fineId) => {
    setFines(fines.map((f) => (f.id === fineId ? { ...f, status: 'Paid' } : f)));
    showToast(`Payment recorded for ${fineId}. Receipt issued!`);
  };

  // --- Computed Stats ---
  const availableBooks = books.filter((b) => b.status === 'Available').length;
  const activeLoans = loans.filter((l) => l.status !== 'Returned').length;
  const totalRevenue = fines.filter((f) => f.status === 'Paid').reduce((acc, f) => acc + f.amount, 0);
  const unpaidFines = fines.filter((f) => f.status === 'Unpaid').reduce((acc, f) => acc + f.amount, 0);

  const navItems = [
    { id: 'dashboard', label: 'Overview', icon: BarChart3 },
    { id: 'members', label: '1.0 Member Mgmt', icon: Users },
    { id: 'books', label: '2.0 Book Catalog', icon: BookOpen },
    { id: 'borrow', label: '3.0 Borrow & Return', icon: ArrowLeftRight },
    { id: 'fines', label: '4.0 Fine & Payment', icon: DollarSign },
    { id: 'reports', label: '5.0 Reports & Alerts', icon: Bell },
  ];

  const filteredBooks = books.filter(
    (b) =>
      b.title.toLowerCase().includes(bookSearch.toLowerCase()) ||
      b.author.toLowerCase().includes(bookSearch.toLowerCase()) ||
      b.category.toLowerCase().includes(bookSearch.toLowerCase())
  );

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-800">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-slate-100 flex flex-col shrink-0">
        <div className="p-5 border-b border-slate-800 flex items-center gap-3">
          <div className="p-2 bg-indigo-600 rounded-lg">
            <Library className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-base leading-tight">Library MS</h1>
            <p className="text-xs text-slate-400">DFD Demo System</p>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                  active ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <label className="text-xs text-slate-400 block mb-1.5">Active External Entity (Role)</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full bg-slate-800 text-slate-100 text-sm rounded-lg px-3 py-2 border border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="Admin">Admin</option>
            <option value="Librarian">Librarian</option>
            <option value="Member">Member</option>
          </select>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-800">
            {navItems.find((n) => n.id === activeTab)?.label}
          </h2>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-200">
              <ShieldCheck className="w-3.5 h-3.5" />
              Role: {role}
            </span>
          </div>
        </header>

        {/* Toast Notification */}
        {toast && (
          <div
            className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-lg shadow-lg text-sm font-medium text-white flex items-center gap-2 ${
              toast.type === 'error' ? 'bg-rose-600' : 'bg-emerald-600'
            }`}
          >
            {toast.type === 'error' ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
            {toast.message}
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-6">
          {/* OVERVIEW DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard title="Total Members" value={members.length} sub="D1: Members DB" color="indigo" />
                <StatCard title="Available Books" value={`${availableBooks} / ${books.length}`} sub="D2: Books DB" color="emerald" />
                <StatCard title="Active Loans" value={activeLoans} sub="D3: Loans DB" color="amber" />
                <StatCard title="Fines Collected" value={`$${totalRevenue.toFixed(2)}`} sub={`$${unpaidFines.toFixed(2)} unpaid`} color="rose" />
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-5">
                <h3 className="font-semibold text-slate-800 mb-3">Recent Borrowing Activity</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-500 uppercase text-xs">
                      <tr>
                        <th className="px-4 py-3">Loan ID</th>
                        <th className="px-4 py-3">Member</th>
                        <th className="px-4 py-3">Book</th>
                        <th className="px-4 py-3">Due Date</th>
                        <th className="px-4 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {loans.map((l) => (
                        <tr key={l.id}>
                          <td className="px-4 py-3 font-mono text-xs">{l.id}</td>
                          <td className="px-4 py-3 font-medium">{l.memberName}</td>
                          <td className="px-4 py-3">{l.bookTitle}</td>
                          <td className="px-4 py-3">{l.dueDate}</td>
                          <td className="px-4 py-3">
                            <StatusBadge status={l.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 1.0 MEMBER MANAGEMENT */}
          {activeTab === 'members' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <form onSubmit={handleAddMember} className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 h-fit">
                <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                  <Plus className="w-4 h-4 text-indigo-600" /> Register New Member
                </h3>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Full Name</label>
                  <input
                    required
                    value={newMember.name}
                    onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                    placeholder="e.g. Rithy Sok"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Email</label>
                  <input
                    required
                    type="email"
                    value={newMember.email}
                    onChange={(e) => setNewMember({ ...newMember, email: e.target.value })}
                    placeholder="rithy@example.com"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Phone</label>
                  <input
                    value={newMember.phone}
                    onChange={(e) => setNewMember({ ...newMember, phone: e.target.value })}
                    placeholder="012-000-111"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                  />
                </div>
                <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 rounded-lg text-sm">
                  Register & Issue Card
                </button>
              </form>

              <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5">
                <h3 className="font-semibold text-slate-800 mb-4">Members Directory (D1: Members DB)</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-500 uppercase text-xs">
                      <tr>
                        <th className="px-4 py-3">ID</th>
                        <th className="px-4 py-3">Name</th>
                        <th className="px-4 py-3">Contact</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {members.map((m) => (
                        <tr key={m.id}>
                          <td className="px-4 py-3 font-mono text-xs">{m.id}</td>
                          <td className="px-4 py-3 font-medium">{m.name}</td>
                          <td className="px-4 py-3 text-xs text-slate-500">
                            <div>{m.email}</div>
                            <div>{m.phone}</div>
                          </td>
                          <td className="px-4 py-3">
                            <StatusBadge status={m.status} />
                          </td>
                          <td className="px-4 py-3 flex items-center gap-2">
                            <button
                              onClick={() => setSelectedCard(m)}
                              className="text-xs px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded hover:bg-indigo-100 flex items-center gap-1"
                            >
                              <CreditCard className="w-3.5 h-3.5" /> Card
                            </button>
                            <button
                              onClick={() => toggleMemberStatus(m.id)}
                              className="text-xs px-2.5 py-1 bg-slate-100 text-slate-700 rounded hover:bg-slate-200"
                            >
                              Toggle
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 2.0 BOOK & CATALOG MANAGEMENT */}
          {activeTab === 'books' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <form onSubmit={handleAddBook} className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 h-fit">
                <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                  <Plus className="w-4 h-4 text-indigo-600" /> Add New Book
                </h3>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Book Title</label>
                  <input
                    required
                    value={newBook.title}
                    onChange={(e) => setNewBook({ ...newBook, title: e.target.value })}
                    placeholder="e.g. Pragmatic Programmer"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Author</label>
                  <input
                    required
                    value={newBook.author}
                    onChange={(e) => setNewBook({ ...newBook, author: e.target.value })}
                    placeholder="Andrew Hunt"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Category</label>
                  <select
                    value={newBook.category}
                    onChange={(e) => setNewBook({ ...newBook, category: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                  >
                    <option>Software Engineering</option>
                    <option>Database</option>
                    <option>Networking</option>
                    <option>Algorithms</option>
                    <option>Cybersecurity</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">ISBN</label>
                  <input
                    value={newBook.isbn}
                    onChange={(e) => setNewBook({ ...newBook, isbn: e.target.value })}
                    placeholder="978-0135957059"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                  />
                </div>
                <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 rounded-lg text-sm">
                  Save to Catalog
                </button>
              </form>

              <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h3 className="font-semibold text-slate-800">Book Catalog (D2: Books DB)</h3>
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      value={bookSearch}
                      onChange={(e) => setBookSearch(e.target.value)}
                      placeholder="Search title, author..."
                      className="pl-9 pr-3 py-1.5 border border-slate-300 rounded-lg text-sm w-full sm:w-64"
                    />
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-500 uppercase text-xs">
                      <tr>
                        <th className="px-4 py-3">ID</th>
                        <th className="px-4 py-3">Title & Author</th>
                        <th className="px-4 py-3">Category</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredBooks.map((b) => (
                        <tr key={b.id}>
                          <td className="px-4 py-3 font-mono text-xs">{b.id}</td>
                          <td className="px-4 py-3">
                            <div className="font-medium">{b.title}</div>
                            <div className="text-xs text-slate-500">{b.author}</div>
                          </td>
                          <td className="px-4 py-3 text-xs">{b.category}</td>
                          <td className="px-4 py-3">
                            <StatusBadge status={b.status} />
                          </td>
                          <td className="px-4 py-3">
                            <button
                              onClick={() => handleDeleteBook(b.id)}
                              className="text-rose-600 hover:text-rose-800 p-1"
                              title="Remove Book"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 3.0 BOOK BORROWING & RETURNING */}
          {activeTab === 'borrow' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <form onSubmit={handleIssueBook} className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 h-fit">
                <h3 className="font-semibold text-slate-800">3.1–3.3 Issue Book</h3>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Select Member (Verify Eligibility)</label>
                  <select
                    value={borrowForm.memberId}
                    onChange={(e) => setBorrowForm({ ...borrowForm, memberId: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                  >
                    {members.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.id} - {m.name} ({m.status})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Select Book (Check Availability)</label>
                  <select
                    value={borrowForm.bookId}
                    onChange={(e) => setBorrowForm({ ...borrowForm, bookId: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                  >
                    {books.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.id} - {b.title} ({b.status})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Due Date</label>
                  <input
                    type="date"
                    value={borrowForm.dueDate}
                    onChange={(e) => setBorrowForm({ ...borrowForm, dueDate: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                  />
                </div>
                <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 rounded-lg text-sm">
                  Confirm & Issue Book
                </button>
              </form>

              <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5">
                <h3 className="font-semibold text-slate-800 mb-4">3.4 Active Loans & Book Returns (D3: Loans DB)</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-500 uppercase text-xs">
                      <tr>
                        <th className="px-4 py-3">Loan ID</th>
                        <th className="px-4 py-3">Member</th>
                        <th className="px-4 py-3">Book</th>
                        <th className="px-4 py-3">Due Date</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {loans.map((l) => (
                        <tr key={l.id}>
                          <td className="px-4 py-3 font-mono text-xs">{l.id}</td>
                          <td className="px-4 py-3 font-medium">{l.memberName}</td>
                          <td className="px-4 py-3">{l.bookTitle}</td>
                          <td className="px-4 py-3">{l.dueDate}</td>
                          <td className="px-4 py-3">
                            <StatusBadge status={l.status} />
                          </td>
                          <td className="px-4 py-3">
                            {l.status !== 'Returned' ? (
                              <button
                                onClick={() => handleReturnBook(l)}
                                className="text-xs px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium"
                              >
                                Process Return
                              </button>
                            ) : (
                              <span className="text-xs text-slate-400">Closed</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 4.0 FINE & PAYMENT MANAGEMENT */}
          {activeTab === 'fines' && (
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <h3 className="font-semibold text-slate-800 mb-4">Fines & Payment Ledger (D4: Fines DB)</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-slate-500 uppercase text-xs">
                    <tr>
                      <th className="px-4 py-3">Fine ID</th>
                      <th className="px-4 py-3">Member</th>
                      <th className="px-4 py-3">Reason</th>
                      <th className="px-4 py-3">Amount</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {fines.map((f) => (
                      <tr key={f.id}>
                        <td className="px-4 py-3 font-mono text-xs">{f.id}</td>
                        <td className="px-4 py-3 font-medium">{f.memberName}</td>
                        <td className="px-4 py-3">{f.reason}</td>
                        <td className="px-4 py-3 font-semibold">${f.amount.toFixed(2)}</td>
                        <td className="px-4 py-3">
                          <StatusBadge status={f.status} />
                        </td>
                        <td className="px-4 py-3">
                          {f.status === 'Unpaid' ? (
                            <button
                              onClick={() => handlePayFine(f.id)}
                              className="text-xs px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium"
                            >
                              Collect Payment
                            </button>
                          ) : (
                            <span className="text-xs text-emerald-600 font-medium">Receipt Issued</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 5.0 REPORTING & NOTIFICATIONS */}
          {activeTab === 'reports' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
                <h3 className="font-semibold text-slate-800">System Summary Report (Admin)</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Total Books in Inventory</span>
                    <span className="font-semibold">{books.length}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Books Currently Borrowed</span>
                    <span className="font-semibold">{books.length - availableBooks}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Active Members</span>
                    <span className="font-semibold">{members.filter((m) => m.status === 'Active').length}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-slate-600">Total Fine Revenue Collected</span>
                    <span className="font-semibold text-emerald-600">${totalRevenue.toFixed(2)}</span>
                  </div>
                </div>
                <button
                  onClick={() => showToast('Inventory & Financial Report exported!')}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white py-2 rounded-lg text-sm font-medium"
                >
                  Export Report (CSV / PDF)
                </button>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
                <h3 className="font-semibold text-slate-800">Due & Overdue Alerts</h3>
                <div className="space-y-3">
                  {loans
                    .filter((l) => l.status !== 'Returned')
                    .map((l) => (
                      <div key={l.id} className="p-3 rounded-lg border border-slate-200 flex items-center justify-between">
                        <div>
                          <div className="text-sm font-medium">{l.memberName}</div>
                          <div className="text-xs text-slate-500">
                            "{l.bookTitle}" — Due: {l.dueDate}
                          </div>
                        </div>
                        <button
                          onClick={() => showToast(`Due reminder sent to ${l.memberName}`)}
                          className="text-xs px-3 py-1.5 bg-amber-100 text-amber-800 hover:bg-amber-200 rounded-lg font-medium flex items-center gap-1"
                        >
                          <Bell className="w-3.5 h-3.5" /> Send Alert
                        </button>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Member Card Modal */}
      {selectedCard && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl space-y-4">
            <div className="bg-gradient-to-r from-indigo-600 to-slate-900 text-white rounded-xl p-5 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs uppercase tracking-wider opacity-80">Library Membership Card</span>
                <Library className="w-5 h-5" />
              </div>
              <div>
                <div className="text-lg font-bold">{selectedCard.name}</div>
                <div className="text-xs font-mono opacity-90">{selectedCard.id}</div>
              </div>
              <div className="flex justify-between text-xs opacity-80 pt-2 border-t border-white/20">
                <span>Joined: {selectedCard.joined}</span>
                <span>Status: {selectedCard.status}</span>
              </div>
            </div>
            <button
              onClick={() => setSelectedCard(null)}
              className="w-full py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm font-medium"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ title, value, sub, color }) {
  const colors = {
    indigo: 'bg-indigo-50 text-indigo-700',
    emerald: 'bg-emerald-50 text-emerald-700',
    amber: 'bg-amber-50 text-amber-700',
    rose: 'bg-rose-50 text-rose-700',
  };
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <div className="text-xs font-medium text-slate-500">{title}</div>
      <div className="text-2xl font-bold text-slate-900 mt-1">{value}</div>
      <span className={`inline-block mt-2 text-xs px-2 py-0.5 rounded-full font-medium ${colors[color]}`}>{sub}</span>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Available: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Returned: 'bg-slate-100 text-slate-600 border-slate-200',
    Borrowed: 'bg-amber-50 text-amber-700 border-amber-200',
    Overdue: 'bg-rose-50 text-rose-700 border-rose-200',
    Unpaid: 'bg-rose-50 text-rose-700 border-rose-200',
    Suspended: 'bg-rose-50 text-rose-700 border-rose-200',
  };
  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[status] || 'bg-slate-100'}`}>
      {status}
    </span>
  );
}
