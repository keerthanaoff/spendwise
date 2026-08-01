import React from 'react';
import { BarChart2, Sun, Moon, RefreshCw } from 'lucide-react';
import './Header.css';

export default function Header({ theme, toggleTheme, handleReset }) {
  return (
    <header className="spendwise-header">
      <div className="header-logo">
        <BarChart2 className="logo-icon" />
        <h1 className="logo-text">SPENDWISE // LEDGER</h1>
      </div>
      <div className="header-actions">
        <button 
          onClick={toggleTheme}
          className="action-btn"
          title="Toggle theme"
        >
          {theme === 'dark' ? <Sun className="btn-icon" /> : <Moon className="btn-icon" />}
        </button>
        <button 
          onClick={handleReset}
          className="action-btn"
          title="Reset dataset"
        >
          <RefreshCw className="btn-icon" />
        </button>
      </div>
    </header>
  );
}
