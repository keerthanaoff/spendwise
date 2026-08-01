import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DollarSign, Trash2, ArrowUpRight, ArrowDownRight, Moon, Sun, Award, RefreshCw, BarChart2 } from 'lucide-react';
import db from './data/db.json';

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('spendwise-theme') || 'dark');
  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem('spendwise-transactions');
    return saved ? JSON.parse(saved) : db.initialTransactions;
  });
  const [goal, setGoal] = useState(() => {
    const saved = localStorage.getItem('spendwise-goal');
    return saved ? JSON.parse(saved) : db.initialGoal;
  });

  const [form, setForm] = useState({ title: '', amount: '', type: 'expense', category: 'Food', date: new Date().toISOString().split('T')[0] });
  const [goalForm, setGoalForm] = useState({ title: goal.title, targetAmount: goal.targetAmount, savedAmount: goal.savedAmount });
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [filter, setFilter] = useState('all');

  // Sync theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('spendwise-theme', theme);
  }, [theme]);

  // Sync to localstorage
  useEffect(() => {
    localStorage.setItem('spendwise-transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('spendwise-goal', JSON.stringify(goal));
  }, [goal]);

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  // Add Transaction
  const handleAddTransaction = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.amount || parseFloat(form.amount) <= 0) return;
    const newTx = {
      id: Date.now().toString(),
      title: form.title,
      amount: parseFloat(form.amount),
      type: form.type,
      category: form.category,
      date: form.date
    };
    setTransactions(prev => [newTx, ...prev]);
    setForm({ title: '', amount: '', type: 'expense', category: 'Food', date: new Date().toISOString().split('T')[0] });
  };

  // Delete Transaction
  const handleDeleteTransaction = (id) => {
    setTransactions(prev => prev.filter(tx => tx.id !== id));
  };

  // Update Goal
  const handleSaveGoal = (e) => {
    e.preventDefault();
    setGoal({
      title: goalForm.title,
      targetAmount: parseFloat(goalForm.targetAmount) || 0,
      savedAmount: parseFloat(goalForm.savedAmount) || 0
    });
    setIsEditingGoal(false);
  };

  // Reset
  const handleReset = () => {
    if (window.confirm('Reset Ledger and Savings target?')) {
      setTransactions(db.initialTransactions);
      setGoal(db.initialGoal);
      setGoalForm({ title: db.initialGoal.title, targetAmount: db.initialGoal.targetAmount, savedAmount: db.initialGoal.savedAmount });
    }
  };

  // Metrics
  const totalIncome = transactions
    .filter(tx => tx.type === 'income')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalExpense = transactions
    .filter(tx => tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const netSavings = totalIncome - totalExpense;

  // Goal calculations
  const remainingGoalAmount = Math.max(0, goal.targetAmount - goal.savedAmount);
  const goalProgressPercentage = Math.min(100, Math.round((goal.savedAmount / goal.targetAmount) * 100)) || 0;

  // Monthly Forecast
  // To keep it simple, we assume the net savings logged is equivalent to the monthly rate.
  // If user logs positive income, we project how long to reach target.
  const averageMonthlySavings = netSavings > 0 ? netSavings : 0;
  const monthsToGoal = averageMonthlySavings > 0 ? (remainingGoalAmount / averageMonthlySavings).toFixed(1) : null;

  // Filtered transactions
  const filteredTxs = transactions.filter(tx => {
    if (filter === 'all') return true;
    return tx.type === filter;
  });

  return (
    <div className="min-h-screen p-4 md:p-8 flex flex-col items-center">
      {/* Header */}
      <header className="w-full max-w-6xl flex justify-between items-center mb-8 pb-4 border-b border-[var(--border-color)]">
        <div className="flex items-center gap-3">
          <BarChart2 className="w-8 h-8 text-[var(--accent-color)]" />
          <h1 className="text-xl font-bold tracking-widest font-mono">SPENDWISE // LEDGER</h1>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={toggleTheme}
            className="p-2 border border-[var(--border-color)] rounded-lg hover:bg-[var(--border-color)] transition-all flex items-center justify-center"
            title="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          <button 
            onClick={handleReset}
            className="p-2 border border-[var(--border-color)] rounded-lg hover:bg-[var(--border-color)] transition-all flex items-center justify-center"
            title="Reset dataset"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Layout Grid */}
      <main className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Hand: Controls & Input Forms (5 Columns) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* New Transaction Form */}
          <div className="glass p-6 space-y-4">
            <h2 className="text-sm font-bold font-mono tracking-wider border-b border-[var(--border-color)] pb-2">// LOG TRANSACTION</h2>
            <form onSubmit={handleAddTransaction} className="space-y-4">
              <div className="flex gap-2 p-0.5 border border-[var(--border-color)] rounded bg-[var(--bg-main)]">
                <button
                  type="button"
                  onClick={() => setForm(f => ({ ...f, type: 'expense' }))}
                  className={`w-1/2 py-1.5 text-xs font-mono rounded transition-all uppercase ${
                    form.type === 'expense' 
                      ? 'bg-[var(--accent-color)] text-[var(--text-inverted)] font-bold' 
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  Expense
                </button>
                <button
                  type="button"
                  onClick={() => setForm(f => ({ ...f, type: 'income' }))}
                  className={`w-1/2 py-1.5 text-xs font-mono rounded transition-all uppercase ${
                    form.type === 'income' 
                      ? 'bg-[var(--accent-color)] text-[var(--text-inverted)] font-bold' 
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  Income
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-[10px] font-mono text-[var(--text-muted)] uppercase mb-1">Title</label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                    placeholder="e.g., Weekly groceries"
                    className="w-full bg-[var(--bg-main)] border border-[var(--border-color)] text-[var(--text-primary)] rounded px-3 py-2 text-xs focus:border-[var(--border-color-active)] outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-mono text-[var(--text-muted)] uppercase mb-1">Amount ($)</label>
                    <input
                      type="number"
                      required
                      step="0.01"
                      min="0.01"
                      value={form.amount}
                      onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
                      placeholder="0.00"
                      className="w-full bg-[var(--bg-main)] border border-[var(--border-color)] text-[var(--text-primary)] rounded px-3 py-2 text-xs focus:border-[var(--border-color-active)] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-[var(--text-muted)] uppercase mb-1">Category</label>
                    <select
                      value={form.category}
                      onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                      className="w-full bg-[var(--bg-main)] border border-[var(--border-color)] text-[var(--text-primary)] rounded px-3 py-2 text-xs focus:border-[var(--border-color-active)] outline-none"
                    >
                      {db.categories.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-mono text-[var(--text-muted)] uppercase mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={form.date}
                    onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                    className="w-full bg-[var(--bg-main)] border border-[var(--border-color)] text-[var(--text-primary)] rounded px-3 py-2 text-xs focus:border-[var(--border-color-active)] outline-none"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-2 bg-[var(--accent-color)] text-[var(--text-inverted)] hover:opacity-90 border border-transparent rounded font-mono font-bold text-xs"
              >
                SUBMIT LOG
              </button>
            </form>
          </div>

          {/* Savings Goal Tracker Panel */}
          <div className="glass p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-[var(--border-color)] pb-2">
              <h2 className="text-sm font-bold font-mono tracking-wider">// TARGET SAVINGS</h2>
              {!isEditingGoal && (
                <button
                  onClick={() => setIsEditingGoal(true)}
                  className="text-xs font-mono text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  EDIT
                </button>
              )}
            </div>

            {isEditingGoal ? (
              <form onSubmit={handleSaveGoal} className="space-y-3">
                <div>
                  <label className="block text-[10px] font-mono text-[var(--text-muted)] uppercase mb-1">Goal Label</label>
                  <input
                    type="text"
                    required
                    value={goalForm.title}
                    onChange={e => setGoalForm(g => ({ ...g, title: e.target.value }))}
                    className="w-full bg-[var(--bg-main)] border border-[var(--border-color)] text-[var(--text-primary)] rounded px-3 py-2 text-xs focus:border-[var(--border-color-active)] outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-mono text-[var(--text-muted)] uppercase mb-1">Target ($)</label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={goalForm.targetAmount}
                      onChange={e => setGoalForm(g => ({ ...g, targetAmount: e.target.value }))}
                      className="w-full bg-[var(--bg-main)] border border-[var(--border-color)] text-[var(--text-primary)] rounded px-3 py-2 text-xs focus:border-[var(--border-color-active)] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-[var(--text-muted)] uppercase mb-1">Initial Saved ($)</label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={goalForm.savedAmount}
                      onChange={e => setGoalForm(g => ({ ...g, savedAmount: e.target.value }))}
                      className="w-full bg-[var(--bg-main)] border border-[var(--border-color)] text-[var(--text-primary)] rounded px-3 py-2 text-xs focus:border-[var(--border-color-active)] outline-none"
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="w-1/2 py-2 bg-[var(--accent-color)] text-[var(--text-inverted)] hover:opacity-90 rounded font-mono font-bold text-xs"
                  >
                    SAVE
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setGoalForm({ title: goal.title, targetAmount: goal.targetAmount, savedAmount: goal.savedAmount });
                      setIsEditingGoal(false);
                    }}
                    className="w-1/2 py-2 border border-[var(--border-color)] text-[var(--text-primary)] hover:bg-[var(--border-color)] rounded font-mono font-bold text-xs"
                  >
                    CANCEL
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-bold tracking-tight">{goal.title}</h3>
                  <div className="flex justify-between text-xs text-[var(--text-muted)] font-mono mt-1">
                    <span>SAVED: ${goal.savedAmount}</span>
                    <span>TARGET: ${goal.targetAmount}</span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="space-y-1">
                  <div className="h-2 w-full bg-[var(--bg-main)] border border-[var(--border-color)] rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${goalProgressPercentage}%` }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                      className="h-full bg-[var(--accent-color)]"
                    />
                  </div>
                  <div className="text-right text-[10px] font-mono text-[var(--text-muted)]">
                    {goalProgressPercentage}% COMPLETED
                  </div>
                </div>

                {/* Forecast box */}
                <div className="p-3 border border-[var(--border-color)] rounded bg-[var(--bg-main)] space-y-2">
                  <h4 className="text-[10px] font-mono uppercase text-[var(--text-muted)] flex items-center gap-1">
                    <Award className="w-3.5 h-3.5" /> Projection Analysis
                  </h4>
                  {monthsToGoal ? (
                    <p className="text-xs leading-relaxed text-slate-300">
                      Based on your logged net savings (<strong>${netSavings.toFixed(2)}</strong>), you save an average of <strong>${averageMonthlySavings.toFixed(2)}</strong> monthly. At this pace, you will reach your goal of <strong>${goal.title}</strong> in approximately <strong className="text-[var(--text-primary)]">{monthsToGoal} months</strong>.
                    </p>
                  ) : (
                    <p className="text-xs leading-relaxed text-red-500 font-mono">
                      [WARN]: Net savings is flat or negative. Increase income or trim expenses to calculate a projection timeline.
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Hand: Dashboard Metrics & Ledger (7 Columns) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* KPI Dashboard Metrics Grid */}
          <div className="grid grid-cols-3 gap-4">
            <div className="glass p-4">
              <span className="block text-[10px] font-mono text-[var(--text-muted)] uppercase">// INCOME</span>
              <span className="text-base md:text-lg font-bold font-mono tracking-tight flex items-center text-green-500 mt-1">
                <ArrowUpRight className="w-4 h-4 mr-0.5 shrink-0" />
                ${totalIncome.toFixed(2)}
              </span>
            </div>
            <div className="glass p-4">
              <span className="block text-[10px] font-mono text-[var(--text-muted)] uppercase">// EXPENSES</span>
              <span className="text-base md:text-lg font-bold font-mono tracking-tight flex items-center text-red-500 mt-1">
                <ArrowDownRight className="w-4 h-4 mr-0.5 shrink-0" />
                ${totalExpense.toFixed(2)}
              </span>
            </div>
            <div className="glass p-4">
              <span className="block text-[10px] font-mono text-[var(--text-muted)] uppercase">// NET SAVINGS</span>
              <span className={`text-base md:text-lg font-bold font-mono tracking-tight flex items-center mt-1 ${netSavings >= 0 ? 'text-white' : 'text-red-500'}`}>
                ${netSavings.toFixed(2)}
              </span>
            </div>
          </div>

          {/* Ledger History List */}
          <div className="glass p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-[var(--border-color)] pb-2">
              <h2 className="text-sm font-bold font-mono tracking-wider">// LEDGER LOGS</h2>
              
              {/* Filters */}
              <div className="flex gap-2 text-[10px] font-mono">
                {['all', 'income', 'expense'].map(opt => (
                  <button
                    key={opt}
                    onClick={() => setFilter(opt)}
                    className={`px-2 py-0.5 border rounded uppercase ${
                      filter === opt 
                        ? 'border-[var(--accent-color)] bg-[var(--accent-color)] text-[var(--text-inverted)]' 
                        : 'border-[var(--border-color)] text-[var(--text-muted)] hover:border-[var(--border-color-active)]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            {/* List */}
            <div className="max-h-[360px] overflow-y-auto pr-1 space-y-2">
              <AnimatePresence initial={false}>
                {filteredTxs.map(tx => (
                  <motion.div
                    key={tx.id}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    transition={{ duration: 0.15 }}
                    className="flex justify-between items-center p-3 border border-[var(--border-color)] rounded bg-[var(--bg-surface-elevated)] hover:border-[var(--border-color-active)] transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-1.5 rounded-full ${
                        tx.type === 'income' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'
                      }`}>
                        {tx.type === 'income' ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold">{tx.title}</h4>
                        <div className="flex items-center gap-2 text-[10px] text-[var(--text-muted)] font-mono mt-0.5">
                          <span>{tx.category}</span>
                          <span>•</span>
                          <span>{tx.date}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className={`text-xs font-mono font-bold ${
                        tx.type === 'income' ? 'text-green-500' : 'text-red-500'
                      }`}>
                        {tx.type === 'income' ? '+' : '-'}${tx.amount.toFixed(2)}
                      </span>
                      <button
                        onClick={() => handleDeleteTransaction(tx.id)}
                        className="p-1 text-[var(--text-muted)] hover:text-red-500 hover:border-red-500 border border-transparent rounded transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {filteredTxs.length === 0 && (
                <div className="text-center py-8 text-xs text-[var(--text-muted)] font-mono">
                  NO LEDGER ENTRIES RECORDED
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
