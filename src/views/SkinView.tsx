import React from 'react';
import { Pill, CheckCircle2 } from 'lucide-react';
import { UserState } from '../types';

interface SkinViewProps {
    user: UserState;
    updateUser: (fn: (prev: UserState) => UserState) => void;
}

export default function SkinView({ user, updateUser }: SkinViewProps) {
    const toggleMedication = (id: string) => {
        updateUser(prev => ({
            ...prev,
            medications: prev.medications.map(m => m.id === id ? { ...m, taken: !m.taken } : m)
        }));
    };

    const toggleSkinStep = (id: string) => {
        updateUser(prev => ({
            ...prev,
            skincare: prev.skincare.map(s => s.id === id ? { ...s, completed: !s.completed } : s)
        }));
    };

    return (
        <div className="pb-24 space-y-8 animate-fade-in">
            <h1 className="text-3xl font-bold">Skin & Supplements</h1>

            {/* Medications */}
            <div className="bg-dark-card rounded-2xl border border-white/5 overflow-hidden">
                <div className="p-4 bg-white/5 border-b border-white/5 flex items-center gap-2">
                    <Pill className="w-5 h-5 text-blue-400" />
                    <h3 className="font-bold">Supplements & Meds</h3>
                </div>
                <div className="p-4 space-y-3">
                    {user.medications.map(med => (
                        <div key={med.id} className="flex justify-between items-center">
                            <div>
                                <div className="font-medium">{med.name}</div>
                                <div className="text-xs text-gray-500">{med.dosage}</div>
                            </div>
                            <button
                                onClick={() => toggleMedication(med.id)}
                                className={`w-12 h-6 rounded-full relative transition-colors ${med.taken ? 'bg-blue-500' : 'bg-gray-700'}`}
                            >
                                <div className={`absolute top-1 bottom-1 w-4 bg-white rounded-full transition-all ${med.taken ? 'left-7' : 'left-1'}`} />
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            {/* Routines */}
            <div className="space-y-6">
                {['am', 'pm'].map(cat => (
                    <div key={cat} className="space-y-3">
                        <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider pl-2">{cat} Routine</h3>
                        {user.skincare.filter(s => s.category === cat).map(step => (
                            <div
                                key={step.id}
                                onClick={() => toggleSkinStep(step.id)}
                                className={`flex items-center gap-4 p-4 rounded-xl border cursor-pointer transition-all ${step.completed ? 'bg-glow-900/10 border-glow-500/50' : 'bg-dark-card border-white/5'}`}
                            >
                                <div className={`h-6 w-6 rounded-full border-2 flex items-center justify-center ${step.completed ? 'bg-glow-500 border-glow-500' : 'border-gray-600'}`}>
                                    {step.completed && <CheckCircle2 className="w-4 h-4 text-white" />}
                                </div>
                                <div>
                                    <div className={`font-medium ${step.completed ? 'text-glow-200' : 'text-white'}`}>{step.step}</div>
                                    <div className="text-xs text-gray-500">{step.product}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
}
