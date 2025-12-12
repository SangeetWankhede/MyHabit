
import React, { useState, useEffect } from 'react';
import { Plus, LayoutGrid, BarChart2, Download, AlertCircle, X } from 'lucide-react';
import { Habit, HabitLog, CATEGORIES, Category } from './types';
import HabitCard from './components/HabitCard';
import Stats from './components/Stats';
import AICoach from './components/AICoach';

// --- Helper for creating IDs ---
const generateId = () => Math.random().toString(36).substr(2, 9);

// --- Default Data for Demo ---
const DEFAULT_HABITS: Habit[] = [
  { id: '1', name: 'Morning Meditation', category: 'Mindfulness', icon: '🧘', createdAt: new Date().toISOString(), streak: 5, dailyGoal: 1 },
  { id: '2', name: 'Drink 2L Water', category: 'Health', icon: '💧', createdAt: new Date().toISOString(), streak: 12, dailyGoal: 8 },
  { id: '3', name: 'Read 15 Mins', category: 'Learning', icon: '📚', createdAt: new Date().toISOString(), streak: 3, dailyGoal: 1 },
  { id: '4', name: '30m Jogging', category: 'Fitness', icon: '🏃', createdAt: new Date().toISOString(), streak: 8, dailyGoal: 1 },
  { id: '5', name: 'Write Code', category: 'Productivity', icon: '💻', createdAt: new Date().toISOString(), streak: 21, dailyGoal: 1 },
];

const SUGGESTED_HABITS = [
    { name: 'Morning Walk', icon: '🚶', category: 'Health' },
    { name: 'Read 10 Pages', icon: '📖', category: 'Learning' },
    { name: '0 Inbox', icon: '📧', category: 'Productivity' },
    { name: 'Vitamin D', icon: '☀️', category: 'Health' },
    { name: 'Review Day', icon: '📝', category: 'Productivity' },
];

