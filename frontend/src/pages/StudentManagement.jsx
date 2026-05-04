import React, { useState, useEffect, useRef, useContext } from 'react';
import api from '../utils/api';
import { AuthContext } from '../context/AuthContext';
import { Plus, Camera, X, Trash2, User, Search, GraduationCap, Upload } from 'lucide-react';

const StudentManagement = () => {
  const { user } = useContext(AuthContext);
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedClass, setSelectedClass] = useState('');
  
  // Registration Form State
  const [formData, setFormData] = useState({
    name: '', admissionId: '', classId: '', photo: ''
  });

  // Photo State
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);

  useEffect(() => {
    fetchClasses();
  }, []);

  useEffect(() => {
    if (selectedClass) {
      fetchStudents(selectedClass);
    } else {
      setStudents([]);
    }
  }, [selectedClass]);

  const fetchClasses = async () => {
    try {
      const res = await api.get('/classes');
      setClasses(res.data);
      if (res.data.length > 0) {
        setSelectedClass(res.data[0]._id);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const fetchStudents = async (classId) => {
    setLoading(true);
    try {
      const res = await api.get(`/students?classId=${classId}`);
      setStudents(res.data);
      setLoading(false);
    } catch (error) {
      console.error(error);
      setLoading(false);
    }
  };

  const handleCreateStudent = async (e) => {
    e.preventDefault();
    try {
      await api.post('/students', formData);
      setShowForm(false);
      setFormData({ name: '', admissionId: '', classId: selectedClass, photo: '' });
      fetchStudents(selectedClass);
    } catch (error) {
      alert(error.response?.data?.message || 'Error creating student');
    }
  };

  const handleDeleteStudent = async (id) => {
    if (!window.confirm("Are you sure you want to delete this student?")) return;
    try {
      await api.delete(`/students/${id}`);
      fetchStudents(selectedClass);
    } catch (error) {
      alert(error.response?.data?.message || 'Error deleting student');
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) videoRef.current.srcObject = stream;
      setIsCameraOpen(true);
    } catch (err) {
      alert('Failed to access camera');
    }
  };

  const captureImage = () => {
    const context = canvasRef.current.getContext('2d');
    canvasRef.current.width = videoRef.current.videoWidth;
    canvasRef.current.height = videoRef.current.videoHeight;
    context.drawImage(videoRef.current, 0, 0, canvasRef.current.width, canvasRef.current.height);
    const imageBase64 = canvasRef.current.toDataURL('image/jpeg');
    setFormData({ ...formData, photo: imageBase64 });
    closeCamera();
  };

  const closeCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(track => track.stop());
    }
    setIsCameraOpen(false);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, photo: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
        <div>
          <h2 className="text-gradient" style={{ fontSize: '2rem' }}>Student Management</h2>
          <p className="text-secondary">Register and manage student profiles</p>
        </div>
        <button className="btn btn-primary" onClick={() => {
          setFormData({ ...formData, classId: selectedClass });
          setShowForm(!showForm);
        }}>
          {showForm ? <X size={18} /> : <Plus size={18} />}
          <span>{showForm ? 'Cancel' : 'Register Student'}</span>
        </button>
      </div>

      <div className="glass-card" style={{ marginBottom: '2.5rem', padding: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ width: '42px', height: '42px', background: 'var(--primary-glow)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)' }}>
            <GraduationCap size={20} />
          </div>
          <div style={{ flex: 1 }}>
            <label className="form-label" style={{ marginBottom: '0.25rem' }}>Select Class</label>
            <select className="form-control" style={{ maxWidth: '300px' }} value={selectedClass} onChange={e => setSelectedClass(e.target.value)}>
              {classes.map(c => (
                <option key={c._id} value={c._id}>{c.classId} — Grade {c.grade}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {showForm && (
        <div className="glass-card animate-fade-in" style={{ marginBottom: '2.5rem', padding: '2rem' }}>
          <h3 style={{ marginBottom: '1.5rem' }}>Add New Student</h3>
          <form onSubmit={handleCreateStudent} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input type="text" className="form-control" placeholder="e.g. Rahul Sharma" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
            </div>
            <div className="form-group">
              <label className="form-label">Admission ID</label>
              <input type="text" className="form-control" placeholder="e.g. 1234" value={formData.admissionId} onChange={e => setFormData({...formData, admissionId: e.target.value})} required />
            </div>
            <div className="form-group">
              <label className="form-label">Assign to Class</label>
              <select className="form-control" value={formData.classId} onChange={e => setFormData({...formData, classId: e.target.value})} required>
                <option value="">Select Class</option>
                {classes.map(c => (
                  <option key={c._id} value={c._id}>{c.classId} — Grade {c.grade}</option>
                ))}
              </select>
            </div>
            <div className="form-group" style={{ gridColumn: 'span 2' }}>
              <label className="form-label">Student Photo</label>
              <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                <div style={{ width: '120px', height: '120px', borderRadius: '12px', background: 'var(--glass-heavy)', border: '1px solid var(--border)', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {formData.photo ? (
                    <img src={formData.photo} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <User size={40} className="text-muted" />
                  )}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <button type="button" className="btn btn-secondary" onClick={startCamera}>
                    <Camera size={18} /> Capture Photo
                  </button>
                  <label className="btn btn-secondary" style={{ cursor: 'pointer' }}>
                    <Upload size={18} /> Upload Photo
                    <input type="file" style={{ display: 'none' }} accept="image/*" onChange={handleFileUpload} />
                  </label>
                </div>
              </div>
            </div>

            {isCameraOpen && (
              <div style={{ gridColumn: 'span 2', textAlign: 'center' }}>
                <video ref={videoRef} autoPlay playsInline style={{ width: '300px', borderRadius: '12px', border: '1px solid var(--border)' }}></video>
                <canvas ref={canvasRef} style={{ display: 'none' }}></canvas>
                <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'center', gap: '1rem' }}>
                  <button type="button" className="btn btn-primary" onClick={captureImage}>Capture</button>
                  <button type="button" className="btn btn-secondary" onClick={closeCamera}>Cancel</button>
                </div>
              </div>
            )}

            <div style={{ gridColumn: 'span 2', display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Discard</button>
              <button type="submit" className="btn btn-primary">Save Profile</button>
            </div>
          </form>
        </div>
      )}

      <div className="glass-card" style={{ overflow: 'hidden' }}>
        <div className="table-container" style={{ border: 'none' }}>
          <table>
            <thead>
              <tr>
                <th style={{ width: '80px' }}>Roll No</th>
                <th>Student Profile</th>
                <th>Admission ID</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="4" style={{ textAlign: 'center', padding: '2rem' }}>Loading students...</td></tr>
              ) : students.length === 0 ? (
                <tr><td colSpan="4" style={{ textAlign: 'center', padding: '2rem' }}>No students found in this class.</td></tr>
              ) : (
                students.map(student => (
                  <tr key={student._id}>
                    <td><span className="badge badge-info" style={{ width: '30px', textAlign: 'center' }}>{student.rollNo}</span></td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'var(--glass-heavy)', overflow: 'hidden', border: '1px solid var(--border)' }}>
                          {student.photo ? (
                            <img src={student.photo} alt={student.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : (
                            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', color: 'var(--primary)' }}>
                              {student.name.charAt(0)}
                            </div>
                          )}
                        </div>
                        <div style={{ fontWeight: '600' }}>{student.name}</div>
                      </div>
                    </td>
                    <td><span className="text-secondary">{student.admissionId}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                        {user?.role === 'admin' && (
                          <button className="btn btn-secondary" style={{ padding: '0.5rem', borderRadius: '10px', color: 'var(--danger)' }} title="Delete" onClick={() => handleDeleteStudent(student._id)}>
                            <Trash2 size={16} />
                          </button>
                        )}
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

export default StudentManagement;
