import React, { ReactNode } from 'react';
import { Dumbbell, Utensils, Droplets, MessageSquareQuote, LayoutDashboard, Settings } from 'lucide-react';

interface LayoutProps {
    children: ReactNode;
    activeTab: string;
    onTabChange: (tab: string) => void;
}

export default function Layout({ children, activeTab, onTabChange }: LayoutProps) {
    // Hide navigation on chat view to give it full screen focus or handle it differently if needed
    // But based on original design, chat was a modal overlay. 
    // If we treat Chat as a tab, we show nav. If it's an overlay, we might handle it differently.
    // The original App.tsx had chat as an overlay or a tab. The nav bar had a big center button for it.

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#0a0a0f] to-[#0d0d12] text-white font-sans selection:bg-glow-500 selection:text-white pb-24">
            {/* Header with Profile Button */}
            {activeTab !== 'chat' && (
                <header className="sticky top-0 z-20 bg-[#0d0d12]/95 backdrop-blur-xl border-b border-white/10">
                    <div className="max-w-lg mx-auto flex items-center justify-end p-4">
                        <button
                            onClick={() => onTabChange('profile')}
                            className="p-2 bg-white/5 hover:bg-white/10 rounded-full transition-colors"
                        >
                            <Settings className="w-6 h-6 text-purple-400" />
                        </button>
                    </div>
                </header>
            )}

            <main className="max-w-lg mx-auto min-h-screen pb-safe">
                {children}
            </main>

            {/* Navigation */}
            {activeTab !== 'chat' && (
                <div className="fixed bottom-0 left-0 right-0 bg-[#0a0a0f]/95 backdrop-blur-xl border-t border-white/10 z-30 pb-safe">
                    <div className="max-w-lg mx-auto flex justify-between items-center px-6 py-4">
                        <button
                            onClick={() => onTabChange('home')}
                            className={`flex flex-col items-center gap-1 ${activeTab === 'home' ? 'text-glow-400' : 'text-gray-500'}`}
                        >
                            <LayoutDashboard className="w-6 h-6" /> <span className="text-[10px] font-bold">HOME</span>
                        </button>
                        <button
                            onClick={() => onTabChange('gym')}
                            className={`flex flex-col items-center gap-1 ${activeTab === 'gym' ? 'text-glow-400' : 'text-gray-500'}`}
                        >
                            <Dumbbell className="w-6 h-6" /> <span className="text-[10px] font-bold">GYM</span>
                        </button>

                        {/* Center Chat Button */}
                        <div className="-mt-8">
                            <button
                                onClick={() => onTabChange('chat')}
                                className="h-16 w-16 rounded-full bg-gradient-to-tr from-glow-600 to-indigo-600 shadow-[0_0_25px_rgba(124,58,237,0.5)] flex items-center justify-center text-white hover:scale-110 transition-transform border-4 border-[#0a0a0f]"
                            >
                                <MessageSquareQuote className="w-7 h-7" />
                            </button>
                        </div>

                        <button
                            onClick={() => onTabChange('food')}
                            className={`flex flex-col items-center gap-1 ${activeTab === 'food' ? 'text-glow-400' : 'text-gray-500'}`}
                        >
                            <Utensils className="w-6 h-6" /> <span className="text-[10px] font-bold">FOOD</span>
                        </button>
                        <button
                            onClick={() => onTabChange('skin')}
                            className={`flex flex-col items-center gap-1 ${activeTab === 'skin' ? 'text-glow-400' : 'text-gray-500'}`}
                        >
                            <Droplets className="w-6 h-6" /> <span className="text-[10px] font-bold">SKIN</span>
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
