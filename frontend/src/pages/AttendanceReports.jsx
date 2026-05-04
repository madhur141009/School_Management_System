import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { Calendar, Users, GraduationCap, CheckCircle, XCircle } from 'lucide-react';

const AttendanceReports = () => {
  const [activeTab, setActiveTab] = useState('students');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [studentAttendance, setStudentAttendance] = useState([]);
  const [teacherAttendance, setTeacherAttendance] = useState([]);
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchClasses();
  }, []);

  useEffect(() => {
    fetchAttendance();
  }, [activeTab, date, selectedClass]);

  const fetchClasses = async () => {
    try {
      const res = await api.get('/classes');
      setClasses(res.data);
      if (res.data.length > 0) setSelectedClass(res.data[0]._id);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchAttendance = async () => {
    setLoading(true);
    try {
      if (activeTab === 'students') {
        // We'll need a new endpoint for student attendance reports or use the existing one with filters
        const res = await api.get(`/students/attendance/report?date=${date}&classId=${selectedClass}`);
        setStudentAttendance(res.data);
      } else {
        const res = await api.get(`/attendance/report?date=${date}`);
        setTeacherAttendance(res.data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
        <div>
          <h2 className="text-gradient" style={{ fontSize: '2rem' }}>Attendance Reports</h2>
          <p className="text-secondary">Historical logs for students and faculty</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <input type="date" className="form-control" value={date} onChange={e => setDate(e.target.value)} style={{ width: '200px' }} />
          <div className="glass-card" style={{ padding: '0.25rem', display: 'flex', borderRadius: 'var(--radius-md)' }}>
            <button 
              className={`btn ${activeTab === 'students' ? 'btn-primary' : 'btn-secondary'}`} 
              style={{ border: 'none', padding: '0.5rem 1.25rem' }}
              onClick={() => setActiveTab('students')}
            >
              Students
            </button>
            <button 
              className={`btn ${activeTab === 'teachers' ? 'btn-primary' : 'btn-secondary'}`} 
              style={{ border: 'none', padding: '0.5rem 1.25rem' }}
              onClick={() => setActiveTab('teachers')}
            >
              Teachers
            </button>
          </div>
        </div>
      </div>

      {activeTab === 'students' && (
        <div className="glass-card" style={{ marginBottom: '2rem', padding: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span className="text-secondary">Class Filter:</span>
            <select className="form-control" style={{ maxWidth: '250px' }} value={selectedClass} onChange={e => setSelectedClass(e.target.value)}>
              {classes.map(c => (
                <option key={c._id} value={c._id}>{c.classId}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      <div className="glass-card" style={{ overflow: 'hidden' }}>
        <div className="table-container" style={{ border: 'none' }}>
          <table>
            <thead>
              <tr>
                <th>{activeTab === 'students' ? 'Roll No' : 'Employee ID'}</th>
                <th>Name</th>
                <th>Status</th>
                <th>{activeTab === 'students' ? 'Admission ID' : 'Check-in Time'}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="4" style={{ textAlign: 'center', padding: '3rem' }}>Fetching records...</td></tr>
              ) : activeTab === 'students' ? (
                studentAttendance.length === 0 ? (
                  <tr><td colSpan="4" style={{ textAlign: 'center', padding: '3rem' }}>No student attendance records for this date/class.</td></tr>
                ) : (
                  studentAttendance.map(record => (
                    <tr key={record._id}>
                      <td><span className="badge badge-info">{record.student?.rollNo}</span></td>
                      <td>{record.student?.name}</td>
                      <td>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: record.status === 'present' ? 'var(--success)' : 'var(--danger)' }}>
                          {record.status === 'present' ? <CheckCircle size={16} /> : <XCircle size={16} />}
                          {record.status}
                        </span>
                      </td>
                      <td className="text-muted">{record.student?.admissionId}</td>
                    </tr>
                  ))
                )
              ) : (
                teacherAttendance.length === 0 ? (
                  <tr><td colSpan="4" style={{ textAlign: 'center', padding: '3rem' }}>No teacher attendance records for this date.</td></tr>
                ) : (
                  teacherAttendance.map(record => (
                    <tr key={record._id}>
                      <td className="text-muted">{record.teacher?._id.substring(18)}</td>
                      <td>{record.teacher?.name}</td>
                      <td>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: record.status === 'present' ? 'var(--success)' : 'var(--danger)' }}>
                          {record.status === 'present' ? <CheckCircle size={16} /> : <XCircle size={16} />}
                          {record.status}
                        </span>
                      </td>
                      <td className="text-muted">{record.checkInTime ? new Date(record.checkInTime).toLocaleTimeString() : 'N/A'}</td>
                    </tr>
                  ))
                )
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AttendanceReports;
