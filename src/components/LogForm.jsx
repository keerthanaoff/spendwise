import React, { useState } from 'react';
import './LogForm.css';

export default function LogForm({ categories, handleAddTransaction }) {
  const [form, setForm] = useState({ 
    title: '', 
    amount: '', 
    type: 'expense', 
    category: 'Food', 
    date: new Date().toISOString().split('T')[0] 
  });

  const onSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.amount || parseFloat(form.amount) <= 0) return;
    handleAddTransaction({
      title: form.title,
      amount: parseFloat(form.amount),
      type: form.type,
      category: form.category,
      date: form.date
    });
    setForm({ 
      title: '', 
      amount: '', 
      type: 'expense', 
      category: 'Food', 
      date: new Date().toISOString().split('T')[0] 
    });
  };

  return (
    <div className="log-form-container glass">
      <h2 className="panel-title font-mono">// LOG TRANSACTION</h2>
      <form onSubmit={onSubmit} className="log-form">
        <div className="type-toggle-bar">
          <button
            type="button"
            onClick={() => setForm(f => ({ ...f, type: 'expense' }))}
            className={`toggle-btn font-mono uppercase ${form.type === 'expense' ? 'active' : ''}`}
          >
            Expense
          </button>
          <button
            type="button"
            onClick={() => setForm(f => ({ ...f, type: 'income' }))}
            className={`toggle-btn font-mono uppercase ${form.type === 'income' ? 'active' : ''}`}
          >
            Income
          </button>
        </div>

        <div className="inputs-stack">
          <div className="input-group">
            <label className="input-label font-mono">Title</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              placeholder="e.g., Weekly groceries"
              className="text-input"
            />
          </div>
          
          <div className="grid-cols-2">
            <div className="input-group">
              <label className="input-label font-mono">Amount (₹)</label>
              <input
                type="number"
                required
                step="0.01"
                min="0.01"
                value={form.amount}
                onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
                placeholder="0.00"
                className="text-input"
              />
            </div>
            <div className="input-group">
              <label className="input-label font-mono">Category</label>
              <select
                value={form.category}
                onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                className="select-input"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label font-mono">Date</label>
            <input
              type="date"
              required
              value={form.date}
              onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
              className="text-input"
            />
          </div>
        </div>

        <button
          type="submit"
          className="submit-log-btn font-mono"
        >
          SUBMIT LOG
        </button>
      </form>
    </div>
  );
}
