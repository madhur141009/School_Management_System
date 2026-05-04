import React, { useState, useEffect, useContext } from 'react';
import api from '../utils/api';
import { AuthContext } from '../context/AuthContext';
import { Calendar, Users, CheckCircle, UserCheck, Search, GraduationCap, X } from 'lucide-react';

const TeacherDashboard = () => {
  const { user } = useContext(AuthContext);
  const [schedule, setSchedule] = useState([]);
  const [substitutions, setSubstitutions] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Student Attendance State
  const [myClasses, setMyClasses] = useState([]);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [students, setStudents] = useState([]);
  const [attendanceMap, setAttendanceMap] = useState({}); // { studentId: 'present' | 'absent' }
  const [markingLoading, setMarkingLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (selectedClassId) {
      fetchClassStudents(selectedClassId);
    } else {
      setStudents([]);
    }
  }, [selectedClassId]);

  const fetchData = async () => {
    try {
      const timetableRes = await api.get(`/timetable/teacher/${user._id}`);
      setSchedule(timetableRes.data);
      
      // Extract unique classes from timetable
      const uniqueClasses = [];
      const classIds = new Set();
      timetableRes.data.forEach(item => {
        if (item.class && !classIds.has(item.class._id)) {
          classIds.add(item.class._id);
          uniqueClasses.push(item.class);
        }
      });
      setMyClasses(uniqueClasses);
      if (uniqueClasses.length > 0) setSelectedClassId(uniqueClasses[0]._id);

      const subsRes = await api.get('/substitution');
      const mySubs = subsRes.data.filter(s => s.substituteTeacher._id === user._id && s.status === 'APPROVED');
      setSubstitutions(mySubs);
      setLoading(false);
    } catch (error) {
      console.error(error);
      setLoading(false);
    }
  };

  const fetchClassStudents = async (classId) => {
    try {
      const res = await api.get(`/students?classId=${classId}`);
      setStudents(res.data);
      const initialAttendance = {};
      res.data.forEach(s => initialAttendance[s._id] = 'present');
      setAttendanceMap(initialAttendance);
    } catch (error) {
      console.error(error);
    }
  };

  const toggleAttendance = (studentId) => {
    setAttendanceMap(prev => ({
      ...prev,
      [studentId]: prev[studentId] === 'present' ? 'absent' : 'present'
    }));
  };

  const submitAttendance = async () => {
    setMarkingLoading(true);
    try {
      const attendanceRecords = Object.keys(attendanceMap).map(sid => ({
        studentId: sid,
        status: attendanceMap[sid]
      }));
      await api.post('/students/attendance', {
        attendanceRecords,
        classId: selectedClassId,
        date: new Date()
      });
      alert('Attendance marked successfully!');
    } catch (error) {
      alert('Error marking attendance');
    } finally {
      setMarkingLoading(false);
    }
  };

  if (loading) return <div>Loading dashboard...</div>;

  const todayStr = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  const todaysSchedule = schedule.filter(s => s.day === todayStr);

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
        <div>
          <h2 className="text-gradient" style={{ fontSize: '2rem' }}>Faculty Dashboard</h2>
          <p className="text-secondary">Welcome back, <span className="text-primary">{user.name}</span></p>
        </div>
      </div>

      <div className="grid grid-2">
        <div className="glass-card" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
            <div style={{ width: '42px', height: '42px', background: 'var(--primary-glow)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)' }}>
              <Calendar size={20} />
            </div>
            <h3>Today's Classes</h3>
          </div>
          
          {todaysSchedule.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', background: 'rgba(0,0,0,0.1)', borderRadius: 'var(--radius-md)', border: '1px dashed var(--border)' }}>
              <p className="text-muted">No classes assigned for today.</p>
            </div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Period</th>
                    <th>Class</th>
                    <th>Subject</th>
                  </tr>
                </thead>
                <tbody>
                  {todaysSchedule.map((entry) => (
                    <tr key={entry._id}>
                      <td style={{ fontWeight: '600', color: 'var(--primary)' }}>Period {entry.periodNumber}</td>
                      <td><span className="badge badge-info">{entry.class?.classId}</span></td>
                      <td>{entry.subject}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="glass-card" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
            <div style={{ width: '42px', height: '42px', background: 'rgba(245, 158, 11, 0.1)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--warning)' }}>
              <Users size={20} />
            </div>
            <h3>Substitution Duties</h3>
          </div>
          
          {substitutions.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', background: 'rgba(0,0,0,0.1)', borderRadius: 'var(--radius-md)', border: '1px dashed var(--border)' }}>
              <p className="text-muted">No extra substitution duties assigned.</p>
            </div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Period</th>
                    <th>Class</th>
                    <th>Replacing</th>
                  </tr>
                </thead>
                <tbody>
                  {substitutions.map((sub) => (
                    <tr key={sub._id}>
                      <td style={{ fontWeight: '600', color: 'var(--warning)' }}>Period {sub.periodNumber}</td>
                      <td><span className="badge badge-info">{sub.class?.classId}</span></td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'var(--glass-heavy)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px' }}>
                            {sub.absentTeacher?.name.charAt(0)}
                          </div>
                          {sub.absentTeacher?.name}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <div className="glass-card animate-fade-in" style={{ marginTop: '2.5rem', padding: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ width: '42px', height: '42px', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--success)' }}>
              <UserCheck size={20} />
            </div>
            <div>
              <h3>Student Attendance</h3>
              <p className="text-secondary" style={{ fontSize: '0.875rem' }}>Mark daily attendance for your classes</p>
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            {new Date().getHours() >= 12 && (
              <span className="badge badge-danger" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <X size={14} /> Window Closed (Post 12 PM)
              </span>
            )}
            <select className="form-control" style={{ width: '200px' }} value={selectedClassId} onChange={e => setSelectedClassId(e.target.value)} disabled={new Date().getHours() >= 12}>
              {myClasses.map(c => (
                <option key={c._id} value={c._id}>{c.classId}</option>
              ))}
            </select>
            <button className="btn btn-primary" onClick={submitAttendance} disabled={markingLoading || students.length === 0 || new Date().getHours() >= 12}>
              {markingLoading ? 'Saving...' : 'Submit Attendance'}
            </button>
          </div>
        </div>

        {students.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', background: 'rgba(0,0,0,0.1)', borderRadius: 'var(--radius-md)', border: '1px dashed var(--border)' }}>
            <p className="text-muted">Select a class to load students.</p>
          </div>
        ) : (
          <div className="table-container" style={{ border: 'none', opacity: new Date().getHours() >= 12 ? 0.6 : 1, pointerEvents: new Date().getHours() >= 12 ? 'none' : 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th style={{ width: '100px' }}>Roll No</th>
                  <th>Student Name</th>
                  <th>Admission ID</th>
                  <th style={{ textAlign: 'center' }}>Attendance Status</th>
                </tr>
              </thead>
              <tbody>
                {students.map(student => (
                  <tr key={student._id}>
                    <td><span className="badge badge-info">{student.rollNo}</span></td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'var(--glass-heavy)', overflow: 'hidden' }}>
                          {student.photo ? (
                            <img src={student.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : (
                            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: 'bold' }}>{student.name.charAt(0)}</div>
                          )}
                        </div>
                        <span style={{ fontWeight: '500' }}>{student.name}</span>
                      </div>
                    </td>
                    <td><span className="text-muted">{student.admissionId}</span></td>
                    <td style={{ textAlign: 'center' }}>
                      <button 
                        className={`btn ${attendanceMap[student._id] === 'present' ? 'btn-primary' : 'btn-secondary'}`}
                        style={{ 
                          padding: '0.5rem 1.5rem', 
                          borderRadius: '20px', 
                          fontSize: '0.875rem',
                          background: attendanceMap[student._id] === 'present' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(244, 63, 94, 0.1)',
                          color: attendanceMap[student._id] === 'present' ? 'var(--success)' : 'var(--danger)',
                          border: `1px solid ${attendanceMap[student._id] === 'present' ? 'var(--success)' : 'var(--danger)'}`,
                          minWidth: '100px'
                        }}
                        onClick={() => toggleAttendance(student._id)}
                        disabled={new Date().getHours() >= 12}
                      >
                        {attendanceMap[student._id] === 'present' ? 'Present' : 'Absent'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default TeacherDashboard;
