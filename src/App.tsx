import React, { useState, useEffect } from 'react';
import Layout from './components/layout/Layout';
import GymView from './views/GymView';
import FoodView from './views/FoodView';
import SkinView from './views/SkinView';
import CoachView from './views/CoachView';
import HomeView from './views/HomeView';
import ProfileView from './views/ProfileView';
import { UserState } from './types';
import { MOCK_PLANS, MOCK_MEALS, MOCK_SKIN, MOCK_MEDS } from './mockData';

export default function App() {
    const [activeTab, setActiveTab] = useState('home');

    // GLOBAL STATE
    const [user, setUser] = useState<UserState>({
        profile: { sleepScore: 72, stressLevel: 'medium', weightUnit: 'kg', glowScore: 50 },
        lastLoginDate: new Date().toLocaleDateString(),
        workoutPlans: MOCK_PLANS,
        activeSession: null,
        workoutHistory: [
            { date: new Date(Date.now() - 86400000 * 1), workoutName: 'Legs A', volume: 12000 },
            { date: new Date(Date.now() - 86400000 * 2), workoutName: 'Push A', volume: 8500 },
            { date: new Date(Date.now() - 86400000 * 4), workoutName: 'Pull A', volume: 9200 },
            { date: new Date(Date.now() - 86400000 * 5), workoutName: 'Push A', volume: 8800 },
        ],
        exerciseGuides: {},
        meals: MOCK_MEALS,
        skincare: MOCK_SKIN,
        medications: MOCK_MEDS,
        chatHistory: [
            { role: 'ai', text: "Salut ! Je suis ton coach GlowUp. Je peux modifier tes entraînements, ajouter tes repas ou ajuster ta routine skincare. Dis-moi ce dont tu as besoin !" }
        ]
    });

    // LOAD STATE FROM LOCAL STORAGE ON MOUNT
    useEffect(() => {
        const savedUser = localStorage.getItem('glowup_user_state');
        if (savedUser) {
            try {
                // Parse dates back fro JSON strings
                const parsed = JSON.parse(savedUser, (key, value) => {
                    if (key === 'date' || key === 'timestamp' || key === 'lastPerformed') return new Date(value);
                    return value;
                });
                setUser(parsed);
            } catch (e) {
                console.error("Failed to load state", e);
            }
        }
    }, []);

    // SAVE STATE TO LOCAL STORAGE ON CHANGE
    useEffect(() => {
        localStorage.setItem('glowup_user_state', JSON.stringify(user));
    }, [user]);

    // DAILY RESET LOGIC
    useEffect(() => {
        const today = new Date().toLocaleDateString();
        if (user.lastLoginDate !== today) {
            setUser(prev => ({
                ...prev,
                lastLoginDate: today,
                // Don't reset meals completely if we want history, but for MVP daily reset is fine
                meals: [],
                skincare: prev.skincare.map(s => ({ ...s, completed: false })),
                medications: prev.medications.map(m => ({ ...m, taken: false })),
                profile: { ...prev.profile, sleepScore: Math.floor(Math.random() * (90 - 60) + 60) }
            }));
        }
    }, []);

    return (
        <>
            <Layout activeTab={activeTab} onTabChange={setActiveTab}>
                {activeTab === 'home' && <HomeView user={user} updateUser={setUser} onNavigate={setActiveTab} />}
                {activeTab === 'gym' && <GymView user={user} updateUser={setUser} />}
                {activeTab === 'food' && <FoodView user={user} updateUser={setUser} />}
                {activeTab === 'skin' && <SkinView user={user} updateUser={setUser} />}
                {activeTab === 'profile' && <ProfileView user={user} updateUser={setUser} />}
            </Layout>

            {/* Chat Overlay */}
            {activeTab === 'chat' && (
                <CoachView
                    user={user}
                    updateUser={setUser}
                    onClose={() => setActiveTab('home')}
                    onNavigate={setActiveTab}
                />
            )}
        </>
    );
}
