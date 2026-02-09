import React, { useState } from 'react';
import { User, TrendingUp, Target, Settings, Bell, Shield, BarChart3, LogOut, Edit2, ChevronRight } from 'lucide-react';
import { UserState, Profile } from '../types';

interface ProfileViewProps {
    user: UserState;
    updateUser: (fn: (prev: UserState) => UserState) => void;
}

export default function ProfileView({ user, updateUser }: ProfileViewProps) {
    const [isEditing, setIsEditing] = useState(false);
    const [localProfile, setLocalProfile] = useState<Profile>(user.profile);

    const handleSave = () => {
        updateUser(prev => ({ ...prev, profile: localProfile }));
        setIsEditing(false);
    };

    const glowScore = user.profile.glowScore || 50;
    const level = Math.floor(glowScore / 7) + 1; // Level based on GlowScore
    const progressToNextLevel = (glowScore % 7) / 7 * 100;
    const xpCurrent = glowScore * 20;
    const xpToNext = (level * 7) * 20;

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#0a0a0f] to-[#0d0d12] text-white pb-24">
            {/* Header */}
            <div className="p-6 pt-safe">
                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-2xl font-bold">Glow Profile</h1>
                    <button className="p-2 bg-white/5 rounded-full hover:bg-white/10">
                        <Settings className="w-6 h-6" />
                    </button>
                </div>

                {/* Profile Card */}
                <div className="bg-white/5 backdrop-blur-xl rounded-3xl p-6 border border-white/10 mb-6">
                    <div className="flex flex-col items-center">
                        {/* Avatar */}
                        <div className="relative mb-4">
                            <div className="w-32 h-32 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 p-1">
                                <div className="w-full h-full rounded-full bg-[#0d0d12] flex items-center justify-center">
                                    <User className="w-16 h-16 text-purple-400" />
                                </div>
                            </div>
                            <button className="absolute bottom-0 right-0 w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center border-4 border-[#0d0d12]">
                                <Edit2 className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Name */}
                        <h2 className="text-2xl font-bold mb-1">Alex Rivers</h2>
                        <div className="flex items-center gap-2 mb-4">
                            <span className="px-3 py-1 bg-purple-600/30 text-purple-300 text-sm font-bold rounded-full border border-purple-500/30">
                                ELITE MEMBER
                            </span>
                            <span className="text-gray-400 text-sm">Level {level} Glow Up</span>
                        </div>
                    </div>

                    {/* GlowScore Progress */}
                    <div className="mt-6">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-bold text-gray-400">GLOBAL PROGRESS</span>
                            <span className="text-2xl font-bold text-purple-400">{glowScore}%</span>
                        </div>
                        <div className="text-sm text-gray-500 mb-3">Glow Up Mastery</div>

                        {/* Progress Bar */}
                        <div className="h-3 bg-white/5 rounded-full overflow-hidden mb-2">
                            <div
                                className="h-full bg-gradient-to-r from-purple-600 to-pink-500 rounded-full transition-all duration-500"
                                style={{ width: `${glowScore}%` }}
                            />
                        </div>
                        <div className="flex justify-between text-xs text-gray-500">
                            <span>Level {level} Achieved</span>
                            <span>{xpCurrent} XP to Level {level + 1}</span>
                        </div>
                    </div>
                </div>

                {/* Body Stats */}
                <div className="mb-6">
                    <div className="flex items-center gap-2 mb-4">
                        <BarChart3 className="w-5 h-5 text-purple-400" />
                        <h3 className="text-lg font-bold">Body Stats</h3>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        {[
                            { label: 'Weight', value: localProfile.weight || 0, unit: 'kg', icon: '⚖️', field: 'weight' },
                            { label: 'Height', value: localProfile.height || 0, unit: 'cm', icon: '📏', field: 'height' },
                            { label: 'Age', value: localProfile.age || 0, unit: 'yrs', icon: '🎂', field: 'age' },
                            { label: 'Body Fat', value: localProfile.bodyFat || 0, unit: '%', icon: '📊', field: 'bodyFat' },
                        ].map((stat) => (
                            <div key={stat.label} className="bg-white/5 backdrop-blur-xl rounded-2xl p-4 border border-white/5">
                                <div className="text-2xl mb-2">{stat.icon}</div>
                                {isEditing ? (
                                    <input
                                        type="number"
                                        value={localProfile[stat.field as keyof Profile] || ''}
                                        onChange={(e) => setLocalProfile({ ...localProfile, [stat.field]: parseFloat(e.target.value) || 0 })}
                                        className="w-full bg-white/10 rounded-lg px-2 py-1 text-2xl font-bold mb-1 outline-none focus:ring-2 focus:ring-purple-500"
                                    />
                                ) : (
                                    <div className="text-3xl font-bold mb-1">
                                        {stat.value}
                                        <span className="text-sm text-gray-400 ml-1">{stat.unit}</span>
                                    </div>
                                )}
                                <div className="text-xs text-gray-500">{stat.label}</div>
                            </div>
                        ))}
                    </div>

                    {isEditing ? (
                        <div className="flex gap-2 mt-4">
                            <button
                                onClick={handleSave}
                                className="flex-1 bg-purple-600 hover:bg-purple-500 py-3 rounded-xl font-bold"
                            >
                                Save Changes
                            </button>
                            <button
                                onClick={() => {
                                    setLocalProfile(user.profile);
                                    setIsEditing(false);
                                }}
                                className="flex-1 bg-white/10 hover:bg-white/20 py-3 rounded-xl font-bold"
                            >
                                Cancel
                            </button>
                        </div>
                    ) : (
                        <button
                            onClick={() => setIsEditing(true)}
                            className="w-full mt-4 bg-white/5 hover:bg-white/10 py-3 rounded-xl font-bold flex items-center justify-center gap-2"
                        >
                            <Edit2 className="w-4 h-4" />
                            Edit Stats
                        </button>
                    )}
                </div>

                {/* Personal Goals */}
                <div className="mb-6">
                    <div className="flex items-center gap-2 mb-4">
                        <Target className="w-5 h-5 text-purple-400" />
                        <h3 className="text-lg font-bold">Personal Goals</h3>
                    </div>

                    <div className="space-y-3">
                        <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-4 border border-white/5 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-blue-600/20 rounded-full flex items-center justify-center">
                                    💧
                                </div>
                                <div>
                                    <div className="font-bold">Daily Hydration</div>
                                    <div className="text-sm text-gray-400">Goal: 8 cups per day</div>
                                </div>
                            </div>
                            <ChevronRight className="w-5 h-5 text-gray-500" />
                        </div>

                        <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-4 border border-white/5 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-orange-600/20 rounded-full flex items-center justify-center">
                                    😊
                                </div>
                                <div>
                                    <div className="font-bold">Skin Care Routine</div>
                                    <div className="text-sm text-gray-400">Current streak: 12 days</div>
                                </div>
                            </div>
                            <ChevronRight className="w-5 h-5 text-gray-500" />
                        </div>
                    </div>
                </div>

                {/* Goals Text */}
                <div className="mb-6">
                    <label className="block text-sm font-bold text-gray-400 mb-2">YOUR GOALS</label>
                    {isEditing ? (
                        <textarea
                            value={localProfile.goals || ''}
                            onChange={(e) => setLocalProfile({ ...localProfile, goals: e.target.value })}
                            className="w-full bg-white/5 backdrop-blur-xl rounded-2xl p-4 border border-white/10 outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                            rows={3}
                            placeholder="Enter your fitness and wellness goals..."
                        />
                    ) : (
                        <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-4 border border-white/5">
                            <p className="text-gray-300">
                                {localProfile.goals || 'No goals set yet. Click Edit Stats to add your goals.'}
                            </p>
                        </div>
                    )}
                </div>

                {/* Preferences */}
                <div className="mb-6">
                    <h3 className="text-lg font-bold mb-4">Preferences</h3>

                    <div className="space-y-3">
                        {/* Weight Unit Toggle */}
                        <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-4 border border-white/5 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <BarChart3 className="w-5 h-5 text-purple-400" />
                                <span className="font-bold">Weight Unit</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => updateUser(prev => ({ ...prev, profile: { ...prev.profile, weightUnit: 'kg' } }))}
                                    className={`px-3 py-1 rounded-lg font-bold text-sm ${user.profile.weightUnit === 'kg' ? 'bg-purple-600 text-white' : 'bg-white/10 text-gray-400'}`}
                                >
                                    KG
                                </button>
                                <button
                                    onClick={() => updateUser(prev => ({ ...prev, profile: { ...prev.profile, weightUnit: 'lbs' } }))}
                                    className={`px-3 py-1 rounded-lg font-bold text-sm ${user.profile.weightUnit === 'lbs' ? 'bg-purple-600 text-white' : 'bg-white/10 text-gray-400'}`}
                                >
                                    LBS
                                </button>
                            </div>
                        </div>

                        <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-4 border border-white/5 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Bell className="w-5 h-5 text-purple-400" />
                                <span className="font-bold">Smart Notifications</span>
                            </div>
                            <div className="w-12 h-6 bg-purple-600 rounded-full relative cursor-pointer">
                                <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div>
                            </div>
                        </div>

                        <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-4 border border-white/5 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Shield className="w-5 h-5 text-purple-400" />
                                <span className="font-bold">Privacy & Data</span>
                            </div>
                            <ChevronRight className="w-5 h-5 text-gray-500" />
                        </div>

                        <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-4 border border-white/5 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <TrendingUp className="w-5 h-5 text-purple-400" />
                                <span className="font-bold">AI Insights Frequency</span>
                            </div>
                            <span className="text-purple-400 font-bold text-sm">Daily High</span>
                        </div>
                    </div>
                </div>

                {/* Logout */}
                <button className="w-full bg-red-600/10 hover:bg-red-600/20 border border-red-500/30 text-red-400 py-4 rounded-2xl font-bold flex items-center justify-center gap-2">
                    <LogOut className="w-5 h-5" />
                    Logout Alex Rivers
                </button>

                <div className="text-center mt-4 text-xs text-gray-600">
                    Glow Up AI v1.0.0
                </div>
            </div>
        </div>
    );
}
