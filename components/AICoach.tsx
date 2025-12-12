import React, { useState } from 'react';
import { Sparkles, Loader2, Lightbulb, TrendingUp, PartyPopper } from 'lucide-react';
import { Habit, HabitLog, AIInsight } from '../types';
import { getHabitCoaching, suggestHabits } from '../services/geminiService';

interface AICoachProps {
  habits: Habit[];
  logs: HabitLog[];
  onAddSuggestion: (name: string, category: string) => void;
}

const AICoach: React.FC<AICoachProps> = ({ habits, logs, onAddSuggestion }) => {
  const [insight, setInsight] = useState<AIInsight | null>(null);
  const [loading, setLoading] = useState(false);
  const [goal, setGoal] = useState('');
  const [suggestions, setSuggestions] = useState<Array<{name: string, category: string, reason: string}>>([]);
  const [suggestionLoading, setSuggestionLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'analysis' | 'discover'>('analysis');

  const handleGetInsight = async () => {
    setLoading(true);
    try {
      const result = await getHabitCoaching(habits, logs);
      setInsight(result);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleGetSuggestions = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goal.trim()) return;
    
    setSuggestionLoading(true);
    try {
      const results = await suggestHabits(goal);
      setSuggestions(results);
    } catch (e) {
      console.error(e);
    } finally {
        setSuggestionLoading(false);
    }
  };

  return (
    <div className="bg-gradient-to-br from-indigo-900 to-slate-900 text-white rounded-3xl p-6 shadow-xl border border-indigo-700/50 relative overflow-hidden">
        {/* Background decorative elements */}
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-indigo-500 rounded-full blur-3xl opacity-20 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-40 h-40 bg-pink-500 rounded-full blur-3xl opacity-10 pointer-events-none"></div>

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2 text-indigo-200">
            <Sparkles size={20} className="text-yellow-300" />
            <span className="text-sm font-semibold tracking-wider uppercase">MyHabit Coach</span>
          </div>
          
          <div className="flex bg-slate-800/50 rounded-lg p-1">
             <button 
                onClick={() => setActiveTab('analysis')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${activeTab === 'analysis' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
             >
                Analysis
             </button>
             <button 
                onClick={() => setActiveTab('discover')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${activeTab === 'discover' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
             >
                Discover
             </button>
          </div>
        </div>

        {activeTab === 'analysis' ? (
            <div>
                {!insight ? (
                <div className="text-center py-8">
                    <p className="text-indigo-200 mb-6 text-sm">Tap below to analyze your habits and get personalized daily coaching.</p>
                    <button 
                    onClick={handleGetInsight}
                    disabled={loading}
                    className="bg-white text-indigo-900 hover:bg-indigo-50 px-6 py-3 rounded-xl font-bold shadow-lg transition-transform active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 mx-auto w-full sm:w-auto"
                    >
                    {loading ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}
                    Get Daily Insight
                    </button>
                </div>
                ) : (
                <div className="animate-fade-in">
                    <div className="flex items-start gap-4 mb-4">
                        <div className="bg-indigo-500/20 p-3 rounded-2xl shrink-0">
                            {insight.type === 'encouragement' && <PartyPopper className="text-yellow-300" size={24} />}
                            {insight.type === 'suggestion' && <Lightbulb className="text-indigo-300" size={24} />}
                            {insight.type === 'analysis' && <TrendingUp className="text-green-300" size={24} />}
                        </div>
                        <div>
                            <h3 className="text-xl font-bold mb-1">{insight.title}</h3>
                            <p className="text-indigo-100 leading-relaxed text-sm opacity-90">{insight.message}</p>
                        </div>
                    </div>
                    <button 
                    onClick={() => setInsight(null)}
                    className="text-xs text-indigo-300 hover:text-white mt-2 underline"
                    >
                    Refresh Analysis
                    </button>
                </div>
                )}
            </div>
        ) : (
            <div>
                <form onSubmit={handleGetSuggestions} className="mb-6 relative">
                    <input 
                        type="text" 
                        value={goal}
                        onChange={(e) => setGoal(e.target.value)}
                        placeholder="I want to improve my sleep..."
                        className="w-full bg-slate-800/60 border border-slate-700 rounded-xl py-3 pl-4 pr-12 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition-colors"
                    />
                    <button 
                        type="submit"
                        disabled={suggestionLoading || !goal.trim()}
                        className="absolute right-2 top-2 p-1.5 bg-indigo-600 rounded-lg text-white hover:bg-indigo-500 disabled:opacity-50"
                    >
                        {suggestionLoading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                    </button>
                </form>

                <div className="space-y-3 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                    {suggestions.length > 0 ? (
                        suggestions.map((suggestion, idx) => (
                            <div key={idx} className="bg-slate-800/40 p-3 rounded-xl border border-indigo-500/20 flex justify-between items-center gap-3">
                                <div>
                                    <div className="font-semibold text-sm">{suggestion.name}</div>
                                    <div className="text-xs text-indigo-300/80 mt-0.5">{suggestion.reason}</div>
                                </div>
                                <button 
                                    onClick={() => onAddSuggestion(suggestion.name, suggestion.category)}
                                    className="bg-indigo-500/20 hover:bg-indigo-500 text-indigo-300 hover:text-white p-2 rounded-lg transition-colors"
                                >
                                    <span className="text-xs font-bold">+ Add</span>
                                </button>
                            </div>
                        ))
                    ) : (
                        !suggestionLoading && <p className="text-xs text-center text-slate-500 italic">Enter a goal to generate habit ideas.</p>
                    )}
                </div>
            </div>
        )}
      </div>
    </div>
  );
};

export default AICoach;