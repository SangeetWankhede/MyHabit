
import React from 'react';
import { Habit } from '../types';
import { Check, Flame, Trash2, Plus } from 'lucide-react';

interface HabitCardProps {
  habit: Habit;
  completedToday: boolean;
  currentCount: number;
  onToggle: (habitId: string) => void;
  onDelete: (habitId: string) => void;
}

const HabitCard: React.FC<HabitCardProps> = ({ habit, completedToday, currentCount, onToggle, onDelete }) => {
  // Calculate progress percentage
  const goal = habit.dailyGoal || 1;
  const count = currentCount || 0;
  // Ensure we don't exceed 100% in visual width
  const percentage = Math.min(100, Math.round((count / goal) * 100));
  
  // Circle configuration for SVG button
  const radius = 18;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className={`
      relative group overflow-hidden rounded-2xl transition-all duration-300 border select-none
      ${completedToday 
        ? 'bg-indigo-50 border-indigo-200 shadow-md' 
        : 'bg-white border-slate-100 shadow-sm hover:shadow-md hover:border-slate-200'}
    `}>
      {/* Main Content Area with Padding */}
      <div className="p-5">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-3">
            <div className={`
              w-10 h-10 rounded-full flex items-center justify-center text-lg shadow-sm
              ${completedToday ? 'bg-indigo-200 text-indigo-700' : 'bg-slate-100 text-slate-500'}
            `}>
              {habit.icon}
            </div>
            <div>
              <h3 className={`font-semibold text-lg ${completedToday ? 'text-indigo-900' : 'text-slate-800'}`}>
                {habit.name}
              </h3>
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                  {habit.category}
                </span>
                {goal > 1 && (
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${completedToday ? 'bg-indigo-200 text-indigo-800' : 'bg-slate-100 text-slate-500'}`}>
                    {count}/{goal}
                  </span>
                )}
              </div>
            </div>
          </div>
          
          <button 
            onClick={() => onToggle(habit.id)}
            className="relative w-12 h-12 flex items-center justify-center group/btn focus:outline-none"
          >
              {/* Circular Progress Ring (Kept as per previous design for button interaction) */}
              <svg className="absolute inset-0 w-full h-full transform -rotate-90">
                  <circle
                      cx="24" cy="24" r={radius}
                      stroke="currentColor" strokeWidth="3" fill="transparent"
                      className="text-slate-200/50"
                  />
                  <circle
                      cx="24" cy="24" r={radius}
                      stroke="currentColor" strokeWidth="3" fill="transparent"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                      className={`${completedToday ? 'text-green-500' : 'text-indigo-500'} transition-all duration-500 ease-out`}
                  />
              </svg>

              {/* Icon */}
              <div className={`
                  relative z-10 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300
                  ${completedToday 
                  ? 'bg-green-500 text-white scale-110 shadow-sm' 
                  : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'}
              `}>
                  {completedToday ? <Check size={16} strokeWidth={3} /> : <Plus size={16} strokeWidth={3} />}
              </div>
          </button>
        </div>

        <div className="flex items-center justify-between text-sm text-slate-500 mt-2">
          <div className="flex items-center gap-1.5" title="Current Streak">
            <Flame size={16} className={habit.streak > 0 ? "text-orange-500" : "text-slate-300"} />
            <span className="font-medium">{habit.streak} day streak</span>
          </div>

          <button 
            onClick={(e) => { e.stopPropagation(); onDelete(habit.id); }}
            className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
            title="Delete Habit"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
      
      {/* Bottom Progress Bar */}
      <div className="absolute bottom-0 left-0 w-full h-1.5 bg-slate-100/50">
          <div 
             className={`h-full transition-all duration-500 ease-out ${completedToday ? 'bg-green-500' : 'bg-indigo-500'}`}
             style={{ width: `${percentage}%` }}
          />
      </div>
    </div>
  );
};

export default HabitCard;
