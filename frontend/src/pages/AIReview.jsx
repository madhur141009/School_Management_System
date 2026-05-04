import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { BrainCircuit, Check, X } from 'lucide-react';

const AIReview = () => {
  const [substitutions, setSubstitutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [runningAI, setRunningAI] = useState(false);

  useEffect(() => {
    fetchSubstitutions();
  }, []);

  const fetchSubstitutions = async () => {
    try {
      const res = await api.get('/substitution');
      setSubstitutions(res.data);
      setLoading(false);
    } catch (error) {
      console.error(error);
      setLoading(false);
    }
  };

  const handleRunAI = async () => {
    setRunningAI(true);
    try {
      const res = await api.post('/substitution/run');
      alert(res.data.message);
      fetchSubstitutions();
    } catch (error) {
      alert('Error running AI Substitution');
    } finally {
      setRunningAI(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/substitution/${id}`, { status });
      fetchSubstitutions();
    } catch (error) {
      alert('Error updating status');
    }
  };

  if (loading) return <div>Loading...</div>;

  const pendingSubs = substitutions.filter(s => s.status === 'PENDING');
  const pastSubs = substitutions.filter(s => s.status !== 'PENDING');

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
        <div>
          <h2 className="text-gradient" style={{ fontSize: '2rem' }}>AI Substitution Engine</h2>
          <p className="text-secondary">Intelligent workload redistribution for faculty absence</p>
        </div>
        <button className="btn btn-primary" onClick={handleRunAI} disabled={runningAI} style={{ gap: '0.75rem', padding: '0.875rem 1.75rem' }}>
          <BrainCircuit size={20} className={runningAI ? 'spin' : ''} /> 
          <span>{runningAI ? 'Analyzing...' : 'Run Intelligence Engine'}</span>
        </button>
      </div>

      {pendingSubs.length > 0 && (
        <div style={{ marginBottom: '3rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--warning)', boxShadow: '0 0 10px var(--warning)' }}></div>
            <h3 style={{ fontSize: '1.25rem' }}>Pending Approval ({pendingSubs.length})</h3>
          </div>
          
          <div className="glass-card" style={{ overflow: 'hidden' }}>
            <div className="table-container" style={{ border: 'none' }}>
              <table>
                <thead>
                  <tr>
                    <th>Date & Period</th>
                    <th>Classroom</th>
                    <th>Teacher Absent</th>
                    <th>AI Recommendation</th>
                    <th style={{ width: '25%' }}>Intelligence Score</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingSubs.map(sub => (
                    <tr key={sub._id}>
                      <td>
                        <div style={{ fontWeight: '600' }}>{new Date(sub.date).toLocaleDateString()}</div>
                        <span className="badge badge-info" style={{ marginTop: '0.25rem', fontSize: '10px' }}>Period {sub.periodNumber}</span>
                      </td>
                      <td><span className="badge badge-secondary" style={{ background: 'var(--glass-heavy)', color: 'var(--text-secondary)' }}>{sub.class?.classId}</span></td>
                      <td style={{ color: 'var(--danger)', fontWeight: '500' }}>{sub.absentTeacher?.name}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'var(--primary-glow)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: 'bold' }}>
                            {sub.substituteTeacher?.name.charAt(0)}
                          </div>
                          <span style={{ color: 'var(--success)', fontWeight: '600' }}>{sub.substituteTeacher?.name}</span>
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem' }}>
                          <div style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.2)', height: '6px', borderRadius: '3px', overflow: 'hidden' }}>
                            <div style={{ 
                              width: `${sub.confidenceScore}%`, 
                              backgroundColor: sub.confidenceScore > 80 ? 'var(--success)' : 'var(--warning)', 
                              height: '100%',
                              boxShadow: `0 0 10px ${sub.confidenceScore > 80 ? 'var(--success)' : 'var(--warning)'}`
                            }}></div>
                          </div>
                          <span style={{ fontSize: '0.875rem', fontWeight: '700', color: 'var(--text-primary)' }}>{sub.confidenceScore}%</span>
                        </div>
                        <span className="text-muted" style={{ fontSize: '0.75rem', fontStyle: 'italic' }}>"{sub.reasoning}"</span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                          <button className="btn btn-primary" style={{ padding: '0.5rem', borderRadius: '10px' }} onClick={() => updateStatus(sub._id, 'APPROVED')} title="Approve">
                            <Check size={18} />
                          </button>
                          <button className="btn btn-secondary" style={{ padding: '0.5rem', borderRadius: '10px', color: 'var(--danger)' }} onClick={() => updateStatus(sub._id, 'REJECTED')} title="Reject">
                            <X size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {pastSubs.length > 0 && (
        <div className="animate-fade-in" style={{ animationDelay: '0.2s' }}>
          <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem', color: 'var(--text-secondary)' }}>Historical Decisions</h3>
          <div className="glass-card" style={{ overflow: 'hidden' }}>
            <div className="table-container" style={{ border: 'none' }}>
              <table>
                <thead>
                  <tr>
                    <th>Event Log</th>
                    <th>Class</th>
                    <th>Absent</th>
                    <th>Substituted By</th>
                    <th>Decision</th>
                  </tr>
                </thead>
                <tbody>
                  {pastSubs.map(sub => (
                    <tr key={sub._id}>
                      <td className="text-secondary">{new Date(sub.date).toLocaleDateString()} • P{sub.periodNumber}</td>
                      <td>{sub.class?.classId}</td>
                      <td>{sub.absentTeacher?.name}</td>
                      <td>{sub.substituteTeacher?.name}</td>
                      <td>
                        <span className={`badge ${sub.status === 'APPROVED' ? 'badge-success' : 'badge-danger'}`} style={{ minWidth: '80px', textAlign: 'center' }}>
                          {sub.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
      
      <style dangerouslySetInnerHTML={{__html: `
        .spin { animation: spin 2s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}} />
    </div>
  );
};

export default AIReview;
