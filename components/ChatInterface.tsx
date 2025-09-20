import React, { useState, useRef, useEffect } from 'react';
import { AssistantMode, ChatMessage } from '../types';
import { ModeSelector } from './ModeSelector';
import { Message } from './Message';
import { SendIcon } from './icons/SendIcon';
import { RobotIcon } from './icons/RobotIcon';
import { MODES } from '../constants';

interface ChatInterfaceProps {
  messages: ChatMessage[];
  isLoading: boolean;
  error: string | null;
  onSendMessage: (input: string, mode: AssistantMode) => void;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ messages, isLoading, onSendMessage }) => {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<AssistantMode>(AssistantMode.Suggest);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);
  
  useEffect(() => {
    if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
        const scrollHeight = textareaRef.current.scrollHeight;
        textareaRef.current.style.height = `${scrollHeight}px`;
    }
  }, [input]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSendMessage(input, mode);
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSubmit(e as unknown as React.FormEvent);
    }
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <main className="flex-1 overflow-y-auto p-4 md:p-6">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center text-gray-400">
             <div className="mb-4 p-4 bg-gray-800/50 rounded-full border-2 border-indigo-500/30">
                <RobotIcon />
             </div>
            <h2 className="mt-2 text-2xl font-bold text-white">Hello! I'm Neura.</h2>
            <p className="mt-1 max-w-sm">Your AI Code Partner. Select a mode below and ask me anything about coding!</p>
          </div>
        ) : (
          <div className="container mx-auto max-w-4xl space-y-6">
            {messages.map((msg) => (
              <Message key={msg.id} message={msg} />
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </main>

      <footer className="bg-gray-900/80 backdrop-blur-sm border-t border-gray-700 p-4 md:p-6">
        <div className="container mx-auto max-w-4xl">
          <ModeSelector currentMode={mode} onModeChange={setMode} />
          <form onSubmit={handleSubmit} className="mt-4 flex items-end bg-gray-800 border border-gray-600 rounded-lg p-2">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={MODES[mode].placeholder}
              className="flex-1 bg-transparent text-gray-200 placeholder-gray-500 focus:outline-none resize-none max-h-48"
              rows={1}
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="ml-4 p-2 bg-indigo-600 rounded-full text-white hover:bg-indigo-500 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <SendIcon />
            </button>
          </form>
        </div>
      </footer>
    </div>
  );
};