import React, { useState, useEffect, useRef } from 'react';
import { CodeBlock } from './CodeBlock';
import { Message } from './Message';
import { MODES } from '../constants';
import { AssistantMode, Sender } from '../types';

// This is to inform TypeScript that Prism can be on the window object
declare global {
  interface Window {
    Prism: any;
  }
}

interface CanvasInterfaceProps {
    onRefineCode: (code: string) => Promise<string>;
}

export const CanvasInterface: React.FC<CanvasInterfaceProps> = ({ onRefineCode }) => {
    const [inputCode, setInputCode] = useState('');
    const [output, setOutput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const preRef = useRef<HTMLPreElement>(null);

    useEffect(() => {
        if (window.Prism) {
            window.Prism.highlightAll();
        }
    }, [inputCode]);

    const handleScroll = (e: React.UIEvent<HTMLTextAreaElement>) => {
        if (preRef.current) {
            preRef.current.scrollTop = e.currentTarget.scrollTop;
            preRef.current.scrollLeft = e.currentTarget.scrollLeft;
        }
    };

    const handleRefine = async () => {
        if (!inputCode.trim()) return;
        setIsLoading(true);
        setError(null);
        setOutput('');
        try {
            const result = await onRefineCode(inputCode);
            setOutput(result);
        } catch (err) {
            setError('Sorry, something went wrong while refining the code.');
        } finally {
            setIsLoading(false);
        }
    };
    
    const parseOutput = (text: string) => {
        if (!text) return [];
        const parts = text.split(/(```[\s\S]*?```)/g);
        return parts.map((part, index) => {
            const codeBlockMatch = part.match(/```(\w*)\n([\s\S]*?)```/);
            if (codeBlockMatch) {
                return { type: 'code', language: codeBlockMatch[1] || 'plaintext', content: codeBlockMatch[2] };
            }
            return { type: 'text', content: part };
        }).filter(p => p.content.trim() !== '');
    };

    const parsedOutput = parseOutput(output);

    return (
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden p-4 md:p-6 gap-4 md:gap-6">
            {/* Input Panel */}
            <div className="flex-1 flex flex-col bg-gray-800/50 rounded-lg border border-gray-700">
                <div className="p-4 border-b border-gray-700">
                    <h2 className="font-semibold text-white">Your Code</h2>
                    <p className="text-sm text-gray-400">Enter the code you want to refine below.</p>
                </div>
                
                <div className="relative flex-1 bg-gray-900/70 font-mono text-sm">
                     <textarea
                        value={inputCode}
                        onChange={(e) => setInputCode(e.target.value)}
                        onScroll={handleScroll}
                        placeholder={MODES[AssistantMode.Refine].placeholder}
                        className="absolute inset-0 w-full h-full bg-transparent text-transparent caret-white placeholder-gray-500 focus:outline-none resize-none p-4 font-mono text-sm leading-relaxed"
                        disabled={isLoading}
                        spellCheck="false"
                        autoCapitalize="off"
                        autoCorrect="off"
                    />
                    <pre
                        ref={preRef}
                        className="absolute inset-0 w-full h-full !m-0 !p-4 overflow-auto pointer-events-none"
                        aria-hidden="true"
                    >
                        <code className="language-js">{`${inputCode}\n`}</code>
                    </pre>
                </div>

                <div className="p-4 border-t border-gray-700">
                    <button
                        onClick={handleRefine}
                        disabled={isLoading || !inputCode.trim()}
                        className="w-full px-4 py-2 font-semibold bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                        {isLoading ? 'Refining...' : 'Refine Code'}
                    </button>
                </div>
            </div>

            {/* Output Panel */}
            <div className="flex-1 flex flex-col bg-gray-800/50 rounded-lg border border-gray-700">
                <div className="p-4 border-b border-gray-700">
                    <h2 className="font-semibold text-white">AI Feedback</h2>
                     <p className="text-sm text-gray-400">The refined code and explanation will appear here.</p>
                </div>
                <div className="flex-1 p-4 overflow-y-auto">
                    {isLoading && <Message key="loading" message={{id: 'loading', sender: Sender.AI, text: '...'}} />}
                    {error && <p className="text-red-400">{error}</p>}
                    {!isLoading && !error && !output && <p className="text-gray-500">Output will be displayed here.</p>}
                    {output && (
                        <div className="prose prose-invert prose-sm max-w-none">
                        {parsedOutput.map((part, index) =>
                            part.type === 'code' ? (
                            <CodeBlock key={index} language={part.language} code={part.content} />
                            ) : (
                            <p key={index} className="whitespace-pre-wrap">{part.content}</p>
                            )
                        )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};