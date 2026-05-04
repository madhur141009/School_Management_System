import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { Plus, Trash2, X, BookOpen, Layers } from 'lucide-react';

const ClassManagement = () => {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [teachers, setTeachers] = useState([]);
  
  const [formData, setFormData] = useState({
    classId: '', grade: '', section: '', wing: 'senior', classTeacher: ''
  });

  useEffect(() => {
    fetchClasses();
    fetchTeachers();
  }, []);

  const fetchClasses = async () => {
    try {
      const res = await api.get('/classes');
      setClasses(res.data);
      setLoading(false);
    } catch (error) {
      console.error(error);
      setLoading(false);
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

  const handleCreateClass = async (e) => {
    e.preventDefault();
    try {
      await api.post('/classes', formData);
      setShowForm(false);
      setFormData({ classId: '', grade: '', section: '', wing: 'senior', classTeacher: '' });
      fetchClasses();
    } catch (error) {
      alert(error.response?.data?.message || 'Error creating class');
    }
  };

  const handleDeleteClass = async (id) => {
    if (!window.confirm("Are you sure? This will delete all associated data.")) return;
    try {
      await api.delete(`/classes/${id}`);
      fetchClasses();
    } catch (error) {
      alert(error.response?.data?.message || 'Error deleting class');
    }
  };

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
        <div>
          <h2 className="text-gradient" style={{ fontSize: '2rem' }}>Class Management</h2>
          <p className="text-secondary">Define academic structures and assign class teachers</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? <X size={18} /> : <Plus size={18} />}
          <span>{showForm ? 'Cancel' : 'Create New Class'}</span>
        </button>
      </div>

      {showForm && (
        <div className="glass-card animate-fade-in" style={{ marginBottom: '2.5rem', padding: '2rem' }}>
          <h3 style={{ marginBottom: '1.5rem' }}>Class Configuration</h3>
          <form onSubmit={handleCreateClass} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            <div className="form-group">
              <label className="form-label">Class Identifier</label>
              <input type="text" className="form-control" placeholder="e.g. 10A" value={formData.classId} onChange={e => setFormData({...formData, classId: e.target.value})} required />
            </div>
            <div className="form-group">
              <label className="form-label">Grade / Level</label>
              <input type="number" className="form-control" placeholder="e.g. 10" value={formData.grade} onChange={e => setFormData({...formData, grade: e.target.value})} required />
            </div>
            <div className="form-group">
              <label className="form-label">Section</label>
              <input type="text" className="form-control" placeholder="e.g. A" value={formData.section} onChange={e => setFormData({...formData, section: e.target.value})} required />
            </div>
            <div className="form-group">
              <label className="form-label">Academic Wing</label>
              <select className="form-control" value={formData.wing} onChange={e => setFormData({...formData, wing: e.target.value})}>
                <option value="junior">Junior Wing</option>
                <option value="middle">Middle Wing</option>
                <option value="senior">Senior Wing</option>
              </select>
            </div>
            <div className="form-group" style={{ gridColumn: 'span 2' }}>
              <label className="form-label">Class Teacher</label>
              <select className="form-control" value={formData.classTeacher} onChange={e => setFormData({...formData, classTeacher: e.target.value})}>
                <option value="">Assign a Teacher</option>
                {teachers.map(t => (
                  <option key={t._id} value={t._id}>{t.name} ({t.department})</option>
                ))}
              </select>
            </div>
            <div style={{ gridColumn: 'span 2', display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Discard</button>
              <button type="submit" className="btn btn-primary">Save Structure</button>
            </div>
          </form>
        </div>
      )}

      <div className="glass-card" style={{ overflow: 'hidden' }}>
        <div className="table-container" style={{ border: 'none' }}>
          <table>
            <thead>
              <tr>
                <th>Identifier</th>
                <th>Academic Info</th>
                <th>Class Teacher</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="4" style={{ textAlign: 'center', padding: '2rem' }}>Loading structural data...</td></tr>
              ) : classes.length === 0 ? (
                <tr><td colSpan="4" style={{ textAlign: 'center', padding: '2rem' }}>No classes defined. Create one to get started.</td></tr>
              ) : (
                classes.map(cls => (
                  <tr key={cls._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'var(--glass-heavy)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)' }}>
                          <Layers size={20} />
                        </div>
                        <div style={{ fontWeight: '700', fontSize: '1.1rem' }}>{cls.classId}</div>
                      </div>
                    </td>
                    <td>
                      <div className="text-secondary">Grade {cls.grade} • Section {cls.section}</div>
                      <div className="badge badge-info" style={{ marginTop: '0.25rem', fontSize: '10px' }}>{cls.wing} wing</div>
                    </td>
                    <td>
                      {cls.classTeacher ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'var(--glass-heavy)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px' }}>
                            {cls.classTeacher.name?.charAt(0)}
                          </div>
                          <span>{cls.classTeacher.name}</span>
                        </div>
                      ) : (
                        <span className="text-muted" style={{ fontSize: '0.875rem' }}>Not Assigned</span>
                      )}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                        <button className="btn btn-secondary" style={{ padding: '0.5rem', borderRadius: '10px', color: 'var(--danger)' }} onClick={() => handleDeleteClass(cls._id)}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ClassManagement;
