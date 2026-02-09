import React, { useState, useEffect, useRef } from 'react';
import { ChevronRight, Sparkles, X } from 'lucide-react';
import { UserState, WorkoutPlan, WorkoutExercise } from '../types';
import { chatWithCoach, parseFoodLog } from '../services/gemini';

interface CoachViewProps {
    user: UserState;
    updateUser: (fn: (prev: UserState) => UserState) => void;
    onClose: () => void;
    onNavigate: (tab: 'home' | 'gym' | 'food' | 'skin') => void;
}

export default function CoachView({ user, updateUser, onClose, onNavigate }: CoachViewProps) {
    // Use global chat history instead of local state
    const messages = user.chatHistory || [];
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    const handleSend = async () => {
        if (!input.trim()) return;
        const userMsg = input;
        setInput("");

        // Optimistically update UI with user message
        const newHistory = [...messages, { role: 'user' as const, text: userMsg }];
        updateUser(prev => ({ ...prev, chatHistory: newHistory }));

        setLoading(true);

        try {
            // Send to Gemini with Context (History + User State)
            const result = await chatWithCoach(newHistory, user);

            // Execute Action if present
            if (result.type === 'CREATE_WORKOUT') {
                const { planName, exercises } = result.payload;
                if (planName) {
                    updateUser(prev => {
                        const newPlan: WorkoutPlan = {
                            id: Date.now().toString(),
                            name: planName,
                            exercises: (exercises || []).map((ex: any, i: number) => ({
                                id: 'ex-' + Date.now() + '-' + i,
                                name: ex.name,
                                sets: (ex.sets || []).map((set: any, j: number) => ({
                                    id: 's-' + Date.now() + '-' + i + '-' + j,
                                    reps: set.reps || 10,
                                    weight: set.weight || 0,
                                    type: set.type || 'normal',
                                    completed: false
                                }))
                            }))
                        };
                        return { ...prev, workoutPlans: [...prev.workoutPlans, newPlan] };
                    });
                }
            } else if (result.type === 'UPDATE_WORKOUT') {
                const { planName, action, exercises, exerciseName } = result.payload;
                if (planName) {
                    updateUser(prev => {
                        // FUZZY MATCHING LOGIC
                        let planIndex = prev.workoutPlans.findIndex(p => p.name.toLowerCase() === planName.toLowerCase());

                        if (planIndex === -1) {
                            planIndex = prev.workoutPlans.findIndex(p => p.name.toLowerCase().includes(planName.toLowerCase()));
                        }

                        if (planIndex === -1) {
                            const words = planName.split(' ');
                            if (words.length > 0) {
                                planIndex = prev.workoutPlans.findIndex(p => p.name.toLowerCase().includes(words[0].toLowerCase()));
                            }
                        }

                        if (planIndex !== -1) {
                            const plan = prev.workoutPlans[planIndex];
                            if (action === 'add') {
                                // Prepare new exercises to add
                                let newExercisesToAdd: WorkoutExercise[] = [];

                                // Handle detailed exercises array
                                if (exercises && exercises.length > 0) {
                                    newExercisesToAdd = exercises.map((ex: any, i: number) => ({
                                        id: 'ex-' + Date.now() + '-' + i,
                                        name: ex.name,
                                        sets: (ex.sets || []).map((set: any, j: number) => ({
                                            id: 's-' + Date.now() + '-' + j,
                                            reps: set.reps || 10,
                                            weight: set.weight || 0,
                                            type: set.type || 'normal',
                                            completed: false
                                        }))
                                    }));
                                }
                                // Fallback for simple exerciseName (backward compatibility or simple prompts)
                                else if (exerciseName) {
                                    newExercisesToAdd = [{
                                        id: Date.now().toString(),
                                        name: exerciseName,
                                        sets: [{ id: 's1', reps: 10, weight: 0, type: 'normal', completed: false }]
                                    }];
                                }

                                const newPlans = [...prev.workoutPlans];
                                newPlans[planIndex] = { ...plan, exercises: [...plan.exercises, ...newExercisesToAdd] };
                                return { ...prev, workoutPlans: newPlans };
                            }
                        }
                        return prev;
                    });
                }

            } else if (result.type === 'ADD_MEAL') {
                if (result.payload.text) {
                    const parsed = await parseFoodLog(result.payload.text);
                    updateUser(prev => ({
                        ...prev,
                        meals: [
                            {
                                id: Date.now().toString(),
                                name: parsed.name,
                                macros: { calories: parsed.calories, protein: parsed.protein, carbs: parsed.carbs, fats: parsed.fats },
                                timestamp: new Date(),
                                isAiGenerated: true,
                                isFavorite: false
                            },
                            ...prev.meals
                        ]
                    }));
                }
            } else if (result.type === 'UPDATE_SKIN') {
                const { product, category, action } = result.payload;
                if (action === 'add' && product && category) {
                    updateUser(prev => ({
                        ...prev,
                        skincare: [...prev.skincare, { id: Date.now().toString(), step: 'Extra', product, category, completed: false }]
                    }));
                }
            } else if (result.type === 'UPDATE_REST_TIME') {
                const { planName, exerciseName, restTime } = result.payload;
                if (planName && exerciseName && restTime) {
                    updateUser(prev => {
                        const planIndex = prev.workoutPlans.findIndex(p =>
                            p.name.toLowerCase().includes(planName.toLowerCase())
                        );
                        if (planIndex !== -1) {
                            const updatedPlans = [...prev.workoutPlans];
                            const plan = updatedPlans[planIndex];
                            const exerciseIndex = plan.exercises.findIndex(ex =>
                                ex.name.toLowerCase().includes(exerciseName.toLowerCase())
                            );
                            if (exerciseIndex !== -1) {
                                updatedPlans[planIndex] = {
                                    ...plan,
                                    exercises: plan.exercises.map((ex, idx) =>
                                        idx === exerciseIndex ? { ...ex, restTime } : ex
                                    )
                                };
                            }
                            return { ...prev, workoutPlans: updatedPlans };
                        }
                        return prev;
                    });
                }
            } else if (result.type === 'NAVIGATE') {
                const { navigateTo } = result.payload;
                if (navigateTo) {
                    onNavigate(navigateTo as 'home' | 'gym' | 'food' | 'skin');
                    onClose(); // Close chat after navigation
                }
            }

            // Update chat with AI response
            updateUser(prev => ({
                ...prev,
                chatHistory: [...prev.chatHistory, { role: 'ai', text: result.message }]
            }));

        } catch (error) {
            console.error("Chat Error", error);
            // Add error message to chat
            updateUser(prev => ({
                ...prev,
                chatHistory: [...prev.chatHistory, { role: 'ai', text: "Désolé, j'ai eu un problème technique. Peux-tu répéter ?" }]
            }));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }, [messages, loading]);

    return (
        <div className="fixed inset-0 bg-dark-bg z-40 flex flex-col pt-safe animate-fade-in">
            <div className="p-4 border-b border-white/10 flex items-center justify-between bg-dark-bg/95 backdrop-blur">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-glow-500 to-blue-600 flex items-center justify-center">
                        <Sparkles className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h2 className="font-bold">GlowUp Coach</h2>
                        <div className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                            <span className="text-xs text-gray-400">Connected to App State</span>
                        </div>
                    </div>
                </div>
                <button onClick={onClose} className="p-2 bg-white/5 rounded-full hover:bg-white/10"><X className="w-5 h-5" /></button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4" ref={scrollRef}>
                {messages.map((m, i) => (
                    <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] p-4 rounded-2xl text-sm leading-relaxed ${m.role === 'user' ? 'bg-glow-600 text-white rounded-tr-sm' : 'bg-dark-card border border-white/10 rounded-tl-sm'}`}>
                            {m.text}
                        </div>
                    </div>
                ))}
                {loading && <div className="text-xs text-gray-500 ml-4">GlowUp Coach tape un message...</div>}
            </div>

            <div className="p-4 border-t border-white/10 bg-dark-card pb-safe">
                <div className="flex gap-2">
                    <input
                        className="flex-1 bg-black/50 border border-white/10 rounded-full px-4 py-3 text-sm focus:border-glow-500 outline-none"
                        placeholder="Pose-moi une question..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                        disabled={loading}
                    />
                    <button onClick={handleSend} disabled={loading} className="bg-white text-black rounded-full w-12 h-12 flex items-center justify-center hover:scale-105 transition-transform disabled:opacity-50">
                        <ChevronRight className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </div>
    );
}
