import React, { useState, useEffect, useRef } from 'react';
import api from '../utils/api';
import { Plus, Camera, X, Trash2, User, Search, GraduationCap, Upload } from 'lucide-react';

const TeacherManagement = () => {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  
  // Registration Form State
  const [formData, setFormData] = useState({
    name: '', email: '', password: 'password123', department: '', subjects: '', eligibleWings: [], eligibleGrades: '', maxDailyPeriods: 6
  });

  // Face Registration State
  const [registeringFaceFor, setRegisteringFaceFor] = useState(null); // teacher object
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [capturedImages, setCapturedImages] = useState([]);
  const [isCameraOpen, setIsCameraOpen] = useState(false);

  useEffect(() => {
    fetchTeachers();
  }, []);

  const fetchTeachers = async () => {
    try {
      const res = await api.get('/teachers');
      setTeachers(res.data);
      setLoading(false);
    } catch (error) {
      console.error(error);
      setLoading(false);
    }
  };

  const handleCreateTeacher = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        subjects: formData.subjects.split(',').map(s => s.trim()),
        eligibleGrades: formData.eligibleGrades.split(',').map(g => parseInt(g.trim())),
      };
      await api.post('/teachers', payload);
      setShowForm(false);
      fetchTeachers();
    } catch (error) {
      alert(error.response?.data?.message || 'Error creating teacher');
    }
  };

  const handleDeleteTeacher = async (id) => {
    if (!window.confirm("Are you sure you want to delete this teacher? This action cannot be undone.")) return;
    try {
      await api.delete(`/teachers/${id}`);
      fetchTeachers();
    } catch (error) {
      alert(error.response?.data?.message || 'Error deleting teacher');
    }
  };

  const startFaceRegistration = async (teacher) => {
    setRegisteringFaceFor(teacher);
    setCapturedImages([]);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setIsCameraOpen(true);
    } catch (err) {
      alert('Failed to access camera');
      setRegisteringFaceFor(null);
    }
  };

  const captureImage = () => {
    const context = canvasRef.current.getContext('2d');
    canvasRef.current.width = videoRef.current.videoWidth;
    canvasRef.current.height = videoRef.current.videoHeight;
    context.drawImage(videoRef.current, 0, 0, canvasRef.current.width, canvasRef.current.height);
    const imageBase64 = canvasRef.current.toDataURL('image/jpeg');
    setCapturedImages(prev => [...prev, imageBase64]);
  };

  const submitFaceRegistration = async () => {
    if (capturedImages.length < 3) {
      alert("Please capture at least 3 images for better accuracy.");
      return;
    }
    try {
      await api.post('/attendance/register-face', {
        teacherId: registeringFaceFor._id,
        images: capturedImages
      });
      alert('Face registered successfully!');
      closeCamera();
      fetchTeachers();
    } catch (error) {
      alert(error.response?.data?.message || 'Face registration failed');
    }
  };

  const closeCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach(track => track.stop());
    }
    setIsCameraOpen(false);
    setRegisteringFaceFor(null);
  };

  if (loading) return <div>Loading teachers...</div>;

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
        <div>
          <h2 className="text-gradient" style={{ fontSize: '2rem' }}>Teacher Management</h2>
          <p className="text-secondary">Onboard and manage faculty members</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)} style={{ height: 'fit-content' }}>
          {showForm ? <X size={18} /> : <Plus size={18} />}
          <span>{showForm ? 'Cancel' : 'Add New Teacher'}</span>
        </button>
      </div>

      {showForm && (
        <div className="glass-card animate-fade-in" style={{ marginBottom: '2.5rem', padding: '2rem' }}>
          <h3 style={{ marginBottom: '1.5rem' }}>Add New Teacher</h3>
          <form onSubmit={handleCreateTeacher} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input type="text" className="form-control" placeholder="e.g. John Doe" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
            </div>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input type="email" className="form-control" placeholder="john@school.com" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} required />
            </div>
            <div className="form-group" style={{ gridColumn: 'span 2' }}>
              <label className="form-label">Subjects</label>
              <input type="text" className="form-control" placeholder="e.g. Mathematics, Physics" value={formData.department} onChange={e => setFormData({...formData, department: e.target.value})} />
            </div>
            <div className="form-group">
              <label className="form-label">Eligible Wings</label>
              <select multiple className="form-control" onChange={e => {
                const options = [...e.target.selectedOptions];
                const values = options.map(option => option.value);
                setFormData({...formData, eligibleWings: values});
              }} style={{ height: '100px' }}>
                <option value="junior">Junior Wing</option>
                <option value="middle">Middle Wing</option>
                <option value="senior">Senior Wing</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Eligible Grades (comma separated)</label>
              <input type="text" className="form-control" value={formData.eligibleGrades} onChange={e => setFormData({...formData, eligibleGrades: e.target.value})} placeholder="e.g. 9, 10, 11" />
            </div>
            <div style={{ gridColumn: 'span 2', display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Discard</button>
              <button type="submit" className="btn btn-primary">Register Teacher</button>
            </div>
          </form>
        </div>
      )}

      {registeringFaceFor && (
        <div className="card" style={{ marginBottom: '2rem', position: 'relative' }}>
          <button className="btn btn-secondary" style={{ position: 'absolute', top: '1rem', right: '1rem', padding: '0.25rem' }} onClick={closeCamera}>
            <X size={18} />
          </button>
          <h3 style={{ textAlign: 'center' }}>Register Face: {registeringFaceFor.name}</h3>
          <p className="text-muted" style={{ textAlign: 'center', marginBottom: '1rem' }}>Capture at least 3 different angles.</p>
          
          <div style={{ display: 'flex', gap: '2rem', justifyContent: 'center', alignItems: 'flex-start' }}>
            <div>
              <video ref={videoRef} autoPlay playsInline style={{ width: '300px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}></video>
              <canvas ref={canvasRef} style={{ display: 'none' }}></canvas>
              <div style={{ textAlign: 'center', marginTop: '1rem', display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                <button className="btn btn-secondary" onClick={captureImage}>Capture Frame</button>
                <label className="btn btn-secondary" style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Upload size={16} /> Upload
                  <input type="file" style={{ display: 'none' }} accept="image/*" onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        setCapturedImages([...capturedImages, reader.result]);
                      };
                      reader.readAsDataURL(file);
                    }
                  }} />
                </label>
              </div>
            </div>
            
            <div style={{ width: '200px' }}>
              <h4>Captured ({capturedImages.length})</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '1rem' }}>
                {capturedImages.map((img, i) => (
                  <img key={i} src={img} alt={`Capture ${i}`} style={{ width: '100%', borderRadius: 'var(--radius-md)' }} />
                ))}
              </div>
              {capturedImages.length >= 3 && (
                <button className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} onClick={submitFaceRegistration}>
                  Submit Dataset
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="glass-card" style={{ overflow: 'hidden' }}>
        <div className="table-container" style={{ border: 'none' }}>
          <table>
            <thead>
              <tr>
                <th>Teacher Details</th>
                <th>Subjects</th>
                <th>Academic Wings</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {teachers.map(teacher => (
                <tr key={teacher._id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'var(--glass-heavy)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', color: 'var(--primary)' }}>
                        {teacher.name.charAt(0)}
                      </div>
                      <div>
                        <div style={{ fontWeight: '600' }}>{teacher.name}</div>
                        <div className="text-muted" style={{ fontSize: '0.75rem' }}>{teacher.email}</div>
                      </div>
                    </div>
                  </td>
                  <td><span className="text-secondary">{teacher.department || 'N/A'}</span></td>
                  <td>
                    <div className="text-muted" style={{ fontSize: '11px' }}>{teacher.eligibleWings.join(', ')}</div>
                  </td>
                  <td>
                    {teacher.hasRegisteredFace ? (
                      <span className="badge badge-success">Face Linked</span>
                    ) : (
                      <span className="badge badge-danger">No Face Data</span>
                    )}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                      <button className="btn btn-secondary" style={{ padding: '0.5rem', borderRadius: '10px' }} title="Register Face" onClick={() => startFaceRegistration(teacher)}>
                        <Camera size={16} />
                      </button>
                      <button className="btn btn-secondary" style={{ padding: '0.5rem', borderRadius: '10px', color: 'var(--danger)' }} title="Delete Teacher" onClick={() => handleDeleteTeacher(teacher._id)}>
                        <Trash2 size={16} />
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
  );
};

export default TeacherManagement;
