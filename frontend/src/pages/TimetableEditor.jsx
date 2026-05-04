import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { Calendar as CalendarIcon, RefreshCw, Edit2, X } from 'lucide-react';

const TimetableEditor = () => {
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null);
  const [timetable, setTimetable] = useState([]);
  const [loading, setLoading] = useState(false);

  // Edit Modal State
  const [editingCell, setEditingCell] = useState(null); // { day, period }
  const [editForm, setEditForm] = useState({ subject: '', teacherId: '' });

  useEffect(() => {
    fetchClasses();
    fetchTeachers();
  }, []);

  const fetchClasses = async () => {
    try {
      const res = await api.get('/classes');
      setClasses(res.data);
      if (res.data.length > 0) {
        setSelectedClass(res.data[0]._id);
        fetchTimetable(res.data[0]._id);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const fetchTeachers = async () => {
    try {
      const res = await api.get('/teachers');
      setTeachers(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchTimetable = async (classId) => {
    try {
      const res = await api.get(`/timetable/class/${classId}`);
      setTimetable(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleClassChange = (e) => {
    const classId = e.target.value;
    setSelectedClass(classId);
    fetchTimetable(classId);
  };

  const handleGenerateDefault = async () => {
    if (!window.confirm("This will overwrite the entire timetable. Are you sure?")) return;
    setLoading(true);
    try {
      const res = await api.post('/timetable/generate');
      alert(res.data.message);
      if (selectedClass) fetchTimetable(selectedClass);
    } catch (error) {
      alert('Error generating timetable');
    } finally {
      setLoading(false);
    }
  };

  const openEditModal = (day, period) => {
    const entry = getEntry(day, period);
    setEditingCell({ day, period });
    setEditForm({
      subject: entry ? entry.subject : '',
      teacherId: entry && entry.teacher ? entry.teacher._id : ''
    });
  };

  const saveTimetableEntry = async (e) => {
    e.preventDefault();
    try {
      await api.post('/timetable/entry', {
        classId: selectedClass,
        day: editingCell.day,
        periodNumber: editingCell.period,
        subject: editForm.subject,
        teacherId: editForm.teacherId
      });
      setEditingCell(null);
      fetchTimetable(selectedClass);
    } catch (error) {
      alert(error.response?.data?.message || 'Error saving entry');
    }
  };

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const periods = ['CT', '0', '1', '2', '3', '4', '5'];

  const getEntry = (day, period) => {
    return timetable.find(t => t.day === day && t.periodNumber === period);
  };

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
        <div>
          <h2 className="text-gradient" style={{ fontSize: '2rem' }}>Timetable Manager</h2>
          <p className="text-secondary">Orchestrate classroom schedules and faculty allocation</p>
        </div>
        <button className="btn btn-primary" onClick={handleGenerateDefault} disabled={loading} style={{ gap: '0.75rem' }}>
          <RefreshCw size={18} className={loading ? 'spin' : ''} /> 
          <span>Auto-Generate Grid</span>
        </button>
      </div>

      <div className="glass-card" style={{ marginBottom: '2.5rem', padding: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ width: '42px', height: '42px', background: 'var(--primary-glow)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)' }}>
            <CalendarIcon size={20} />
          </div>
          <div style={{ flex: 1 }}>
            <label className="form-label" style={{ marginBottom: '0.25rem' }}>Select Target Class</label>
            <select className="form-control" style={{ maxWidth: '300px', background: 'var(--glass)' }} value={selectedClass || ''} onChange={handleClassChange}>
              {classes.map(c => (
                <option key={c._id} value={c._id}>{c.classId} — Grade {c.grade}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {selectedClass && (
        <div className="glass-card" style={{ overflow: 'hidden', padding: '0' }}>
          <div className="table-container" style={{ border: 'none' }}>
            <table>
              <thead>
                <tr>
                  <th style={{ width: '120px', background: 'var(--bg-sidebar)' }}>Day</th>
                  {periods.map(p => (
                    <th key={p} style={{ textAlign: 'center' }}>{p === 'CT' ? 'CT' : `Period ${p}`}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {days.map(day => (
                  <tr key={day}>
                    <td style={{ fontWeight: '700', color: 'var(--text-secondary)', background: 'rgba(255,255,255,0.02)' }}>{day}</td>
                    {periods.map(period => {
                      const entry = getEntry(day, period);
                      return (
                        <td 
                          key={period} 
                          style={{ 
                            textAlign: 'center', 
                            height: '100px', 
                            cursor: 'pointer', 
                            position: 'relative',
                            borderLeft: '1px solid var(--border)',
                            transition: 'var(--transition)'
                          }}
                          className="timetable-cell"
                          onClick={() => openEditModal(day, period)}
                        >
                          {entry ? (
                            <div className="animate-fade-in">
                              <div style={{ fontWeight: '600', color: 'var(--primary)', fontSize: '0.9rem' }}>{entry.subject}</div>
                              <div className="text-muted" style={{ fontSize: '0.75rem', marginTop: '0.25rem' }}>{entry.teacher?.name}</div>
                            </div>
                          ) : (
                            <span className="text-muted" style={{ fontSize: '0.75rem', opacity: 0.5 }}>Unassigned</span>
                          )}
                          <div className="edit-indicator">
                            <Edit2 size={14} />
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingCell && (
        <div style={{
          position: 'fixed', inset: 0, 
          backgroundColor: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }} className="animate-fade-in">
          <div className="glass-card" style={{ width: '440px', padding: '2.5rem', position: 'relative' }}>
            <button className="btn btn-secondary" style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', padding: '0.5rem', borderRadius: '10px' }} onClick={() => setEditingCell(null)}>
              <X size={20} />
            </button>
            <h3 style={{ marginBottom: '0.5rem', fontSize: '1.5rem' }}>Update Slot</h3>
            <p className="text-secondary" style={{ marginBottom: '2rem' }}>{editingCell.day} • {editingCell.period === 'CT' ? 'CT' : `Period ${editingCell.period}`}</p>
            
            <form onSubmit={saveTimetableEntry}>
              <div className="form-group">
                <label className="form-label">Subject Title</label>
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="e.g. Advanced Physics"
                  value={editForm.subject} 
                  onChange={e => setEditForm({...editForm, subject: e.target.value})} 
                  required 
                />
              </div>
              <div className="form-group">
                <label className="form-label">Assign Faculty</label>
                <select 
                  className="form-control" 
                  value={editForm.teacherId} 
                  onChange={e => setEditForm({...editForm, teacherId: e.target.value})} 
                  required
                >
                  <option value="">Select Teacher</option>
                  {teachers.map(t => (
                    <option key={t._id} value={t._id}>{t.name} ({t.department})</option>
                  ))}
                </select>
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '2.5rem' }}>
                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setEditingCell(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1.5 }}>Commit Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style dangerouslySetInnerHTML={{__html: `
        .spin { animation: spin 2s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
        .timetable-cell:hover { background: var(--glass); }
        .edit-indicator { 
          position: absolute; 
          top: 0.5rem; 
          right: 0.5rem; 
          color: var(--primary); 
          opacity: 0;
          transition: var(--transition);
          transform: translateY(4px);
        }
        .timetable-cell:hover .edit-indicator { 
          opacity: 1; 
          transform: translateY(0);
        }
      `}} />
    </div>
  );
};

export default TimetableEditor;
