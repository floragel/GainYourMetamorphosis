import React, { useState } from 'react';
import { Sparkles, RotateCcw, Flame, Heart, Trash2 } from 'lucide-react';
import { UserState, Meal } from '../types';
import { parseFoodLog } from '../services/gemini';

interface FoodViewProps {
    user: UserState;
    updateUser: (fn: (prev: UserState) => UserState) => void;
}

export default function FoodView({ user, updateUser }: FoodViewProps) {
    const [logMode, setLogMode] = useState<'manual' | 'ai'>('manual');
    const [aiInput, setAiInput] = useState("");
    const [aiLoading, setAiLoading] = useState(false);
    const [manualForm, setManualForm] = useState({ name: '', cals: '', pro: '', carb: '', fat: '' });

    // ACTIONS
    const addMeal = (meal: Meal) => {
        updateUser(prev => ({ ...prev, meals: [meal, ...prev.meals] }));
    };

    const toggleFavoriteMeal = (mealId: string) => {
        updateUser(prev => ({
            ...prev,
            meals: prev.meals.map(m => m.id === mealId ? { ...m, isFavorite: !m.isFavorite } : m)
        }));
    };

    const deleteMeal = (mealId: string) => {
        updateUser(prev => ({
            ...prev,
            meals: prev.meals.filter(m => m.id !== mealId)
        }));
    };

    const logFavoriteMeal = (meal: Meal) => {
        addMeal({ ...meal, id: Date.now().toString(), timestamp: new Date() });
    }

    const handleAiSubmit = async () => {
        if (!aiInput) return;
        setAiLoading(true);
        const result = await parseFoodLog(aiInput);
        const meal: Meal = {
            id: Date.now().toString(),
            name: result.name,
            macros: { calories: result.calories, protein: result.protein, carbs: result.carbs, fats: result.fats },
            timestamp: new Date(),
            isAiGenerated: true,
            isFavorite: false
        };
        addMeal(meal);
        setAiInput("");
        setAiLoading(false);
    };

    const handleManualSubmit = () => {
        const meal: Meal = {
            id: Date.now().toString(),
            name: manualForm.name || "Quick Add",
            macros: {
                calories: Number(manualForm.cals),
                protein: Number(manualForm.pro),
                carbs: Number(manualForm.carb),
                fats: Number(manualForm.fat)
            },
            timestamp: new Date(),
            isAiGenerated: false,
            isFavorite: false
        };
        addMeal(meal);
        setManualForm({ name: '', cals: '', pro: '', carb: '', fat: '' });
    };

    const totalCalories = user.meals.reduce((acc, m) => acc + m.macros.calories, 0);
    const totalProtein = user.meals.reduce((acc, m) => acc + m.macros.protein, 0);

    const favorites = user.meals.filter(m => m.isFavorite).reduce((acc, current) => {
        const x = acc.find(item => item.name === current.name);
        if (!x) {
            return acc.concat([current]);
        } else {
            return acc;
        }
    }, [] as Meal[]);

    return (
        <div className="pb-24 space-y-6 animate-fade-in">
            <h1 className="text-3xl font-bold">Nutrition Hub</h1>

            {/* Summary Cards */}
            <div className="grid grid-cols-2 gap-4">
                <div className="bg-dark-card p-5 rounded-2xl border border-white/5 relative overflow-hidden">
                    <div className="relative z-10">
                        <div className="text-3xl font-bold text-glow-400">{totalCalories}</div>
                        <div className="text-xs text-gray-400 uppercase tracking-wider">Kcal Consumed</div>
                    </div>
                    <div className="absolute right-0 top-0 p-4 opacity-10">
                        <Flame className="w-12 h-12" />
                    </div>
                </div>
                <div className="bg-dark-card p-5 rounded-2xl border border-white/5">
                    <div className="text-3xl font-bold text-blue-400">{totalProtein}g</div>
                    <div className="text-xs text-gray-400 uppercase tracking-wider">Protein</div>
                </div>
            </div>

            {/* Favorites Quick Log */}
            {favorites.length > 0 && (
                <div className="overflow-x-auto pb-2">
                    <div className="flex gap-3">
                        {favorites.map(fav => (
                            <button
                                key={fav.id}
                                onClick={() => logFavoriteMeal(fav)}
                                className="shrink-0 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl p-3 w-32 text-left"
                            >
                                <div className="font-bold text-sm truncate">{fav.name}</div>
                                <div className="text-xs text-gray-400">{fav.macros.calories} kcal</div>
                                <div className="text-[10px] text-glow-400 mt-1">+ Quick Add</div>
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Input Area */}
            <div className="bg-dark-card rounded-2xl border border-white/5 overflow-hidden">
                <div className="flex border-b border-white/5">
                    <button
                        onClick={() => setLogMode('manual')}
                        className={`flex-1 py-3 text-sm font-bold ${logMode === 'manual' ? 'bg-white/5 text-white' : 'text-gray-500'}`}
                    >
                        Manual
                    </button>
                    <button
                        onClick={() => setLogMode('ai')}
                        className={`flex-1 py-3 text-sm font-bold flex items-center justify-center gap-2 ${logMode === 'ai' ? 'bg-glow-500/20 text-glow-400' : 'text-gray-500'}`}
                    >
                        <Sparkles className="w-3 h-3" /> AI Input
                    </button>
                </div>

                <div className="p-4">
                    {logMode === 'ai' ? (
                        <div className="space-y-3">
                            <textarea
                                value={aiInput}
                                onChange={(e) => setAiInput(e.target.value)}
                                placeholder="e.g., I had 200g of chicken breast and a cup of white rice."
                                className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-sm focus:border-glow-500 outline-none min-h-[100px]"
                            />
                            <button
                                onClick={handleAiSubmit}
                                disabled={aiLoading}
                                className="w-full bg-glow-600 hover:bg-glow-500 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2"
                            >
                                {aiLoading ? <RotateCcw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                                {aiLoading ? "Analyzing..." : "Analyze & Log"}
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            <input
                                placeholder="Meal Name"
                                className="w-full bg-black/50 border border-white/10 rounded-lg p-3 text-sm outline-none"
                                value={manualForm.name} onChange={e => setManualForm({ ...manualForm, name: e.target.value })}
                            />
                            <div className="grid grid-cols-4 gap-2">
                                <input type="number" placeholder="Kcal" className="bg-black/50 border border-white/10 rounded-lg p-2 text-center text-sm outline-none" value={manualForm.cals} onChange={e => setManualForm({ ...manualForm, cals: e.target.value })} />
                                <input type="number" placeholder="Pro" className="bg-black/50 border border-white/10 rounded-lg p-2 text-center text-sm outline-none" value={manualForm.pro} onChange={e => setManualForm({ ...manualForm, pro: e.target.value })} />
                                <input type="number" placeholder="Carb" className="bg-black/50 border border-white/10 rounded-lg p-2 text-center text-sm outline-none" value={manualForm.carb} onChange={e => setManualForm({ ...manualForm, carb: e.target.value })} />
                                <input type="number" placeholder="Fat" className="bg-black/50 border border-white/10 rounded-lg p-2 text-center text-sm outline-none" value={manualForm.fat} onChange={e => setManualForm({ ...manualForm, fat: e.target.value })} />
                            </div>
                            <button onClick={handleManualSubmit} className="w-full bg-white/10 hover:bg-white/20 text-white font-bold py-3 rounded-xl">Add Entry</button>
                        </div>
                    )}
                </div>
            </div>

            {/* Logs */}
            <div className="space-y-2">
                <h3 className="text-sm text-gray-400 font-bold uppercase">Today's Logs</h3>
                {user.meals.map(meal => (
                    <div key={meal.id} className="flex justify-between items-center p-4 bg-dark-card border border-white/5 rounded-xl group">
                        <div>
                            <div className="font-bold flex items-center gap-2">
                                {meal.name}
                                {meal.isAiGenerated && <Sparkles className="w-3 h-3 text-glow-400" />}
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                                {meal.macros.protein}g P • {meal.macros.carbs}g C • {meal.macros.fats}g F
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="text-lg font-bold text-gray-300">{meal.macros.calories}</div>
                            <button onClick={() => toggleFavoriteMeal(meal.id)} className={`transition-colors ${meal.isFavorite ? 'text-red-500' : 'text-gray-600 hover:text-red-500'}`}>
                                <Heart className={`w-5 h-5 ${meal.isFavorite ? 'fill-current' : ''}`} />
                            </button>
                            <button onClick={() => deleteMeal(meal.id)} className="text-gray-600 hover:text-red-500 transition-colors">
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                ))}
                {user.meals.length === 0 && (
                    <div className="text-center py-8 text-gray-500 text-sm">No meals logged today.</div>
                )}
            </div>
        </div>
    );
}
