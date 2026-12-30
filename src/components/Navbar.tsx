import React, { useState } from 'react';
import { ArrowLeft, Sun, Moon, ShieldCheck, LogOut, User } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { getMultimediaReturnUrl } from '../lib/supabaseClient';
import LoginModal from './LoginModal';
import './Navbar.css';

const Navbar: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { isAdmin, logout } = useAuth();
  const [loginOpen, setLoginOpen] = useState(false);

  return (
    <>
      <header className="alabanzas-navbar">
        <div className="alabanzas-navbar-inner">
          <div className="alabanzas-brand">
            <img
              src="/logo-icj-media.jpg"
              alt="ICJ Media Josué Santa Ana TV"
              className="brand-logo-img"
            />
            <div className="brand-titles">
              <span className="brand-main">
                Libro de <span className="brand-accent">Alabanzas</span>
              </span>
              <span className="brand-sub">ICJ Ministerio Multimedia</span>
            </div>
          </div>

          <div className="alabanzas-nav-actions">
            <a
              href={getMultimediaReturnUrl()}
              className="btn-back-multimedia"
              title="Ir al sitio principal de ICJ Multimedia"
            >
              <ArrowLeft size={16} />
              <span>ICJ Multimedia</span>
            </a>

            <button
              type="button"
              onClick={toggleTheme}
              className="icon-btn"
              title={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              aria-label="Cambiar tema"
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {isAdmin ? (
              <div className="admin-pill">
                <ShieldCheck size={15} />
                <span>Admin</span>
                <button
                  type="button"
                  onClick={logout}
                  className="logout-mini"
                  title="Cerrar sesión de administrador"
                  aria-label="Cerrar sesión"
                >
                  <LogOut size={14} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setLoginOpen(true)}
                className="btn-login-nav"
              >
                <User size={15} />
                <span>Acceso Admin</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {loginOpen && <LoginModal onClose={() => setLoginOpen(false)} />}
    </>
  );
};

export default Navbar;
