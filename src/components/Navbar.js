// src/components/Navbar.js
import React, { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaUserCircle } from 'react-icons/fa';
import { Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const activeLinkStyle = {
    color: '#2563eb',
    textDecoration: 'underline',
    textDecorationThickness: '2px',
    textUnderlineOffset: '6px',
  };

  const handleLogout = () => {
      logout();
      setIsMenuOpen(false);
      navigate('/login');
  };

  const closeMenu = () => setIsMenuOpen(false);

  // NEW: This function determines the style for Login/Register buttons
  const getAuthLinkClassName = ({ isActive }) => {
    const baseClasses = "px-5 py-2.5 rounded-md font-semibold text-lg transition-colors duration-200";
    if (isActive) {
      // Style for the active page (e.g., when on /login, the Login button is blue)
      return `${baseClasses} bg-primary text-white`;
    }
    // Default style for inactive links
    return `${baseClasses} bg-transparent text-text-secondary hover:text-primary`;
  };

  return (
    <nav className="bg-surface shadow-sm border-b border-border-color sticky top-0 z-50 relative">
      <div className="container mx-auto px-8 h-20 flex justify-between items-center">
        
        <Link to="/" onClick={closeMenu} className="flex items-center space-x-4 text-2xl font-bold text-text-primary">
          <img src="/logo.png" alt="Smart Events Logo" className="h-10 w-10 object-contain" />
          <span>Tagsol Nova LLP Schools</span>
        </Link>
        
        {/* --- Desktop Menu --- */}
        <div className="hidden md:flex items-center space-x-4">
            <NavLink 
              to="/" 
              className="text-lg text-text-secondary hover:text-primary transition-colors duration-200"
              style={({ isActive }) => isActive ? activeLinkStyle : undefined}
              end // Prevents "Home" from being active on all pages
            >
              Home
            </NavLink>

            {isAuthenticated && user.role === 'admin' && (
                <NavLink 
                  to="/create-event" 
                  className="text-lg text-text-secondary hover:text-primary transition-colors duration-200"
                  style={({ isActive }) => isActive ? activeLinkStyle : undefined}
                >
                  Create Event
                </NavLink>
            )}

            {isAuthenticated ? (
                <div className="flex items-center space-x-4">
                    <span className="flex items-center">
                        <FaUserCircle size={24} className="text-text-secondary mr-2" />
                        <span className="font-semibold text-text-primary text-lg">{user.name}</span>
                    </span>
                    <button onClick={handleLogout} className="text-lg text-text-secondary hover:text-primary font-semibold">Logout</button>
                </div>
            ) : (
                <div className="flex items-center space-x-2">
                    {/* UPDATED: Both NavLinks now use the dynamic className function */}
                    <NavLink to="/login" className={getAuthLinkClassName}>Login</NavLink>
                    <NavLink to="/register" className={getAuthLinkClassName}>Register</NavLink>
                </div>
            )}
        </div>

        {/* --- Mobile Menu Button --- */}
        <div className="md:hidden">
            <button onClick={() => setIsMenuOpen(!isMenuOpen)}>
                {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
        </div>
      </div>

      {/* --- Mobile Menu Panel --- */}
      <AnimatePresence>
        {isMenuOpen && (
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="md:hidden absolute top-full left-0 w-full bg-surface shadow-lg border-t border-border-color"
            >
                <div className="flex flex-col px-4 pt-2 pb-4 space-y-2">
                    <NavLink 
                      to="/" 
                      onClick={closeMenu} 
                      className="py-3 text-lg text-text-secondary hover:text-primary rounded-md px-3"
                      style={({ isActive }) => isActive ? activeLinkStyle : undefined}
                      end
                    >
                      Home
                    </NavLink>

                    {isAuthenticated && user.role === 'admin' && (
                        <NavLink 
                          to="/create-event" 
                          onClick={closeMenu} 
                          className="py-3 text-lg text-text-secondary hover:text-primary rounded-md px-3"
                          style={({ isActive }) => isActive ? activeLinkStyle : undefined}
                        >
                          Create Event
                        </NavLink>
                    )}

                    {isAuthenticated ? (
                        <>
                            <div className="py-3 flex items-center border-b border-border-color">
                                <FaUserCircle size={24} className="text-text-secondary mr-2" />
                                <span className="font-semibold text-text-primary text-lg">{user.name}</span>
                            </div>
                            <button onClick={handleLogout} className="w-full text-left py-3 text-lg text-text-secondary hover:text-primary font-semibold">Logout</button>
                        </>
                    ) : (
                        <div className="flex flex-col space-y-2 pt-2">
                            {/* UPDATED: Mobile links also use dynamic styling */}
                            <NavLink to="/login" onClick={closeMenu} className={({ isActive }) => `py-3 text-lg rounded-md text-center ${isActive ? 'bg-primary text-white' : 'text-text-secondary'}`}>Login</NavLink>
                            <NavLink to="/register" onClick={closeMenu} className={({ isActive }) => `py-3 text-lg rounded-md text-center ${isActive ? 'bg-primary text-white' : 'text-text-secondary'}`}>Register</NavLink>
                        </div>
                    )}
                </div>
            </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;