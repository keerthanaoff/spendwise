import React, { useState, useEffect } from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import Header from '../components/Header';
import LogForm from '../components/LogForm';
import GoalTracker from '../components/GoalTracker';
import LedgerTable from '../components/LedgerTable';
import db from '../data/db.json';
import './LedgerDashboard.css';

export default function LedgerDashboard() {
  const [theme, setTheme] = useState(() => localStorage.getItem('spendwise-theme') || 'dark');
  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem('spendwise-transactions');
    return saved ? JSON.parse(saved) : db.initialTransactions;
  });
  const [goal, setGoal] = useState(() => {
    const saved = localStorage.getItem('spendwise-goal');
    return saved ? JSON.parse(saved) : db.initialGoal;
  });
  
  const [filter, setFilter] = useState('all');

  // Sync theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('spendwise-theme', theme);
  }, [theme]);

  // Sync state
  useEffect(() => {
    localStorage.setItem('spendwise-transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('spendwise-goal', JSON.stringify(goal));
  }, [goal]);

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  const handleAddTransaction = (newTx) => {
    const tx = {
      ...newTx,
      id: Date.now().toString()
    };
    setTransactions(prev => [tx, ...prev]);
  };

  const handleDeleteTransaction = (id) => {
    setTransactions(prev => prev.filter(tx => tx.id !== id));
  };

  const handleReset = () => {
    if (window.confirm('Reset Ledger and Savings target?')) {
      setTransactions(db.initialTransactions);
      setGoal(db.initialGoal);
    }
  };

  const totalIncome = transactions
    .filter(tx => tx.type === 'income')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalExpense = transactions
    .filter(tx => tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const netSavings = totalIncome - totalExpense;

  return (
    <div className="ledger-dashboard-page">
      <Header 
        theme={theme}
        toggleTheme={toggleTheme}
        handleReset={handleReset}
      />

      <div className="dashboard-grid">
        
        {/* Left column controls */}
        <div className="left-column">
          <LogForm 
            categories={db.categories}
            handleAddTransaction={handleAddTransaction}
          />
          
          <GoalTracker 
            goal={goal}
            setGoal={setGoal}
            netSavings={netSavings}
          />
        </div>

        {/* Right column displays */}
        <div className="right-column">
          
          {/* KPI Dashboard */}
          <div className="kpi-grid">
            <div className="kpi-card glass">
              <span className="kpi-label font-mono">// INCOME</span>
              <span className="kpi-value income font-mono">
                <ArrowUpRight className="kpi-icon" />
                ₹{totalIncome.toFixed(2)}
              </span>
            </div>
            <div className="kpi-card glass">
              <span className="kpi-label font-mono">// EXPENSES</span>
              <span className="kpi-value expense font-mono">
                <ArrowDownRight className="kpi-icon" />
                ₹{totalExpense.toFixed(2)}
              </span>
            </div>
            <div className="kpi-card glass">
              <span className="kpi-label font-mono">// NET SAVINGS</span>
              <span className={`kpi-value font-mono ${netSavings >= 0 ? '' : 'expense'}`}>
                ₹{netSavings.toFixed(2)}
              </span>
            </div>
          </div>

          <LedgerTable 
            transactions={transactions}
            handleDeleteTransaction={handleDeleteTransaction}
            filter={filter}
            setFilter={setFilter}
          />
        </div>
      </div>
    </div>
  );
}