function App() {
  // --- State ---
  const [habits, setHabits] = useState<Habit[]>(() => {
    const saved = localStorage.getItem('zenhabit-habits');
    return saved ? JSON.parse(saved) : DEFAULT_HABITS;
  });

  const [logs, setLogs] = useState<HabitLog[]>(() => {
    const saved = localStorage.getItem('zenhabit-logs');
    return saved ? JSON.parse(saved) : [];
  });

  const [activeTab, setActiveTab] = useState<'habits' | 'stats'>('habits');
  const [showAddModal, setShowAddModal] = useState(false);
  
  // --- Add Modal State ---
  const [newHabitName, setNewHabitName] = useState('');
  const [newHabitCategory, setNewHabitCategory] = useState<Category>('Health');
  const [newHabitIcon, setNewHabitIcon] = useState('✨');
  const [newHabitGoal, setNewHabitGoal] = useState(1);

  // --- Delete Modal State ---
  const [habitToDelete, setHabitToDelete] = useState<string | null>(null);

  // --- Effects ---
  useEffect(() => {
    localStorage.setItem('zenhabit-habits', JSON.stringify(habits));
  }, [habits]);

  useEffect(() => {
    localStorage.setItem('zenhabit-logs', JSON.stringify(logs));
  }, [logs]);

  // --- Handlers ---
  const handleToggleHabit = (habitId: string) => {
    const today = new Date().toISOString().split('T')[0];
    const habit = habits.find(h => h.id === habitId);
    if (!habit) return;

    const existingLog = logs.find(l => l.habitId === habitId && l.date === today);
    const goal = habit.dailyGoal || 1;

    let newCount = 0;
    let isCompleted = false;

    if (existingLog) {
        if (existingLog.completed) {
            // If already completed, reset to 0 (toggle off)
            newCount = 0;
            isCompleted = false;
        } else {
            // Increment
            newCount = existingLog.count + 1;
            isCompleted = newCount >= goal;
        }
    } else {
        // Start at 1
        newCount = 1;
        isCompleted = newCount >= goal;
    }

    // Logic: Update Log
    setLogs(prev => {
        const others = prev.filter(l => !(l.habitId === habitId && l.date === today));
        if (newCount === 0) return others; // Remove log if count is 0
        return [...others, { habitId, date: today, completed: isCompleted, count: newCount }];
    });

    // Logic: Update Streak
    const wasCompleted = existingLog?.completed || false;
    
    if (isCompleted && !wasCompleted) {
         setHabits(prev => prev.map(h => h.id === habitId ? { ...h, streak: h.streak + 1 } : h));
    } else if (!isCompleted && wasCompleted) {
         setHabits(prev => prev.map(h => h.id === habitId ? { ...h, streak: Math.max(0, h.streak - 1) } : h));
    }
  };

  const confirmDelete = () => {
    if (habitToDelete) {
        setHabits(prev => prev.filter(h => h.id !== habitToDelete));
        setLogs(prev => prev.filter(l => l.habitId !== habitToDelete));
        setHabitToDelete(null);
    }
  };

  const handleAddHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHabitName.trim()) return;

    const newHabit: Habit = {
      id: generateId(),
      name: newHabitName,
      category: newHabitCategory,
      icon: newHabitIcon,
      createdAt: new Date().toISOString(),
      streak: 0,
      dailyGoal: newHabitGoal
    };

    setHabits(prev => [...prev, newHabit]);
    
    // Reset Form
    setNewHabitName('');
    setNewHabitGoal(1);
    setShowAddModal(false);
  };

  const handleAddSuggestedHabit = (name: string, category: string) => {
    const newHabit: Habit = {
        id: generateId(),
        name: name,
        category: category as Category,
        icon: '🚀',
        createdAt: new Date().toISOString(),
        streak: 0,
        dailyGoal: 1
    };
    setHabits(prev => [...prev, newHabit]);
  };

  const fillFormWithSuggestion = (s: {name: string, icon: string, category: string}) => {
    setNewHabitName(s.name);
    setNewHabitIcon(s.icon);
    setNewHabitCategory(s.category as Category);
  };

  const handleExportCSV = () => {
    const headers = ['Date', 'Habit Name', 'Category', 'Count', 'Goal', 'Completed'];
    const rows = logs.map(log => {
      const habit = habits.find(h => h.id === log.habitId);
      const goal = habit?.dailyGoal || 1;
      return [
        log.date,
        habit ? habit.name : 'Deleted Habit',
        habit ? habit.category : 'N/A',
        log.count || 1,
        goal,
        log.completed ? 'Yes' : 'No'
      ].join(',');
    });
    
    const csvContent = "data:text/csv;charset=utf-8," 
      + headers.join(',') + "\n" 
      + rows.join('\n');
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "myhabit_data.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // --- Render Helpers ---
  const today = new Date().toISOString().split('T')[0];
  const completedCount = logs.filter(l => l.date === today && l.completed).length;
  const progress = habits.length > 0 ? Math.round((completedCount / habits.length) * 100) : 0;

  return (
    <div className="min-h-screen pb-24 md:pb-10 relative">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-slate-50/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-lg">
                M
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">MyHabit</h1>
          </div>
          
          <div className="flex items-center gap-4">
             <button 
               onClick={handleExportCSV}
               className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors"
               title="Export to CSV for Google Sheets"
             >
                <Download size={18} />
                <span className="hidden sm:inline">Export</span>
             </button>
             <div className="text-sm font-medium text-slate-500 hidden sm:block">
                {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
             </div>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-8 space-y-8">
        
        {/* Progress Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2">
                 <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-800 mb-1">
                            {progress === 100 ? "All done! 🎉" : progress > 50 ? "Almost there!" : "Let's get started"}
                        </h2>
                        <p className="text-slate-500">You've completed {completedCount} of {habits.length} habits today.</p>
                    </div>
                    <div className="relative w-20 h-20 flex items-center justify-center">
                        <svg className="w-full h-full transform -rotate-90">
                            <circle cx="40" cy="40" r="36" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-100" />
                            <circle cx="40" cy="40" r="36" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray={226} strokeDashoffset={226 - (226 * progress) / 100} className="text-indigo-600 transition-all duration-1000 ease-out" />
                        </svg>
                        <span className="absolute text-sm font-bold text-indigo-900">{progress}%</span>
                    </div>
                 </div>
            </div>
            
            {/* AI Coach Widget */}
            <div className="md:col-span-1 md:row-span-2">
                 <AICoach habits={habits} logs={logs} onAddSuggestion={handleAddSuggestedHabit} />
            </div>

             {/* Tab Content Area */}
             <div className="md:col-span-2">
                <div className="flex gap-4 mb-6">
                    <button 
                        onClick={() => setActiveTab('habits')}
                        className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${activeTab === 'habits' ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 hover:bg-slate-100'}`}
                    >
                        <LayoutGrid size={16} className="inline mr-2 mb-0.5" />
                        Today's Habits
                    </button>
                    <button 
                        onClick={() => setActiveTab('stats')}
                        className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${activeTab === 'stats' ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 hover:bg-slate-100'}`}
                    >
                         <BarChart2 size={16} className="inline mr-2 mb-0.5" />
                        Statistics
                    </button>
                </div>

                {activeTab === 'habits' ? (
                    <div className="space-y-4 animate-fade-in-up">
                        {/* Section Summary */}
                         <div className="flex items-center justify-between px-1">
                            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Your Schedule</h3>
                            <span className="text-xs font-semibold text-indigo-600">{completedCount}/{habits.length} Completed</span>
                        </div>

                        {habits.length === 0 ? (
                            <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-slate-300">
                                <p className="text-slate-400 mb-4">No habits yet. Start your journey!</p>
                                <button onClick={() => setShowAddModal(true)} className="text-indigo-600 font-medium hover:underline">Create a habit</button>
                            </div>
                        ) : (
                            habits.map(habit => {
                                const log = logs.find(l => l.habitId === habit.id && l.date === today);
                                return (
                                    <HabitCard 
                                        key={habit.id} 
                                        habit={habit} 
                                        completedToday={!!log?.completed}
                                        currentCount={log?.count || 0}
                                        onToggle={handleToggleHabit}
                                        onDelete={(id) => setHabitToDelete(id)}
                                    />
                                );
                            })
                        )}
                    </div>
                ) : (
                    <div className="animate-fade-in-up">
                        <Stats logs={logs} habits={habits} />
                    </div>
                )}
             </div>
        </div>

      </main>

      {/* Floating Action Button (Mobile/Desktop) */}
      <div className="fixed bottom-8 right-8 z-40">
        <button 
            onClick={() => setShowAddModal(true)}
            className="w-14 h-14 bg-indigo-600 rounded-full shadow-lg shadow-indigo-600/30 text-white flex items-center justify-center hover:bg-indigo-700 hover:scale-105 transition-all duration-200"
        >
            <Plus size={28} />
        </button>
      </div>

      {/* Custom Delete Confirmation Modal */}
      {habitToDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in">
              <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-2xl transform transition-all animate-scale-in">
                  <div className="flex items-center gap-3 text-red-600 mb-4">
                      <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                        <AlertCircle size={24} />
                      </div>
                      <h3 className="text-lg font-bold text-slate-800">Delete Habit?</h3>
                  </div>
                  <p className="text-slate-500 mb-6 leading-relaxed">
                      Are you sure you want to delete this habit? All your tracking history for this habit will be permanently lost.
                  </p>
                  <div className="flex gap-3">
                      <button 
                        onClick={() => setHabitToDelete(null)}
                        className="flex-1 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-xl transition-colors"
                      >
                        Cancel
                      </button>
                      <button 
                        onClick={confirmDelete}
                        className="flex-1 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white font-medium rounded-xl shadow-lg shadow-red-200 transition-colors"
                      >
                        Delete
                      </button>
                  </div>
              </div>
          </div>
      )}

      {/* Add Habit Modal Overlay */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-3xl w-full max-w-md p-8 shadow-2xl transform transition-all animate-scale-in max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-slate-900">New Habit</h2>
                    <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">
                        <X size={24} />
                    </button>
                </div>
                
                <form onSubmit={handleAddHabit}>
                    <div className="mb-6">
                        <label className="block text-sm font-medium text-slate-700 mb-2">What do you want to achieve?</label>
                        <input 
                            autoFocus
                            type="text" 
                            value={newHabitName}
                            onChange={(e) => setNewHabitName(e.target.value)}
                            placeholder="e.g., Read 10 pages, Meditate, Run..."
                            className="w-full text-lg border-b-2 border-slate-200 py-2 focus:border-indigo-600 focus:outline-none transition-colors bg-transparent placeholder-slate-300"
                        />
                    </div>

                    {/* Daily Goal Slider */}
                    <div className="mb-6">
                         <div className="flex justify-between items-center mb-2">
                            <label className="block text-sm font-medium text-slate-700">Daily Target</label>
                            <span className="bg-indigo-100 text-indigo-700 text-xs font-bold px-2 py-0.5 rounded-md">
                                {newHabitGoal} {newHabitGoal === 1 ? 'time' : 'times'} / day
                            </span>
                         </div>
                         <input 
                            type="range" 
                            min="1" 
                            max="10" 
                            value={newHabitGoal}
                            onChange={(e) => setNewHabitGoal(parseInt(e.target.value))}
                            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                         />
                         <p className="text-xs text-slate-400 mt-2">Example: Drink 8 cups, Read 1 chapter</p>
                    </div>

                    {/* Quick Add Suggestions */}
                    <div className="mb-6">
                        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Quick Ideas</label>
                        <div className="flex flex-wrap gap-2">
                            {SUGGESTED_HABITS.map((s, idx) => (
                                <button
                                    key={idx}
                                    type="button"
                                    onClick={() => fillFormWithSuggestion(s)}
                                    className="text-xs bg-slate-50 border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 text-slate-600 hover:text-indigo-700 px-3 py-1.5 rounded-full transition-colors"
                                >
                                    {s.icon} {s.name}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-8">
                        <div>
                             <label className="block text-sm font-medium text-slate-700 mb-2">Category</label>
                             <select 
                                value={newHabitCategory}
                                onChange={(e) => setNewHabitCategory(e.target.value as Category)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                             >
                                {CATEGORIES.map(cat => (
                                    <option key={cat} value={cat}>{cat}</option>
                                ))}
                             </select>
                        </div>
                        <div>
                             <label className="block text-sm font-medium text-slate-700 mb-2">Icon</label>
                             <select 
                                value={newHabitIcon}
                                onChange={(e) => setNewHabitIcon(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                             >
                                <option value="✨">✨ Sparkle</option>
                                <option value="💧">💧 Water</option>
                                <option value="🏃">🏃 Run</option>
                                <option value="📚">📚 Book</option>
                                <option value="🧘">🧘 Yoga</option>
                                <option value="💪">💪 Gym</option>
                                <option value="🥗">🥗 Food</option>
                                <option value="💤">💤 Sleep</option>
                                <option value="💻">💻 Code</option>
                                <option value="🚫">🚫 Ban</option>
                                <option value="✍️">✍️ Write</option>
                                <option value="☀️">☀️ Sun</option>
                                <option value="📧">📧 Email</option>
                             </select>
                        </div>
                    </div>

                    <button 
                        type="submit" 
                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-indigo-200"
                    >
                        Create Habit
                    </button>
                </form>
            </div>
        </div>
      )}
    </div>
  );
}

export default App;
