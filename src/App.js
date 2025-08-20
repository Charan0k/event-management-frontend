// src/App.js
import React from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CertificateProvider } from './context/CertificateContext';
import Navbar from './components/Navbar';
import AppRouter from './routes/AppRouter';
import ScrollToTop from './components/ScrollToTop';

function App() {
  return (
    <AuthProvider>
      <CertificateProvider>
        <Router>
          <ScrollToTop />
          {/* UPDATED: This container now uses a flexbox column layout to control scrolling */}
          <div className="bg-background h-screen flex flex-col">
            <Navbar />
            {/* UPDATED: The <main> tag is now the scrollable area */}
            <main className="flex-grow overflow-y-auto">
              <AppRouter />
            </main>
          </div>
        </Router>
      </CertificateProvider>
    </AuthProvider>
  );
}

export default App;