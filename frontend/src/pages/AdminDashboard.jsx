import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import { Users, UserCheck, UserX, BrainCircuit } from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalTeachers: 0,
    presentToday: 0,
    absentToday: 0,
    pendingSubstitutions: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      // In a real app, you'd have an aggregate stats endpoint
      // Here we'll fetch basic counts (mocking some for now)
      const teachersRes = await api.get('/teachers');
      const subsRes = await api.get('/substitution');
      
      const teachers = teachersRes.data;
      const subs = subsRes.data;

      const pendingSubs = subs.filter(s => s.status === 'PENDING').length;

      setStats({
        totalTeachers: teachers.length,
        presentToday: Math.floor(teachers.length * 0.8), // Mocking attendance for demo
        absentToday: Math.ceil(teachers.length * 0.2),
        pendingSubstitutions: pendingSubs
      });
      setLoading(false);
    } catch (error) {
      console.error(error);
      setLoading(false);
    }
  };

  if (loading) return <div>Loading dashboard...</div>;

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
        <div>
          <h2 className="text-gradient" style={{ fontSize: '2rem' }}>Overview</h2>
          <p className="text-secondary">Track school performance and daily metrics</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn btn-secondary" onClick={() => fetchStats()}>Refresh Data</button>
        </div>
      </div>
      
      <div className="grid grid-4" style={{ marginBottom: '2.5rem' }}>
        
        <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ width: '56px', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--primary-glow)', borderRadius: '16px', color: 'var(--primary)' }}>
            <Users size={28} />
          </div>
          <div>
            <p className="text-muted" style={{ fontSize: '0.875rem', fontWeight: '500' }}>Total Teachers</p>
            <h3 style={{ fontSize: '1.75rem', marginTop: '0.25rem' }}>{stats.totalTeachers}</h3>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ width: '56px', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(16, 185, 129, 0.1)', borderRadius: '16px', color: 'var(--success)' }}>
            <UserCheck size={28} />
          </div>
          <div>
            <p className="text-muted" style={{ fontSize: '0.875rem', fontWeight: '500' }}>Present Today</p>
            <h3 style={{ fontSize: '1.75rem', marginTop: '0.25rem' }}>{stats.presentToday}</h3>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ width: '56px', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(244, 63, 94, 0.1)', borderRadius: '16px', color: 'var(--danger)' }}>
            <UserX size={28} />
          </div>
          <div>
            <p className="text-muted" style={{ fontSize: '0.875rem', fontWeight: '500' }}>Absent Today</p>
            <h3 style={{ fontSize: '1.75rem', marginTop: '0.25rem' }}>{stats.absentToday}</h3>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ width: '56px', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(245, 158, 11, 0.1)', borderRadius: '16px', color: 'var(--warning)' }}>
            <BrainCircuit size={28} />
          </div>
          <div>
            <p className="text-muted" style={{ fontSize: '0.875rem', fontWeight: '500' }}>AI Substitutions</p>
            <h3 style={{ fontSize: '1.75rem', marginTop: '0.25rem' }}>{stats.pendingSubstitutions}</h3>
          </div>
        </div>

      </div>

      <div className="glass-card" style={{ padding: '2rem' }}>
        <div style={{ marginBottom: '1.5rem' }}>
          <h3>Quick Actions</h3>
          <p className="text-secondary">Streamline your daily administrative tasks</p>
        </div>
        <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={() => window.location.href='/timetable'}>Edit Timetable</button>
          <button className="btn btn-secondary" onClick={() => window.location.href='/ai-substitutions'}>Review Substitutions</button>
          <button className="btn btn-secondary" onClick={() => window.location.href='/teachers'}>Manage Teachers</button>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
