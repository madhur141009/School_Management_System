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

      {/* Sidebar (Mobile Only) */}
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
          <button className="mobile-close" onClick={closeSidebar}>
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
          <div style={{ padding: '1rem', borderTop: '1px solid var(--border)', marginTop: '1rem' }}>
            <button className="btn btn-danger" onClick={handleLogout} style={{ width: '100%', gap: '0.75rem' }}>
              <LogOut size={16} /> Logout
            </button>
          </div>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="main-content" style={{ marginLeft: window.innerWidth > 1024 ? '0' : 'var(--sidebar-width)' }}>
        {/* Topbar / Horizontal Nav */}
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button className="mobile-toggle" onClick={toggleSidebar} style={{ background: 'none', border: 'none', color: 'var(--text-primary)', cursor: 'pointer' }}>
              <Menu size={24} />
            </button>
            <div className="desktop-logo" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
               <BrainCircuit size={28} className="text-primary" />
               <h3 className="text-gradient" style={{ fontSize: '1.25rem', margin: 0 }}>Smart School AI</h3>
            </div>
          </div>

          <nav className="desktop-nav">
            {navItems.map((item) => (
              <Link 
                key={item.path} 
                to={item.path} 
                className={`desktop-nav-item ${location.pathname === item.path ? 'active' : ''}`}
              >
                {item.icon}
                <span>{item.name}</span>
              </Link>
            ))}
          </nav>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div className="user-profile-nav" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ textAlign: 'right', display: window.innerWidth > 768 ? 'block' : 'none' }}>
                <p style={{ fontSize: '0.875rem', fontWeight: '600', margin: 0 }}>{user?.name}</p>
                <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>{user?.role}</span>
              </div>
              <button 
                className="btn btn-secondary" 
                onClick={handleLogout}
                title="Logout"
                style={{ padding: '0.5rem', borderRadius: '10px' }}
              >
                <LogOut size={18} />
              </button>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="content-area animate-fade-in" style={{ padding: '2rem' }}>
          <Outlet />
        </div>
      </main>

      <style dangerouslySetInnerHTML={{ __html: `
        @media (min-width: 1025px) {
          .sidebar { display: none !important; }
          .main-content { margin-left: 0 !important; }
          .mobile-toggle { display: none !important; }
          .desktop-logo { display: flex !important; }
        }
        @media (max-width: 1024px) {
          .desktop-nav { display: none !important; }
          .desktop-logo { display: none !important; }
          .mobile-toggle { display: block !important; }
        }
      `}} />
    </div>
  );
};

export default Layout;
