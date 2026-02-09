import React, { useEffect, useState } from 'react';
import { UserState } from '../types';
import { Bell, Droplet, Flame, Heart, TrendingUp, Plus, Camera, Dumbbell, Utensils } from 'lucide-react';
import { getDailyInsight } from '../services/gemini';

interface HomeViewProps {
    user: UserState;
    updateUser: (fn: (prev: UserState) => UserState) => void;
    onNavigate: (tab: string) => void;
}

export default function HomeView({ user, onNavigate }: HomeViewProps) {
    const [insight, setInsight] = useState("");

    useEffect(() => {
        getDailyInsight(user.profile).then(setInsight);
    }, []);

    // Derived stats
    const todayWorkout = user.workoutHistory.find(h => new Date(h.date).toDateString() === new Date().toDateString());
    const gymVolumeToday = todayWorkout?.volume || 0;
    const caloriesToday = user.meals.reduce((acc, m) => acc + m.macros.calories, 0);
    const proteinToday = user.meals.reduce((acc, m) => acc + m.macros.protein, 0);
    const skinProgress = user.skincare.length > 0
        ? Math.round((user.skincare.filter(s => s.completed).length / user.skincare.length) * 100)
        : 0;

    // Calculate fitness stats
    const stepsToday = 8432; // Mock data
    const stepGoal = 10000;
    const stepPercentage = Math.round((stepsToday / stepGoal) * 100);

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#0a0a0f] to-[#0d0d12] text-white pb-32">
            {/* Header */}
            <div className="p-6 pt-safe">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 p-0.5">
                            <div className="w-full h-full rounded-full bg-[#0d0d12] flex items-center justify-center text-lg">
                                👤
                            </div>
                        </div>
                        <div>
                            <div className="text-sm text-gray-500">GOOD MORNING</div>
                            <div className="text-xl font-bold">Alex</div>
                        </div>
                    </div>
                    <button className="p-3 bg-white/5 rounded-full hover:bg-white/10 relative">
                        <Bell className="w-6 h-6" />
                        <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-[#0d0d12]"></div>
                    </button>
                </div>

                {/* Gemini Insight Card */}
                {insight && (
                    <div className="bg-gradient-to-br from-purple-900/40 to-purple-800/20 backdrop-blur-xl rounded-2xl p-5 border border-purple-500/20 mb-6">
                        <div className="flex items-center gap-2 mb-3">
                            <div className="px-2 py-1 bg-purple-600/50 rounded-full">
                                <span className="text-xs font-bold text-purple-200">✨ GEMINI INSIGHT</span>
                            </div>
                            <span className="text-xs text-gray-400">Daily Update</span>
                        </div>
                        <h3 className="text-lg font-bold mb-2">Hydration Alert</h3>
                        <p className="text-sm text-gray-300 leading-relaxed mb-3">
                            {insight || "Your skin hydration logs are low, but your step count is high today. To match your activity, try drinking 2 extra glasses of water by 6 PM."}
                        </p>
                        <button className="text-sm text-purple-400 font-bold flex items-center gap-1">
                            View Details →
                        </button>
                    </div>
                )}

                {/* Sleep Score Alert */}
                {user.profile.sleepScore < 70 && (
                    <div className="bg-gradient-to-br from-orange-900/40 to-orange-800/20 backdrop-blur-xl rounded-2xl p-5 border border-orange-500/20 mb-6">
                        <div className="flex items-center gap-2 mb-2">
                            <span className="px-2 py-1 bg-red-600/50 rounded-full text-xs font-bold text-red-200">
                                LOW RECOVERY
                            </span>
                        </div>
                        <h3 className="text-lg font-bold mb-2">Sleep Score: {user.profile.sleepScore}%</h3>
                        <p className="text-sm text-gray-300">
                            Gym intensity reduced by 20% to prevent burnout today.
                        </p>
                    </div>
                )}

                {/* Your Pillars */}
                <div className="mb-6">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xl font-bold">Your Pillars</h2>
                        <button className="text-sm text-purple-400 font-bold">View Weekly Report</button>
                    </div>

                    <div className="space-y-3">
                        {/* Fitness Pillar */}
                        <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-5 border border-white/5">
                            <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 bg-green-600/20 rounded-xl flex items-center justify-center">
                                        <Dumbbell className="w-6 h-6 text-green-400" />
                                    </div>
                                    <div>
                                        <div className="font-bold text-lg">Fitness</div>
                                        <div className="text-sm text-gray-400">{stepsToday.toLocaleString()} / {stepGoal.toLocaleString()} Steps</div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-16 h-16 relative">
                                        <svg className="w-full h-full transform -rotate-90">
                                            <circle cx="32" cy="32" r="28" stroke="rgba(255,255,255,0.1)" strokeWidth="4" fill="none" />
                                            <circle
                                                cx="32"
                                                cy="32"
                                                r="28"
                                                stroke="#10b981"
                                                strokeWidth="4"
                                                fill="none"
                                                strokeDasharray={`${2 * Math.PI * 28}`}
                                                strokeDashoffset={`${2 * Math.PI * 28 * (1 - stepPercentage / 100)}`}
                                                className="transition-all duration-500"
                                            />
                                        </svg>
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <span className="text-sm font-bold text-green-400">{stepPercentage}%</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            {todayWorkout && (
                                <div className="flex items-center gap-2 text-sm text-green-400">
                                    <TrendingUp className="w-4 h-4" />
                                    <span>+{Math.round((todayWorkout.volume / 10000) * 100)}% vs yesterday</span>
                                </div>
                            )}
                        </div>

                        {/* Skincare Pillar */}
                        <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-5 border border-white/5">
                            <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 bg-purple-600/20 rounded-xl flex items-center justify-center">
                                        <Droplet className="w-6 h-6 text-purple-400" />
                                    </div>
                                    <div>
                                        <div className="font-bold text-lg">Skincare</div>
                                        <div className="text-sm text-gray-400">Night routine pending</div>
                                    </div>
                                </div>
                                {skinProgress < 100 && (
                                    <div className="px-3 py-1 bg-orange-600/20 rounded-full border border-orange-500/30">
                                        <span className="text-xs font-bold text-orange-400">5 Days</span>
                                    </div>
                                )}
                            </div>
                            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-purple-600 to-pink-500 rounded-full transition-all duration-500"
                                    style={{ width: `${skinProgress}%` }}
                                />
                            </div>
                            <div className="mt-2 text-xs text-gray-500">Acne level: Low</div>
                        </div>

                        {/* Nutrition Pillar */}
                        <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-5 border border-white/5">
                            <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 bg-blue-600/20 rounded-xl flex items-center justify-center">
                                        <Utensils className="w-6 h-6 text-blue-400" />
                                    </div>
                                    <div>
                                        <div className="font-bold text-lg">Nutrition</div>
                                        <div className="text-sm text-gray-400">Protein</div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-2xl font-bold text-blue-400">{proteinToday}g</div>
                                    <div className="text-xs text-gray-500">/ {120}g</div>
                                </div>
                            </div>
                            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-blue-500 rounded-full transition-all duration-500"
                                    style={{ width: `${Math.min(100, (proteinToday / 120) * 100)}%` }}
                                />
                            </div>
                            <div className="mt-2 text-xs text-gray-500">{Math.round(caloriesToday).toLocaleString()} kcal left</div>
                        </div>
                    </div>
                </div>

                {/* Quick Logs */}
                <div className="mb-6">
                    <h3 className="text-lg font-bold mb-4">Quick Logs</h3>
                    <div className="grid grid-cols-4 gap-3">
                        <button
                            onClick={() => onNavigate('food')}
                            className="bg-white/5 backdrop-blur-xl rounded-2xl p-4 border border-white/5 hover:bg-white/10 flex flex-col items-center gap-2"
                        >
                            <div className="w-12 h-12 bg-blue-600/20 rounded-full flex items-center justify-center">
                                <Droplet className="w-6 h-6 text-blue-400" />
                            </div>
                            <span className="text-xs font-bold">Water</span>
                        </button>

                        <button
                            onClick={() => onNavigate('food')}
                            className="bg-white/5 backdrop-blur-xl rounded-2xl p-4 border border-white/5 hover:bg-white/10 flex flex-col items-center gap-2"
                        >
                            <div className="w-12 h-12 bg-green-600/20 rounded-full flex items-center justify-center">
                                <Utensils className="w-6 h-6 text-green-400" />
                            </div>
                            <span className="text-xs font-bold">Meal</span>
                        </button>

                        <button
                            className="bg-white/5 backdrop-blur-xl rounded-2xl p-4 border border-white/5 hover:bg-white/10 flex flex-col items-center gap-2"
                        >
                            <div className="w-12 h-12 bg-pink-600/20 rounded-full flex items-center justify-center">
                                <Camera className="w-6 h-6 text-pink-400" />
                            </div>
                            <span className="text-xs font-bold">Selfie</span>
                        </button>

                        <button
                            onClick={() => onNavigate('gym')}
                            className="bg-white/5 backdrop-blur-xl rounded-2xl p-4 border border-white/5 hover:bg-white/10 flex flex-col items-center gap-2"
                        >
                            <div className="w-12 h-12 bg-orange-600/20 rounded-full flex items-center justify-center">
                                <Flame className="w-6 h-6 text-orange-400" />
                            </div>
                            <span className="text-xs font-bold">Workout</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Floating Action Button */}
            <button
                onClick={() => onNavigate('chat')}
                className="fixed bottom-24 right-6 w-16 h-16 bg-gradient-to-br from-purple-600 to-pink-600 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(168,85,247,0.5)] hover:scale-110 transition-transform z-20"
            >
                <Plus className="w-8 h-8" />
            </button>
        </div>
    );
}
