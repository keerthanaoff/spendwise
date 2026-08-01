import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import './LedgerTable.css';

export default function LedgerTable({ transactions, handleDeleteTransaction, filter, setFilter }) {
  const filteredTxs = transactions.filter(tx => {
    if (filter === 'all') return true;
    return tx.type === filter;
  });

  return (
    <div className="ledger-table-container glass">
      <div className="ledger-header">
        <h2 className="panel-title font-mono">// LEDGER LOGS</h2>
        <div className="filter-group font-mono">
          {['all', 'income', 'expense'].map(opt => (
            <button
              key={opt}
              onClick={() => setFilter(opt)}
              className={`filter-btn uppercase ${filter === opt ? 'active' : ''}`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      <div className="ledger-scroll-area">
        <AnimatePresence initial={false}>
          {filteredTxs.map(tx => (
            <motion.div
              key={tx.id}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.15 }}
              className="ledger-row"
            >
              <div className="row-left">
                <div className={`icon-badge ${tx.type === 'income' ? 'income' : 'expense'}`}>
                  {tx.type === 'income' ? <ArrowUpRight className="row-icon" /> : <ArrowDownRight className="row-icon" />}
                </div>
                <div className="row-info">
                  <h4 className="row-title">{tx.title}</h4>
                  <div className="row-meta font-mono">
                    <span>{tx.category}</span>
                    <span>•</span>
                    <span>{tx.date}</span>
                  </div>
                </div>
              </div>

              <div className="row-right">
                <span className={`row-amount font-mono ${tx.type === 'income' ? 'income-text' : 'expense-text'}`}>
                  {tx.type === 'income' ? '+' : '-'}₹{tx.amount.toFixed(2)}
                </span>
                <button
                  onClick={() => handleDeleteTransaction(tx.id)}
                  className="row-delete-btn"
                >
                  <Trash2 className="btn-icon-sm" />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {filteredTxs.length === 0 && (
          <div className="empty-ledger font-mono">
            NO LEDGER ENTRIES RECORDED
          </div>
        )}
      </div>
    </div>
  );
}
