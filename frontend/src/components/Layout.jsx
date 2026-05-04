import React, { useContext, useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LayoutDashboard, Users, Calendar, BrainCircuit, LogOut, Camera, Menu, X, Bell, Search, User, GraduationCap, Layers, ClipboardList } from 'lucide-react';

const Layout = () => {
  const { user, logout } = useContext(AuthContext);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();

  const handleLogout = () => {
    logout();
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  const navItems = user?.role === 'admin' ? [
    { name: 'Dashboard', path: '/', icon: <LayoutDashboard size={20} /> },
    { name: 'Classes', path: '/classes', icon: <Layers size={20} /> },
    { name: 'Teachers', path: '/teachers', icon: <Users size={20} /> },
    { name: 'Students', path: '/students', icon: <GraduationCap size={20} /> },
    { name: 'Timetable', path: '/timetable', icon: <Calendar size={20} /> },
    { name: 'AI Substitutions', path: '/ai-substitutions', icon: <BrainCircuit size={20} /> },
    { name: 'Attendance Reports', path: '/attendance-reports', icon: <ClipboardList size={20} /> },
    { name: 'Attendance Kiosk', path: '/kiosk', icon: <Camera size={20} /> },
  ] : [
    { name: 'Dashboard', path: '/', icon: <LayoutDashboard size={20} /> },
    { name: 'Students', path: '/students', icon: <GraduationCap size={20} /> },
  ];

  return (
    <div className={`app-layout ${isSidebarOpen ? 'sidebar-open' : ''}`}>
      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div 
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            backdropFilter: 'blur(4px)',
            zIndex: 999
          }} 
          onClick={closeSidebar}
        ></div>
      )}

      {/* Sidebar */}
      <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div style={{
            width: '40px',
            height: '40px',
            background: 'var(--primary)',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 15px var(--primary-glow)'
          }}>
            <BrainCircuit size={24} color="white" />
          </div>
          <h3 className="text-gradient" style={{ fontSize: '1.25rem' }}>Smart School AI</h3>
          <button className="mobile-close" onClick={closeSidebar} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
            <X size={24} />
          </button>
        </div>
        
        <nav className="sidebar-nav">
          <p style={{ padding: '0 1rem 0.75rem', fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Main Menu
          </p>
          {navItems.map((item) => (
            <Link 
              key={item.path} 
              to={item.path} 
              className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
              onClick={closeSidebar}
            >
              {item.icon}
              <span>{item.name}</span>
            </Link>
          ))}
        </nav>

        <div style={{ padding: '1.5rem', borderTop: '1px solid var(--border)' }}>
          <div className="glass-card" style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'var(--glass-heavy)', display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center' }}>
              <User size={18} className="text-secondary" />
            </div>
            <div style={{ overflow: 'hidden' }}>
              <p style={{ fontSize: '0.875rem', fontWeight: '600', color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</p>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>{user?.role}</p>
            </div>
          </div>
          <button className="btn btn-secondary" onClick={handleLogout} style={{ width: '100%', marginTop: '1rem', gap: '0.75rem' }}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {/* Topbar */}
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <button className="mobile-toggle" onClick={toggleSidebar} style={{ background: 'none', border: 'none', color: 'var(--text-primary)', cursor: 'pointer', display: 'none' }}>
              <Menu size={24} />
            </button>
            <div style={{ position: 'relative', display: 'none' /* Hidden for now */ }}>
              <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input 
                type="text" 
                placeholder="Search..." 
                className="form-control" 
                style={{ width: '300px', paddingLeft: '2.75rem', height: '42px', background: 'var(--glass)' }}
              />
            </div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '700' }}>
              {navItems.find(item => item.path === location.pathname)?.name || 'Dashboard'}
            </h2>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button className="btn btn-secondary" style={{ padding: '0.625rem', borderRadius: '12px' }}>
              <Bell size={20} />
            </button>
            <div style={{ height: '24px', width: '1px', background: 'var(--border)', margin: '0 0.5rem' }}></div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ textAlign: 'right', display: 'none' /* Responsive */ }}>
                <p style={{ fontSize: '0.875rem', fontWeight: '600' }}>{user?.name}</p>
                <span className="badge badge-info" style={{ fontSize: '10px' }}>{user?.role}</span>
              </div>
              <div style={{ 
                width: '42px', 
                height: '42px', 
                borderRadius: '12px', 
                background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)',
                padding: '2px'
              }}>
                <div style={{ width: '100%', height: '100%', borderRadius: '10px', background: 'var(--bg-sidebar)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <User size={20} className="text-primary" />
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="content-area animate-fade-in">
          <Outlet />
        </div>
      </main>

      <style dangerouslySetInnerHTML={{ __html: `
        @media (max-width: 768px) {
          .mobile-toggle { display: block !important; }
        }
      `}} />
    </div>
  );
};

export default Layout;
