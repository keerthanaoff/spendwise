import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Award } from 'lucide-react';
import './GoalTracker.css';

export default function GoalTracker({ goal, setGoal, netSavings }) {
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [goalForm, setGoalForm] = useState({ 
    title: goal.title, 
    targetAmount: goal.targetAmount, 
    savedAmount: goal.savedAmount 
  });

  const handleSaveGoal = (e) => {
    e.preventDefault();
    setGoal({
      title: goalForm.title,
      targetAmount: parseFloat(goalForm.targetAmount) || 0,
      savedAmount: parseFloat(goalForm.savedAmount) || 0
    });
    setIsEditingGoal(false);
  };

  const remainingGoalAmount = Math.max(0, goal.targetAmount - goal.savedAmount);
  const goalProgressPercentage = Math.min(100, Math.round((goal.savedAmount / goal.targetAmount) * 100)) || 0;
  
  const averageMonthlySavings = netSavings > 0 ? netSavings : 0;
  const monthsToGoal = averageMonthlySavings > 0 ? (remainingGoalAmount / averageMonthlySavings).toFixed(1) : null;

  return (
    <div className="goal-tracker-container glass">
      <div className="goal-header">
        <h2 className="panel-title font-mono">// TARGET SAVINGS</h2>
        {!isEditingGoal && (
          <button
            onClick={() => setIsEditingGoal(true)}
            className="edit-goal-btn font-mono"
          >
            EDIT
          </button>
        )}
      </div>

      {isEditingGoal ? (
        <form onSubmit={handleSaveGoal} className="goal-form">
          <div className="input-group">
            <label className="input-label font-mono">Goal Label</label>
            <input
              type="text"
              required
              value={goalForm.title}
              onChange={e => setGoalForm(g => ({ ...g, title: e.target.value }))}
              className="text-input"
            />
          </div>
          <div className="grid-cols-2">
            <div className="input-group">
              <label className="input-label font-mono">Target ($)</label>
              <input
                type="number"
                required
                min="1"
                value={goalForm.targetAmount}
                onChange={e => setGoalForm(g => ({ ...g, targetAmount: e.target.value }))}
                className="text-input"
              />
            </div>
            <div className="input-group">
              <label className="input-label font-mono">Saved ($)</label>
              <input
                type="number"
                required
                min="0"
                value={goalForm.savedAmount}
                onChange={e => setGoalForm(g => ({ ...g, savedAmount: e.target.value }))}
                className="text-input"
              />
            </div>
          </div>
          <div className="action-row">
            <button
              type="submit"
              className="save-goal-btn font-mono"
            >
              SAVE
            </button>
            <button
              type="button"
              onClick={() => {
                setGoalForm({ title: goal.title, targetAmount: goal.targetAmount, savedAmount: goal.savedAmount });
                setIsEditingGoal(false);
              }}
              className="cancel-goal-btn font-mono"
            >
              CANCEL
            </button>
          </div>
        </form>
      ) : (
        <div className="goal-info-stack">
          <div className="goal-details">
            <h3 className="goal-title">{goal.title}</h3>
            <div className="goal-metrics font-mono">
              <span>SAVED: ${goal.savedAmount}</span>
              <span>TARGET: ${goal.targetAmount}</span>
            </div>
          </div>

          <div className="progress-stack">
            <div className="progress-track">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${goalProgressPercentage}%` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="progress-fill"
              />
            </div>
            <div className="progress-label font-mono">
              {goalProgressPercentage}% COMPLETED
            </div>
          </div>

          {/* Forecast Box */}
          <div className="forecast-box">
            <h4 className="forecast-header font-mono">
              <Award className="forecast-icon" /> Projection Analysis
            </h4>
            {monthsToGoal ? (
              <p className="forecast-desc">
                Based on your logged net savings (<strong>${netSavings.toFixed(2)}</strong>), you save an average of <strong>${averageMonthlySavings.toFixed(2)}</strong> monthly. At this pace, you will reach your goal of <strong>{goal.title}</strong> in approximately <strong className="highlight">{monthsToGoal} months</strong>.
              </p>
            ) : (
              <p className="forecast-warning font-mono">
                [WARN]: Net savings is flat or negative. Increase income or trim expenses to calculate a projection timeline.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
