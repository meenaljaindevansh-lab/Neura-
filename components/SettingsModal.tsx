import React from 'react';
import { CloseIcon } from './icons/CloseIcon';
import type { AppSettings } from '../App';

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
    settings: AppSettings;
    onUpdateSettings: (newSettings: AppSettings) => void;
    onClearHistory: () => void;
}

const Toggle: React.FC<{ enabled: boolean; onChange: (enabled: boolean) => void; }> = ({ enabled, onChange }) => (
    <button
        onClick={() => onChange(!enabled)}
        className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors ${enabled ? 'bg-zinc-800' : 'bg-zinc-200'}`}
    >
        <span className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ${enabled ? 'translate-x-6' : 'translate-x-1'}`} />
    </button>
);

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, settings, onUpdateSettings, onClearHistory }) => {
    if (!isOpen) return null;
    
    const handleUpdate = (key: keyof AppSettings, value: any) => {
        onUpdateSettings({ ...settings, [key]: value });
    };

    const handleClear = () => {
        onClearHistory();
        onClose();
    };

    return (
        <div 
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 transition-opacity"
            onClick={onClose}
            aria-modal="true"
            role="dialog"
        >
            <div
                className="bg-white rounded-2xl shadow-xl w-full max-w-md m-4 border border-zinc-200/80 text-zinc-800"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex justify-between items-center p-4 border-b border-zinc-200">
                    <h2 className="text-lg font-semibold">Settings</h2>
                    <button 
                        onClick={onClose} 
                        className="p-1 text-zinc-500 hover:text-zinc-800 rounded-full hover:bg-zinc-100"
                        aria-label="Close settings"
                    >
                        <CloseIcon />
                    </button>
                </div>
                <div className="p-6 space-y-6">
                    {/* Model Selection */}
                    <div>
                        <h3 className="text-sm font-medium text-zinc-500 mb-2">Model Selection</h3>
                        <div className="grid grid-cols-2 gap-2">
                           <button 
                                onClick={() => handleUpdate('model', 'gemini-2.5-flash')}
                                className={`px-4 py-2 text-sm font-semibold rounded-lg border transition-colors ${settings.model === 'gemini-2.5-flash' ? 'bg-zinc-800 text-white border-zinc-800' : 'bg-white hover:bg-zinc-100 border-zinc-300'}`}
                            >
                                Neura 1.5
                            </button>
                            <div className="relative">
                                <button 
                                    disabled
                                    className="w-full px-4 py-2 text-sm font-semibold rounded-lg border bg-zinc-100 text-zinc-400 border-zinc-200 cursor-not-allowed"
                                >
                                    Neura 2.0
                                </button>
                                <span className="absolute -bottom-4 left-1/2 -translate-x-1/2 text-xs text-zinc-400">Coming soon</span>
                            </div>
                        </div>
                    </div>
                    
                     {/* General Settings */}
                    <div>
                        <h3 className="text-sm font-medium text-zinc-500 mb-3">General</h3>
                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <label htmlFor="show-greeting" className="text-sm">Show dynamic greeting</label>
                                <Toggle enabled={settings.showGreeting} onChange={(val) => handleUpdate('showGreeting', val)} />
                            </div>
                        </div>
                    </div>

                    {/* Data Management */}
                    <div>
                         <h3 className="text-sm font-medium text-zinc-500 mb-3">Data</h3>
                         <button
                            onClick={handleClear}
                            className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-md transition-colors"
                         >
                            Clear Chat History
                         </button>
                    </div>
                </div>
            </div>
        </div>
    );
};