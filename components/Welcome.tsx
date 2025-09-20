import React from 'react';
import { RobotIcon } from './icons/RobotIcon';

interface WelcomeProps {
    onLogin: () => void;
}

export const Welcome: React.FC<WelcomeProps> = ({ onLogin }) => {
    return (
        <div className="flex flex-col items-center justify-center h-screen bg-gray-900 text-gray-200 font-sans text-center p-4">
            <div className="mb-8 p-6 bg-gray-800/50 rounded-full border-2 border-indigo-500/50 shadow-2xl shadow-indigo-500/10">
                <RobotIcon />
            </div>
            <h1 className="text-5xl font-bold text-white mb-2">Welcome to Neura</h1>
            <p className="text-lg text-gray-400 mb-10 max-w-xl">
                Your personal AI coding assistant. Get help with suggestions, debugging, and explanations to supercharge your development workflow.
            </p>
            <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
                <button
                    onClick={onLogin}
                    className="px-8 py-3 font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-500 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-indigo-500"
                >
                    Log In
                </button>
                <button
                    onClick={onLogin}
                    className="px-8 py-3 font-semibold text-gray-200 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-gray-500"
                >
                    Sign Up
                </button>
            </div>
        </div>
    );
};