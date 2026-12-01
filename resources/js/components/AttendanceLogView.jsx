import React, { useState } from 'react';
import { 
  ClipboardList, 
  Search, 
  Download, 
  LogIn, 
  LogOut, 
  Calendar, 
  Filter,
  Clock,
  UserCheck
} from 'lucide-react';
import { getSafePhotoUrl, handleImageError } from '../lib/driveHelper';

export default function AttendanceLogView({ logs = [], students = [], employees = [] }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('ALL'); // ALL, IN, OUT
  const [filterDate, setFilterDate] = useState('TODAY'); // TODAY, ALL, CUSTOM
  const [selectedDate, setSelectedDate] = useState(() => new Date().toLocaleDateString('en-CA'));

  const todayStr = new Date().toLocaleDateString('en-CA');

  const getLogDateStr = (log) => {
    if (log.log_date) return String(log.log_date).split('T')[0];
    if (log.timestamp) {
      const d = new Date(log.timestamp);
      if (!isNaN(d.getTime())) return d.toLocaleDateString('en-CA');
    }
    return '';
  };

  const resolvePerson = (log) => {
    if (log.employee) return { person: log.employee, isEmployee: true };
    if (log.student) return { person: log.student, isEmployee: false };
    if (log.person_type === 'EMPLOYEE' || log.employee_id) {
      const emp = employees.find(e => e.id === log.employee_id || e.employee_id === log.school_id);
      if (emp) return { person: emp, isEmployee: true };
    }
    const stu = students.find(s => s.id === log.student_id || s.school_id === log.school_id);
    if (stu) return { person: stu, isEmployee: false };
    const empFallback = employees.find(e => e.employee_id === log.school_id);
    if (empFallback) return { person: empFallback, isEmployee: true };
    return { person: null, isEmployee: log.person_type === 'EMPLOYEE' };
  };

  const filteredLogs = logs.filter(log => {
    const { person } = resolvePerson(log);
    const fullName = person ? `${person.first_name} ${person.last_name}` : '';
    const schoolId = log.school_id || (person ? (person.school_id || person.employee_id) : '');

    const matchesSearch = 
      fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      schoolId.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType = filterType === 'ALL' || log.log_type === filterType;

    const logDate = getLogDateStr(log);
    const matchesDate =
      filterDate === 'ALL' ||
      (filterDate === 'TODAY' && logDate === todayStr) ||
      (filterDate === 'CUSTOM' && logDate === selectedDate);

    return matchesSearch && matchesType && matchesDate;
  });

  const exportToCSV = () => {
    if (filteredLogs.length === 0) {
      alert("No attendance logs to export.");
      return;
    }

    const headers = ["Timestamp", "Date Entered", "Time", "Log Type", "ID Number", "Name", "Program / Department", "Gate/Station", "Remarks"];
    const rows = filteredLogs.map(log => {
      const { person, isEmployee } = resolvePerson(log);
      const d = new Date(log.timestamp);
      const logDateStr = getLogDateStr(log) || d.toLocaleDateString();
      return [
        log.timestamp,
        logDateStr,
        d.toLocaleTimeString(),
        log.log_type,
        log.school_id,
        person ? `"${person.first_name} ${person.last_name}"` : 'Unknown',
        person ? `"${isEmployee ? (person.department || person.role || 'Staff') : (person.course_strand || 'General')}"` : '',
        `"${log.gate_station || 'Main Gate'}"`,
        `"${log.remarks || 'Normal'}"`
      ];
    });

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `KM100_Attendance_Report_${filterDate === 'CUSTOM' ? selectedDate : todayStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const countIn = logs.filter(l => l.log_type === 'IN').length;
  const countOut = logs.filter(l => l.log_type === 'OUT').length;

  return (
    <div className="flex-1 p-4 sm:p-6 max-w-7xl mx-auto w-full space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/90 dark:bg-slate-900/80 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 backdrop-blur-sm shadow-xl">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <span>Attendance Records & Scanner Logs</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            KM100 Skills and Training Center, Inc. • Attendance Audit Trail & Gate Logs
          </p>
        </div>

        <button
          onClick={exportToCSV}
          className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-white rounded-xl text-xs font-bold border border-slate-300 dark:border-slate-700 transition shadow-sm active:scale-95 self-start sm:self-auto"
        >
          <Download className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <span>Export CSV Report</span>
        </button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex items-center gap-4 shadow-md">
          <div className="p-3 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Total Scans Recorded</span>
            <div className="text-2xl font-black text-slate-900 dark:text-white font-mono-id">{logs.length}</div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex items-center gap-4 shadow-md">
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            <LogIn className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Total Time-Ins</span>
            <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono-id">{countIn}</div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex items-center gap-4 shadow-md">
          <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
            <LogOut className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Total Time-Outs</span>
            <div className="text-2xl font-black text-indigo-600 dark:text-indigo-400 font-mono-id">{countOut}</div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by student name or school ID..."
            className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-500 transition shadow-inner"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          {/* IN / OUT Filter */}
          <div className="bg-slate-100 dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center">
            <button
              onClick={() => setFilterType('ALL')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition active:scale-95 ${
                filterType === 'ALL' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              All Types
            </button>
            <button
              onClick={() => setFilterType('IN')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition active:scale-95 ${
                filterType === 'IN' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              Time In
            </button>
            <button
              onClick={() => setFilterType('OUT')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition active:scale-95 ${
                filterType === 'OUT' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              Time Out
            </button>
          </div>

          {/* Date Filter */}
          <div className="bg-slate-100 dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center gap-1">
            <button
              onClick={() => setFilterDate('TODAY')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition active:scale-95 ${
                filterDate === 'TODAY' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              Today
            </button>
            <button
              onClick={() => setFilterDate('ALL')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition active:scale-95 ${
                filterDate === 'ALL' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              All Dates
            </button>
            <div className="relative flex items-center">
              <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 pointer-events-none" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  setFilterDate(e.target.value ? 'CUSTOM' : 'ALL');
                }}
                title="Filter by specific date"
                className={`pl-7 pr-2 py-1 rounded-lg text-xs font-bold border transition cursor-pointer focus:outline-none ${
                  filterDate === 'CUSTOM'
                    ? 'bg-blue-600 text-white border-blue-500 shadow-sm'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Logs Table */}
      {/* Attendance Logs Container (Responsive: Cards on Mobile, Table on Desktop) */}
      <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl">
        {/* DESKTOP TABLE VIEW (md+) */}
        <div className="hidden md:block overflow-x-auto touch-scroll">
          <table className="w-full text-left text-xs whitespace-nowrap">
            <thead className="bg-slate-100 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 font-bold uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4">Event Type</th>
                <th className="py-3.5 px-4">Name</th>
                <th className="py-3.5 px-4">ID Number</th>
                <th className="py-3.5 px-4">Date Entered</th>
                <th className="py-3.5 px-4">Time</th>
                <th className="py-3.5 px-4">Gate / Device</th>
                <th className="py-3.5 px-4">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-slate-400 dark:text-slate-500">
                    No attendance logs match the current filters.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => {
                  const { person, isEmployee } = resolvePerson(log);
                  const dateObj = new Date(log.timestamp);
                  const logDateStr = getLogDateStr(log);
                  const formattedDate = logDateStr
                    ? new Date(`${logDateStr}T00:00:00`).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })
                    : dateObj.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
                  return (
                    <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                            log.log_type === 'IN'
                              ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/30 dark:text-emerald-400'
                              : 'bg-indigo-500/10 text-indigo-600 border border-indigo-500/30 dark:text-indigo-400'
                          }`}
                        >
                          {log.log_type === 'IN' ? (
                            <>
                              <LogIn className="w-3 h-3" />
                              <span>TIME IN</span>
                            </>
                          ) : (
                            <>
                              <LogOut className="w-3 h-3" />
                              <span>TIME OUT</span>
                            </>
                          )}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={getSafePhotoUrl(person?.photo_url, 120)}
                            alt={person?.first_name || 'Person'}
                            className="w-7 h-7 rounded-full object-cover border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800"
                            referrerPolicy="no-referrer"
                            onError={handleImageError}
                          />
                          <div>
                            <span className="font-bold text-slate-900 dark:text-white block">
                              {person ? `${person.first_name} ${person.last_name}` : 'Unknown Record'}
                            </span>
                            <span className="text-[10px] text-slate-500 dark:text-slate-400">
                              {person ? (isEmployee ? (person.position_title || person.role || 'Staff') : (person.course_strand || 'Student')) : 'N/A'}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-mono font-bold text-slate-700 dark:text-slate-300">
                          {log.school_id}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-blue-500 flex-shrink-0" />
                          <span>{formattedDate}</span>
                        </div>
                        <div className="text-[10px] font-mono text-slate-400 dark:text-slate-500 pl-5">
                          {logDateStr}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-mono font-bold text-slate-800 dark:text-slate-200">
                          {dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                        {log.gate_station || 'Main Gate'}
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-slate-500 dark:text-slate-400">
                          {log.remarks || 'Normal'}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* MOBILE ADAPTIVE LOG STREAM (< md) */}
        <div className="md:hidden">
          {filteredLogs.length === 0 ? (
            <div className="py-12 px-4 text-center text-slate-400 dark:text-slate-500 text-xs">
              No attendance logs match the current filters.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {filteredLogs.map((log) => {
                const { person } = resolvePerson(log);
                const dateObj = new Date(log.timestamp);
                const logDateStr = getLogDateStr(log);
                const formattedDate = logDateStr
                  ? new Date(`${logDateStr}T00:00:00`).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })
                  : dateObj.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
                return (
                  <div key={log.id} className="p-3.5 space-y-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition">
                    {/* Top: Event Type badge + Timestamp */}
                    <div className="flex items-center justify-between">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                          log.log_type === 'IN'
                            ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/30 dark:text-emerald-400'
                            : 'bg-indigo-500/10 text-indigo-600 border border-indigo-500/30 dark:text-indigo-400'
                        }`}
                      >
                        {log.log_type === 'IN' ? (
                          <>
                            <LogIn className="w-3 h-3" />
                            <span>TIME IN</span>
                          </>
                        ) : (
                          <>
                            <LogOut className="w-3 h-3" />
                            <span>TIME OUT</span>
                          </>
                        )}
                      </span>

                      <span className="font-mono text-[11px] font-bold text-slate-600 dark:text-slate-300">
                        {dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {formattedDate}
                      </span>
                    </div>

                    {/* Middle: Person Details */}
                    <div className="flex items-center gap-3">
                      <img
                        src={getSafePhotoUrl(person?.photo_url, 150)}
                        alt={person?.first_name || 'Person'}
                        className="w-10 h-10 rounded-xl object-cover border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 flex-shrink-0"
                        referrerPolicy="no-referrer"
                        onError={handleImageError}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-slate-900 dark:text-white text-xs truncate">
                          {person ? `${person.first_name} ${person.last_name}` : 'Unknown Record'}
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="font-mono text-[10px] text-blue-600 dark:text-blue-400 font-bold">
                            {log.school_id}
                          </span>
                          <span className="text-[10px] text-slate-400">•</span>
                          <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                            {log.gate_station || 'Main Gate'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
