import React from 'react';
import { SettingsIcon } from './icons/SettingsIcon';
import { HistoryIcon } from './icons/HistoryIcon';
import { Logo } from './icons/Logo';
import { NewChatIcon } from './icons/NewChatIcon';

interface HeaderProps {
    onToggleHistory: () => void;
    onOpenSettings: () => void;
    onNewChat: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onToggleHistory, onOpenSettings, onNewChat }) => {
    return (
        <header className="fixed top-0 left-0 right-0 z-10 p-4">
           <div className="container mx-auto max-w-3xl flex items-center justify-between">
                <div className="w-24">
                    <Logo />
                </div>
                <div className="flex items-center space-x-1 bg-white/70 backdrop-blur-md p-1 border border-zinc-200/80 rounded-lg shadow-sm">
                    <button onClick={onNewChat} className="p-2 rounded-md text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800 transition-colors" aria-label="New Chat">
                        <NewChatIcon />
                    </button>
                    <button onClick={onToggleHistory} className="p-2 rounded-md text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800 transition-colors" aria-label="Toggle history">
                        <HistoryIcon />
                    </button>
                    <button onClick={onOpenSettings} className="p-2 rounded-md text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800 transition-colors" aria-label="Settings">
                        <SettingsIcon />
                    </button>
                </div>
           </div>
        </header>
    );
};