import React, { useState } from 'react';
import { Play, Minimize2, CheckCircle2, Info, X, Save, RotateCcw, Plus, Trash2, GripVertical, Settings, BarChart3, Flame } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, AreaChart, Area } from 'recharts';
import { UserState, WorkoutPlan, WorkoutSet, WorkoutExercise, ExerciseGuide } from '../types';
import { SessionTimer } from '../components/shared/SessionTimer';
import { getExerciseGuide } from '../services/exerciseDB';
import { RestTimer } from '../components/RestTimer';

interface GymViewProps {
    user: UserState;
    updateUser: (fn: (prev: UserState) => UserState) => void;
}

export default function GymView({ user, updateUser }: GymViewProps) {
    const [viewMode, setViewMode] = useState<'home' | 'edit'>('home');
    const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
    const [guideModalOpen, setGuideModalOpen] = useState<string | null>(null);
    const [newExerciseName, setNewExerciseName] = useState("");
    const [draggedItemIndex, setDraggedItemIndex] = useState<number | null>(null);
    const [localPlan, setLocalPlan] = useState<WorkoutPlan | null>(null);
    const [restTimerActive, setRestTimerActive] = useState(false);
    const [restDuration, setRestDuration] = useState(90); // default 90 seconds
    const [deleteConfirmPlanId, setDeleteConfirmPlanId] = useState<string | null>(null);
    const [deleteConfirmHistoryId, setDeleteConfirmHistoryId] = useState<string | null>(null);

    // --- ACTIONS ---
    const startSession = (planId: string) => {
        const plan = user.workoutPlans.find(p => p.id === planId);
        if (!plan) return;

        const sessionExercises = JSON.parse(JSON.stringify(plan.exercises));

        updateUser(prev => ({
            ...prev,
            activeSession: {
                workoutId: planId,
                startTime: Date.now(),
                elapsedSeconds: prev.activeSession ? prev.activeSession.elapsedSeconds : 0,
                exercises: sessionExercises,
                isMinimized: false,
                isPaused: false
            }
        }));
    };

    const updateSessionSet = (exerciseId: string, setId: string, field: keyof WorkoutSet, value: any) => {
        if (!user.activeSession) return;

        const updatedExercises = user.activeSession.exercises.map(ex => {
            if (ex.id !== exerciseId) return ex;
            return {
                ...ex,
                sets: ex.sets.map(set => set.id === setId ? { ...set, [field]: value } : set)
            };
        });

        updateUser(prev => ({
            ...prev,
            activeSession: { ...prev.activeSession!, exercises: updatedExercises }
        }));

        // If completing a set, trigger rest timer
        if (field === 'completed' && value === true) {
            const exercise = user.activeSession.exercises.find(e => e.id === exerciseId);
            const restTime = exercise?.restTime || 90; // Default to 90 seconds
            setRestDuration(restTime);
            setRestTimerActive(true);
        }
    };

    const finishSession = () => {
        if (!user.activeSession) return;
        const planName = user.workoutPlans.find(p => p.id === user.activeSession!.workoutId)?.name || "Workout";

        let totalVolume = 0;
        const exercisePerformances: any[] = [];

        user.activeSession.exercises.forEach(ex => {
            let exerciseVolume = 0;
            let completedSets = 0;
            let totalReps = 0;

            ex.sets.forEach(s => {
                if (s.completed) {
                    const setVolume = s.weight * s.reps;
                    exerciseVolume += setVolume;
                    totalVolume += setVolume;
                    completedSets++;
                    totalReps += s.reps;
                }
            });

            if (completedSets > 0) {
                exercisePerformances.push({
                    name: ex.name,
                    volume: exerciseVolume,
                    sets: completedSets,
                    totalReps
                });
            }
        });

        updateUser(prev => {
            const newHistory: any = {
                date: new Date(),
                workoutName: planName,
                volume: totalVolume,
                exercises: exercisePerformances
            };

            return {
                ...prev,
                activeSession: null,
                workoutHistory: [...prev.workoutHistory, newHistory]
            };
        });

        // Trigger AI analysis (async, non-blocking)
        if (exercisePerformances.length > 0) {
            import('../services/workoutAnalysis').then(({ analyzeWorkout }) => {
                analyzeWorkout({
                    date: new Date(),
                    workoutName: planName,
                    volume: totalVolume,
                    exercises: exercisePerformances
                }).then(analysis => {
                    // Update workout history with AI analysis
                    updateUser(prev => {
                        const updatedHistory = [...prev.workoutHistory];
                        const lastWorkout = updatedHistory[updatedHistory.length - 1];
                        if (lastWorkout) {
                            lastWorkout.aiAnalysis = analysis;
                        }

                        // Update GlowScore
                        const currentGlow = prev.profile.glowScore || 50;
                        const newGlow = Math.max(0, Math.min(100, currentGlow + analysis.glowScoreImpact));

                        return {
                            ...prev,
                            workoutHistory: updatedHistory,
                            profile: { ...prev.profile, glowScore: newGlow }
                        };
                    });
                });
            });
        }
    };

    const pauseSession = () => {
        updateUser(prev => prev.activeSession ? ({ ...prev, activeSession: { ...prev.activeSession, isPaused: true } }) : prev);
    };

    const resumePausedSession = () => {
        updateUser(prev => prev.activeSession ? ({ ...prev, activeSession: { ...prev.activeSession, isPaused: false } }) : prev);
    };

    const discardSession = () => {
        updateUser(prev => ({ ...prev, activeSession: null }));
    };

    const minimizeSession = () => {
        updateUser(prev => prev.activeSession ? ({ ...prev, activeSession: { ...prev.activeSession, isMinimized: true } }) : prev);
    };

    const resumeSession = () => {
        updateUser(prev => prev.activeSession ? ({ ...prev, activeSession: { ...prev.activeSession, isMinimized: false } }) : prev);
    };

    const updatePlan = (planId: string, updates: Partial<WorkoutPlan>) => {
        updateUser(prev => ({
            ...prev,
            workoutPlans: prev.workoutPlans.map(p => p.id === planId ? { ...p, ...updates } : p)
        }));
    };

    const toggleWeightUnit = () => {
        updateUser(prev => ({
            ...prev,
            profile: { ...prev.profile, weightUnit: prev.profile.weightUnit === 'kg' ? 'lbs' : 'kg' }
        }));
    };

    const deletePlan = (planId: string) => {
        updateUser(prev => ({
            ...prev,
            workoutPlans: prev.workoutPlans.filter(p => p.id !== planId)
        }));
        setDeleteConfirmPlanId(null);
    };

    const deleteHistory = (historyId: string) => {
        updateUser(prev => ({
            ...prev,
            workoutHistory: prev.workoutHistory.filter(h => h.id !== historyId)
        }));
        setDeleteConfirmHistoryId(null);
    };

    const fetchExerciseGuideData = async (name: string) => {
        if (user.exerciseGuides[name]) return;

        const guide = await getExerciseGuide(name);
        updateUser(prev => ({
            ...prev,
            exerciseGuides: { ...prev.exerciseGuides, [name]: guide }
        }));
    };

    // --- HELPERS ---
    const toDisplayWeight = (kg: number, unit: 'kg' | 'lbs') => unit === 'kg' ? kg : Math.round(kg * 2.20462);
    const fromDisplayWeight = (displayVal: number, unit: 'kg' | 'lbs') => unit === 'kg' ? displayVal : displayVal / 2.20462;


    // ACTIVE SESSION OVERLAY
    if (user.activeSession && !user.activeSession.isMinimized) {
        const guide = guideModalOpen ? user.exerciseGuides[guideModalOpen] : null;

        return (
            <div className="fixed inset-0 bg-black z-50 flex flex-col animate-fade-in pb-safe">
                {/* Session Header */}
                <div className="p-6 bg-gradient-to-b from-glow-900/50 to-transparent border-b border-white/10 pt-safe">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-2xl font-bold italic tracking-tighter">
                            {user.activeSession.isPaused ? 'SESSION PAUSED' : 'SESSION ACTIVE'}
                        </h2>
                        <div className="flex items-center gap-2">
                            <div className="flex items-center gap-2 font-mono text-glow-400">
                                <ClockIcon />
                                <SessionTimer startTime={user.activeSession.startTime} isPaused={user.activeSession.isPaused} />
                            </div>
                            <button onClick={minimizeSession} className="p-2 bg-white/10 rounded-full hover:bg-white/20">
                                <Minimize2 className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        {user.activeSession.isPaused ? (
                            <button onClick={resumePausedSession} className="flex-1 bg-glow-600 hover:bg-glow-500 text-white font-bold py-3 rounded-lg uppercase tracking-widest">
                                ▶ Resume
                            </button>
                        ) : (
                            <button onClick={pauseSession} className="flex-1 bg-yellow-600 hover:bg-yellow-500 text-white font-bold py-3 rounded-lg uppercase tracking-widest">
                                ⏸ Pause
                            </button>
                        )}
                        <button onClick={discardSession} className="flex-1 bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 rounded-lg uppercase tracking-widest">
                            🗑 Discard
                        </button>
                        <button onClick={finishSession} className="flex-1 bg-green-600 hover:bg-green-500 text-white font-bold py-3 rounded-lg uppercase tracking-widest">
                            ✓ Finish
                        </button>
                    </div>
                </div>

                {/* Exercises List */}
                <div className="flex-1 overflow-y-auto p-4 space-y-6">
                    {user.activeSession.exercises.map((ex, exIdx) => (
                        <div key={ex.id} className="bg-dark-card rounded-xl overflow-hidden border border-white/5">
                            <div className="p-3 bg-white/5 flex justify-between items-center">
                                <div className="flex items-center gap-2">
                                    <span className="font-bold text-lg">{ex.name}</span>
                                    <button onClick={() => { setGuideModalOpen(ex.name); fetchExerciseGuideData(ex.name); }} className="text-glow-400">
                                        <Info className="w-5 h-5" />
                                    </button>
                                </div>
                                <span className="text-xs text-gray-500 uppercase">Exercise {exIdx + 1}</span>
                            </div>
                            <div className="p-3 grid grid-cols-12 gap-2 text-xs text-gray-500 uppercase font-bold mb-1 px-4">
                                <div className="col-span-1">Set</div>
                                <div className="col-span-3">Type</div>
                                <div className="col-span-3">{user.profile.weightUnit}</div>
                                <div className="col-span-3">Reps</div>
                                <div className="col-span-2 text-right">Done</div>
                            </div>
                            <div className="space-y-1 px-2 pb-3">
                                {ex.sets.map((set, idx) => (
                                    <div key={set.id} className={`grid grid-cols-12 gap-2 items-center p-2 rounded-lg transition-colors ${set.completed ? 'bg-green-900/20' : 'bg-dark-surface'}`}>
                                        <div className="col-span-1 text-center font-mono text-gray-400">{idx + 1}</div>
                                        <div className="col-span-3">
                                            <select
                                                value={set.type}
                                                onChange={(e) => updateSessionSet(ex.id, set.id, 'type', e.target.value)}
                                                className="w-full bg-transparent text-xs font-bold uppercase outline-none"
                                            >
                                                <option value="normal">Normal</option>
                                                <option value="warmup">Warm</option>
                                                <option value="failure">Fail</option>
                                                <option value="dropset">Drop</option>
                                            </select>
                                        </div>
                                        <div className="col-span-3">
                                            <input
                                                type="number"
                                                value={toDisplayWeight(set.weight, user.profile.weightUnit).toFixed(0)}
                                                onChange={(e) => updateSessionSet(ex.id, set.id, 'weight', fromDisplayWeight(parseFloat(e.target.value), user.profile.weightUnit))}
                                                className="w-full bg-transparent border-b border-gray-700 focus:border-glow-500 text-center text-lg font-mono outline-none"
                                            />
                                        </div>
                                        <div className="col-span-3">
                                            <input
                                                type="number"
                                                value={set.reps}
                                                onChange={(e) => updateSessionSet(ex.id, set.id, 'reps', parseFloat(e.target.value))}
                                                className="w-full bg-transparent border-b border-gray-700 focus:border-glow-500 text-center text-lg font-mono outline-none"
                                            />
                                        </div>
                                        <div className="col-span-2 flex justify-end">
                                            <button
                                                onClick={() => updateSessionSet(ex.id, set.id, 'completed', !set.completed)}
                                                className={`h-8 w-8 rounded flex items-center justify-center transition-all ${set.completed ? 'bg-green-500 text-black' : 'bg-gray-700 text-gray-400'}`}
                                            >
                                                <CheckCircle2 className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>

                {/* GUIDE MODAL */}
                {guideModalOpen && (
                    <div className="absolute inset-0 z-[60] bg-black/90 backdrop-blur-xl p-6 flex flex-col overflow-y-auto pt-safe">
                        <button onClick={() => setGuideModalOpen(null)} className="absolute top-4 right-4 p-2 bg-white/10 rounded-full z-10">
                            <X className="w-6 h-6" />
                        </button>

                        <h2 className="text-3xl font-bold mb-4 mt-8">{guideModalOpen}</h2>

                        {!guide ? (
                            <div className="flex items-center justify-center h-64 text-glow-400 gap-2">
                                <div className="animate-spin w-5 h-5 border-2 border-current border-t-transparent rounded-full" /> Asking Gemini...
                            </div>
                        ) : (
                            <div className="space-y-6 animate-fade-in">
                                <div className="aspect-video bg-white/5 rounded-2xl overflow-hidden border border-white/10 relative group">
                                    <img src={guide.gifUrl} alt="Demo" className="w-full h-full object-cover" />
                                    <div className="absolute bottom-2 right-2 bg-black/60 px-2 py-1 text-xs rounded">AI Generated Visualization</div>
                                </div>

                                <div className="bg-dark-card p-4 rounded-xl border border-white/5">
                                    <h3 className="font-bold text-lg mb-2 flex items-center gap-2">
                                        <div className="w-4 h-4 text-yellow-400" /> Focus Point
                                    </h3>
                                    <p className="text-gray-300 leading-relaxed">{guide.description}</p>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-dark-card p-4 rounded-xl border border-white/5">
                                        <h3 className="font-bold text-sm text-gray-400 uppercase mb-3">Key Tips</h3>
                                        <ul className="space-y-2 text-sm">
                                            {guide.tips.map((tip, i) => (
                                                <li key={i} className="flex gap-2">
                                                    <span className="text-glow-500">•</span> {tip}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                    <div className="bg-dark-card rounded-xl border border-white/5 overflow-hidden relative">
                                        <img src={guide.muscleImage} alt="Muscles" className="w-full h-full object-cover opacity-80" />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end p-2">
                                            <span className="text-xs font-bold text-white">Target Muscles</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* REST TIMER */}
                {restTimerActive && (
                    <RestTimer
                        duration={restDuration}
                        onComplete={() => setRestTimerActive(false)}
                        onSkip={() => setRestTimerActive(false)}
                    />
                )}
            </div>
        );
    }

    // EDIT MODE
    if (viewMode === 'edit' && localPlan) {
        const handleDragStart = (index: number) => {
            setDraggedItemIndex(index);
        };

        const handleDragOver = (e: React.DragEvent, index: number) => {
            e.preventDefault();
        };

        const handleDrop = (index: number) => {
            if (draggedItemIndex === null || draggedItemIndex === index) return;
            const newExercises = [...localPlan.exercises];
            const draggedItem = newExercises[draggedItemIndex];
            newExercises.splice(draggedItemIndex, 1);
            newExercises.splice(index, 0, draggedItem);
            setLocalPlan({ ...localPlan, exercises: newExercises });
            setDraggedItemIndex(null);
        };

        const handleUpdatePlanSet = (exId: string, setId: string, field: keyof WorkoutSet, value: any) => {
            const newExercises = localPlan.exercises.map(ex => {
                if (ex.id !== exId) return ex;
                return {
                    ...ex,
                    sets: ex.sets.map(s => s.id === setId ? { ...s, [field]: value } : s)
                };
            });
            setLocalPlan({ ...localPlan, exercises: newExercises });
        };

        const handleAddSet = (exId: string) => {
            const newExercises = localPlan.exercises.map(ex => {
                if (ex.id !== exId) return ex;
                const lastSet = ex.sets[ex.sets.length - 1];
                const newSet: WorkoutSet = {
                    id: Date.now().toString(),
                    reps: lastSet ? lastSet.reps : 10,
                    weight: lastSet ? lastSet.weight : 0,
                    type: lastSet ? lastSet.type : 'normal',
                    completed: false
                };
                return { ...ex, sets: [...ex.sets, newSet] };
            });
            setLocalPlan({ ...localPlan, exercises: newExercises });
        };

        const handleRemoveSet = (exId: string, setId: string) => {
            const newExercises = localPlan.exercises.map(ex => {
                if (ex.id !== exId) return ex;
                return { ...ex, sets: ex.sets.filter(s => s.id !== setId) };
            });
            setLocalPlan({ ...localPlan, exercises: newExercises });
        };

        const handleAddExercise = () => {
            if (!newExerciseName) return;
            const newEx: WorkoutExercise = {
                id: Date.now().toString(),
                name: newExerciseName,
                sets: [{ id: 's1', reps: 10, weight: 0, type: 'normal', completed: false }]
            };
            setLocalPlan({ ...localPlan, exercises: [...localPlan.exercises, newEx] });
            setNewExerciseName("");
        };

        const handleRemoveExercise = (exId: string) => {
            setLocalPlan({ ...localPlan, exercises: localPlan.exercises.filter(e => e.id !== exId) });
        };

        const handleSaveChanges = () => {
            updatePlan(localPlan.id, { name: localPlan.name, exercises: localPlan.exercises });
            setViewMode('home');
            setEditingPlanId(null);
        };

        const handleUpdatePlanName = (newName: string) => {
            setLocalPlan({ ...localPlan, name: newName });
        };

        return (
            <div className="pb-24 animate-fade-in">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-4">
                        <button onClick={() => setViewMode('home')} className="p-2 bg-white/10 rounded-full hover:bg-white/20">
                            <RotateCcw className="w-5 h-5" />
                        </button>
                        <input
                            value={localPlan.name}
                            onChange={(e) => handleUpdatePlanName(e.target.value)}
                            className="text-2xl font-bold bg-transparent border-b-2 border-transparent hover:border-glow-500/50 focus:border-glow-500 outline-none px-2 py-1 rounded"
                        />
                    </div>
                    <button
                        onClick={handleSaveChanges}
                        className="bg-glow-500 hover:bg-glow-600 text-white px-4 py-2 rounded-xl font-bold flex items-center gap-2 transition-colors shadow-[0_0_15px_rgba(139,92,246,0.3)]"
                    >
                        <Save className="w-4 h-4" /> UPDATE
                    </button>
                </div>

                <div className="space-y-4">
                    {localPlan.exercises.map((ex, idx) => (
                        <div
                            key={ex.id}
                            className={`bg-dark-card p-4 rounded-xl border transition-colors ${draggedItemIndex === idx ? 'border-glow-500 bg-white/5 opacity-50' : 'border-white/5'}`}
                            draggable
                            onDragStart={() => handleDragStart(idx)}
                            onDragOver={(e) => handleDragOver(e, idx)}
                            onDrop={() => handleDrop(idx)}
                        >
                            {/* Exercise Header */}
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="cursor-grab active:cursor-grabbing p-1 text-gray-500 hover:text-white">
                                        <GripVertical className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h3 className="font-bold text-lg">{ex.name}</h3>
                                            <button onClick={() => { setGuideModalOpen(ex.name); fetchExerciseGuideData(ex.name); }} className="text-glow-400 hover:text-glow-300">
                                                <Info className="w-4 h-4" />
                                            </button>
                                        </div>
                                        <p className="text-xs text-gray-500">{ex.sets.length} sets planned</p>
                                        {/* Rest Time Config */}
                                        <div className="flex items-center gap-2 mt-2">
                                            <span className="text-xs text-gray-500">Rest:</span>
                                            <input
                                                type="number"
                                                value={ex.restTime || 90}
                                                onChange={(e) => {
                                                    const updatedExercises = localPlan.exercises.map(exercise =>
                                                        exercise.id === ex.id ? { ...exercise, restTime: parseInt(e.target.value) || 90 } : exercise
                                                    );
                                                    setLocalPlan({ ...localPlan, exercises: updatedExercises });
                                                }}
                                                min="30"
                                                max="300"
                                                className="w-16 bg-white/10 border border-white/20 rounded px-2 py-1 text-xs text-center outline-none focus:border-glow-500"
                                            />
                                            <span className="text-xs text-gray-500">seconds</span>
                                        </div>
                                    </div>
                                </div>
                                <button onClick={() => handleRemoveExercise(ex.id)} className="text-red-400 p-2 hover:bg-white/5 rounded-full"><Trash2 className="w-4 h-4" /></button>
                            </div>

                            {/* Sets Editor */}
                            <div className="space-y-2 pl-8">
                                {ex.sets.map((set, sIdx) => (
                                    <div key={set.id} className="grid grid-cols-12 gap-2 items-center bg-black/20 p-2 rounded-lg text-sm">
                                        <div className="col-span-1 text-gray-500 font-mono text-center">{sIdx + 1}</div>
                                        <div className="col-span-4">
                                            <select
                                                value={set.type}
                                                onChange={(e) => handleUpdatePlanSet(ex.id, set.id, 'type', e.target.value)}
                                                className="w-full bg-transparent text-xs font-bold uppercase outline-none focus:text-glow-400"
                                            >
                                                <option value="normal">Normal</option>
                                                <option value="warmup">Warm</option>
                                                <option value="failure">Fail</option>
                                                <option value="dropset">Drop</option>
                                            </select>
                                        </div>
                                        <div className="col-span-5 flex items-center gap-1">
                                            <input
                                                type="number"
                                                value={set.reps}
                                                onChange={(e) => handleUpdatePlanSet(ex.id, set.id, 'reps', parseFloat(e.target.value))}
                                                className="w-12 bg-transparent border-b border-gray-700 focus:border-glow-500 text-center outline-none"
                                            />
                                            <span className="text-xs text-gray-500">reps</span>
                                        </div>
                                        <div className="col-span-2 flex justify-end">
                                            <button onClick={() => handleRemoveSet(ex.id, set.id)} className="text-gray-600 hover:text-red-400">
                                                <X className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                                <button
                                    onClick={() => handleAddSet(ex.id)}
                                    className="w-full py-2 bg-white/5 hover:bg-white/10 rounded-lg text-xs font-bold flex items-center justify-center gap-1 text-gray-400"
                                >
                                    <Plus className="w-3 h-3" /> Add Set
                                </button>
                            </div>
                        </div>
                    ))}

                    <div className="flex gap-2 pt-4">
                        <input
                            value={newExerciseName}
                            onChange={(e) => setNewExerciseName(e.target.value)}
                            placeholder="New Exercise Name"
                            className="flex-1 bg-black/50 border border-white/10 rounded-xl px-4 text-sm focus:border-glow-500 outline-none"
                        />
                        <button onClick={handleAddExercise} className="bg-glow-600 hover:bg-glow-500 text-white p-3 rounded-xl">
                            <Plus className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* GUIDE MODAL */}
                {guideModalOpen && (
                    <div className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-xl p-6 flex flex-col overflow-y-auto pt-safe animate-fade-in">
                        <button onClick={() => setGuideModalOpen(null)} className="absolute top-4 right-4 p-2 bg-white/10 rounded-full z-10">
                            <X className="w-6 h-6" />
                        </button>

                        <h2 className="text-3xl font-bold mb-4 mt-8">{guideModalOpen}</h2>

                        {!(user.exerciseGuides && user.exerciseGuides[guideModalOpen]) ? (
                            <div className="flex items-center justify-center h-64 text-glow-400 gap-2">
                                <div className="animate-spin w-5 h-5 border-2 border-current border-t-transparent rounded-full" /> Asking Gemini...
                            </div>
                        ) : (
                            <div className="space-y-6 animate-fade-in">
                                <div className="aspect-video bg-white/5 rounded-2xl overflow-hidden border border-white/10 relative group">
                                    <img src={user.exerciseGuides[guideModalOpen].gifUrl} alt="Demo" className="w-full h-full object-cover" />
                                    <div className="absolute bottom-2 right-2 bg-black/60 px-2 py-1 text-xs rounded">AI Generated Visualization</div>
                                </div>

                                <div className="bg-dark-card p-4 rounded-xl border border-white/5">
                                    <h3 className="font-bold text-lg mb-2 flex items-center gap-2">
                                        <div className="w-4 h-4 text-yellow-400" /> Focus Point
                                    </h3>
                                    <p className="text-gray-300 leading-relaxed">{user.exerciseGuides[guideModalOpen].description}</p>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-dark-card p-4 rounded-xl border border-white/5">
                                        <h3 className="font-bold text-sm text-gray-400 uppercase mb-3">Key Tips</h3>
                                        <ul className="space-y-2 text-sm">
                                            {user.exerciseGuides[guideModalOpen].tips.map((tip, i) => (
                                                <li key={i} className="flex gap-2">
                                                    <span className="text-glow-500">•</span> {tip}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                    <div className="bg-dark-card rounded-xl border border-white/5 overflow-hidden relative">
                                        <img src={user.exerciseGuides[guideModalOpen].muscleImage} alt="Muscles" className="w-full h-full object-cover opacity-80" />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end p-2">
                                            <span className="text-xs font-bold text-white">Target Muscles</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        )
    }

    // HOME MODE
    return (
        <div className="pb-24 space-y-8 animate-fade-in">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">Gym Terminal</h1>
                <button onClick={toggleWeightUnit} className="text-xs font-bold bg-white/10 px-3 py-1.5 rounded-full hover:bg-white/20 flex items-center gap-1">
                    <Settings className="w-3 h-3" /> {user.profile.weightUnit.toUpperCase()}
                </button>
            </div>

            {/* Active Session Floater */}
            {user.activeSession && user.activeSession.isMinimized && (
                <div className="bg-glow-900/40 border border-glow-500/50 p-4 rounded-2xl flex items-center justify-between cursor-pointer hover:bg-glow-900/60 transition-colors" onClick={resumeSession}>
                    <div className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                        <div>
                            <h4 className="font-bold text-sm">Session Paused</h4>
                            <div className="text-xs text-glow-300 font-mono"><SessionTimer startTime={user.activeSession.startTime} /> elapsed</div>
                        </div>
                    </div>
                    <Play className="w-5 h-5 fill-white" />
                </div>
            )}

            {/* Stats Section */}
            <div className="bg-dark-card p-4 rounded-2xl border border-white/5">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm text-gray-400 font-bold uppercase">Volume Trend ({user.profile.weightUnit})</h3>
                    <BarChart3 className="w-4 h-4 text-glow-500" />
                </div>
                <div className="h-40 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={user.workoutHistory}>
                            <defs>
                                <linearGradient id="colorVol" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <Tooltip contentStyle={{ backgroundColor: '#18181b', border: 'none', borderRadius: '8px' }} />
                            <Area type="monotone" dataKey="volume" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorVol)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Routines List */}
            <div className="space-y-4">
                <h3 className="text-lg font-bold flex items-center gap-2">
                    <Flame className="w-5 h-5 text-orange-500" /> Routines
                </h3>
                {user.workoutPlans.map(plan => (
                    <div key={plan.id} className="group bg-dark-card rounded-2xl border border-white/5 hover:border-glow-500/50 transition-all overflow-hidden relative">
                        <div className="p-5 relative z-10">
                            <div className="flex justify-between items-start mb-3">
                                <h4 className="text-xl font-bold">{plan.name}</h4>
                                <button onClick={() => { setEditingPlanId(plan.id); setLocalPlan(JSON.parse(JSON.stringify(plan))); setViewMode('edit'); }} className="text-xs bg-white/10 px-2 py-1 rounded hover:bg-white/20">Edit</button>
                            </div>
                            <p className="text-sm text-gray-400 mb-4">{plan.exercises.length} Exercises • Est. 60m</p>
                            <button
                                onClick={() => startSession(plan.id)}
                                className="w-full bg-white text-black font-bold py-3 rounded-xl flex items-center justify-center gap-2 hover:scale-[1.02] transition-transform"
                            >
                                <Play className="w-4 h-4 fill-black" /> START SESSION
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const ClockIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-clock"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
)
