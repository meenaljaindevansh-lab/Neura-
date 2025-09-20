import React from 'react';

interface WelcomeScreenProps {
    onSuggestionClick: (suggestion: string) => void;
    showGreeting: boolean;
}

const suggestions = [
    'Write a first draft', 'Get advice', 'Learn something new',
    'Create an image', 'Make a plan', 'Brainstorm ideas',
    'Practice a language', 'Take a quiz'
];

const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onSuggestionClick, showGreeting }) => {
    return (
        <div className="flex flex-col items-center justify-center h-full bg-[#fcfcfc] text-zinc-800 p-4">
            <div className="text-center w-full max-w-4xl">
                {showGreeting && (
                    <h1 className="text-4xl md:text-5xl font-medium text-zinc-400 mb-2">
                        {getGreeting()}, Devansh
                    </h1>
                )}
                <h2 className="text-4xl md:text-5xl font-medium text-zinc-800 mb-12">
                    What can I help you with today?
                </h2>

                <div className="flex flex-wrap justify-center gap-3 max-w-2xl mx-auto">
                    {suggestions.map(text => (
                        <button
                            key={text}
                            onClick={() => onSuggestionClick(text)}
                            className="px-4 py-2 bg-white border border-zinc-200/80 rounded-lg text-zinc-700 text-sm hover:bg-zinc-100 transition-colors"
                        >
                            {text}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};