
import React, { useState, useMemo } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar, Legend
} from 'recharts';
import { Habit, HabitLog, CATEGORIES } from '../types';
import { Calendar, TrendingUp, Award, Activity, PieChart as PieChartIcon, BarChart3 } from 'lucide-react';

interface StatsProps {
  logs: HabitLog[];
  habits: Habit[];
}

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#10b981', '#f59e0b', '#3b82f6'];

const Stats: React.FC<StatsProps> = ({ logs, habits }) => {
  const [range, setRange] = useState<'week' | 'month' | 'year'>('week');

  // --- Helper: Get Date Range ---
  const dateRange = useMemo(() => {
    const dates: string[] = [];
    const today = new Date();
    const count = range === 'week' ? 7 : range === 'month' ? 30 : 12; // 12 for months in year

    if (range === 'year') {
      // Generate last 12 months keys "YYYY-MM"
      for (let i = 11; i >= 0; i--) {
        const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
        dates.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
      }
    } else {
      // Generate last N days
      for (let i = count - 1; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        dates.push(d.toISOString().split('T')[0]);
      }
    }
    return dates;
  }, [range]);

  // --- 1. Completion Trend Data (Area Chart) ---
  const trendData = useMemo(() => {
    return dateRange.map(dateKey => {
      let completedCount = 0;
      
      if (range === 'year') {
        // For year, dateKey is "YYYY-MM". Filter logs that start with this.
        completedCount = logs.filter(l => l.date.startsWith(dateKey) && l.completed).length;
      } else {
        // For days, exact match
        completedCount = logs.filter(l => l.date === dateKey && l.completed).length;
      }

      // Format label
      let name = '';
      if (range === 'year') {
        const [y, m] = dateKey.split('-');
        name = new Date(parseInt(y), parseInt(m) - 1).toLocaleDateString('en-US', { month: 'short' });
      } else {
        name = new Date(dateKey).toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' });
      }

      return { name, completed: completedCount, fullDate: dateKey };
    });
  }, [dateRange, logs, range]);

  // --- 2. Category Distribution (Pie Chart) ---
  const categoryData = useMemo(() => {
    // Filter logs strictly within the visual range for accuracy
    const relevantLogs = logs.filter(l => {
       if (range === 'year') {
         // Check if log date starts with any of the year-month keys (simplified: just check last 365 days)
         const logDate = new Date(l.date);
         const yearAgo = new Date();
         yearAgo.setFullYear(yearAgo.getFullYear() - 1);
         return logDate >= yearAgo;
       } else {
         return dateRange.includes(l.date);
       }
    });

    const counts: Record<string, number> = {};
    relevantLogs.forEach(log => {
      if (!log.completed) return;
      const habit = habits.find(h => h.id === log.habitId);
      if (habit) {
        counts[habit.category] = (counts[habit.category] || 0) + 1;
      }
    });

    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [logs, habits, range, dateRange]);

  // --- 3. Day of Week Performance (Bar Chart) ---
  const dayOfWeekData = useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const counts = new Array(7).fill(0);
    
    // Analyze all time history for "Daily Routine" patterns, or just current range? 
    // Let's use all time for better "Routine" insights, or maybe last 90 days.
    const recentLogs = logs.filter(l => l.completed); 
    
    recentLogs.forEach(log => {
      const dayIndex = new Date(log.date).getDay(); // 0 = Sun
      counts[dayIndex]++;
    });

    return days.map((day, index) => ({
      name: day,
      completions: counts[index]
    }));
  }, [logs]);

  // --- 4. Summary Stats ---
  const stats = useMemo(() => {
    const totalCompleted = logs.filter(l => l.completed).length;
    // Calculate global streak (simplified: sum of all current streaks)
    const currentTotalStreak = habits.reduce((acc, h) => acc + h.streak, 0);
    
    // Completion Rate calculation for the selected range
    let possible = 0;
    let actual = 0;

    const daysCount = range === 'week' ? 7 : range === 'month' ? 30 : 365;
    if (habits.length > 0) {
        // Only count logs within range
        const logsInRange = logs.filter(l => {
            const d = new Date(l.date);
            const now = new Date();
            const diffTime = Math.abs(now.getTime() - d.getTime());
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
            return diffDays <= daysCount && l.completed; // Ensure strictly completed
        }).length;
        
        actual = logsInRange;
        possible = habits.length * daysCount; 
    }

    const rate = possible > 0 ? Math.round((actual / possible) * 100) : 0;

    return { totalCompleted, currentTotalStreak, rate };
  }, [logs, habits, range]);

  return (
    <div className="space-y-6">
      
      {/* Time Range Selector */}
      <div className="flex justify-center">
        <div className="bg-white p-1 rounded-xl shadow-sm border border-slate-200 inline-flex">
          {(['week', 'month', 'year'] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-6 py-2 rounded-lg text-sm font-medium transition-all ${
                range === r 
                  ? 'bg-indigo-600 text-white shadow-md' 
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              {r.charAt(0).toUpperCase() + r.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600">
             <Activity size={24} />
          </div>
          <div>
             <p className="text-sm text-slate-500 font-medium">Completion Rate</p>
             <h3 className="text-2xl font-bold text-slate-800">{stats.rate}%</h3>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-orange-50 flex items-center justify-center text-orange-600">
             <TrendingUp size={24} />
          </div>
          <div>
             <p className="text-sm text-slate-500 font-medium">Total Streak Days</p>
             <h3 className="text-2xl font-bold text-slate-800">{stats.currentTotalStreak}</h3>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-green-50 flex items-center justify-center text-green-600">
             <Award size={24} />
          </div>
          <div>
             <p className="text-sm text-slate-500 font-medium">Total Completed</p>
             <h3 className="text-2xl font-bold text-slate-800">{stats.totalCompleted}</h3>
          </div>
        </div>
      </div>

      {/* Main Trend Chart */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
        <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-2">
                <BarChart3 size={20} className="text-indigo-600" />
                <h2 className="text-lg font-bold text-slate-800">Consistency Trend</h2>
            </div>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#94a3b8', fontSize: 12}}
                  dy={10}
                  interval={range === 'month' ? 3 : 0} // Skip ticks for month view to avoid clutter
              />
              <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#94a3b8', fontSize: 12}} 
                  allowDecimals={false}
              />
              <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  cursor={{ stroke: '#6366f1', strokeWidth: 1, strokeDasharray: '4 4' }}
              />
              <Area 
                  type="monotone" 
                  dataKey="completed" 
                  stroke="#6366f1" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorCompleted)" 
                  animationDuration={1500}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Pie Chart: Focus Areas */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <div className="mb-6 flex items-center gap-2">
                <PieChartIcon size={20} className="text-pink-500" />
                <h2 className="text-lg font-bold text-slate-800">Focus Distribution</h2>
            </div>
            
            {categoryData.length > 0 ? (
                <div className="h-64 flex flex-col items-center">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={categoryData}
                                innerRadius={60}
                                outerRadius={80}
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {categoryData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                            <Legend verticalAlign="bottom" height={36} iconType="circle" />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            ) : (
                <div className="h-64 flex items-center justify-center text-slate-400 text-sm">
                    No data available for this period
                </div>
            )}
        </div>

        {/* Bar Chart: Daily Routine */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
             <div className="mb-6 flex items-center gap-2">
                <Calendar size={20} className="text-emerald-500" />
                <h2 className="text-lg font-bold text-slate-800">Weekly Routine</h2>
            </div>
            <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={dayOfWeekData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis 
                            dataKey="name" 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{fill: '#94a3b8', fontSize: 12}}
                            dy={10}
                        />
                        <Tooltip 
                            cursor={{fill: '#f1f5f9'}}
                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        />
                        <Bar dataKey="completions" fill="#10b981" radius={[6, 6, 0, 0]} barSize={20} animationDuration={1500} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>

      </div>
    </div>
  );
};

export default Stats;
