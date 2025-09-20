import React, { useState, useRef, useEffect, useCallback } from 'react';
import { SendIcon } from './icons/SendIcon';
import { PlusIcon } from './icons/PlusIcon';
import { CameraIcon } from './icons/CameraIcon';
import { MicrophoneIcon } from './icons/MicrophoneIcon';
import { ImageIcon } from './icons/ImageIcon';
import { CodeIcon } from './icons/CodeIcon';
import { ResponseStyle } from '../types';
import { SparkleIcon } from './icons/SparkleIcon';
import { ChevronDownIcon } from './icons/ChevronDownIcon';
import { CheckIcon } from './icons/CheckIcon';

// This is to inform TypeScript that SpeechRecognition can be on the window object
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

interface InputBarProps {
  onSendMessage: (input: string, imageBase64?: string | null) => void;
  isLoading: boolean;
  responseStyle: ResponseStyle;
  onResponseStyleChange: (style: ResponseStyle) => void;
}

export const InputBar: React.FC<InputBarProps> = ({ onSendMessage, isLoading, responseStyle, onResponseStyleChange }) => {
  const [input, setInput] = useState('');
  const [isMicOn, setIsMicOn] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [actionsOpen, setActionsOpen] = useState(false);
  const [isStyleMenuOpen, setIsStyleMenuOpen] = useState(false);
  const [permissionError, setPermissionError] = useState<string | null>(null);
  
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const recognitionRef = useRef<any>(null);
  const styleMenuRef = useRef<HTMLDivElement>(null);

  const showError = (message: string) => {
    setPermissionError(message);
    setTimeout(() => setPermissionError(null), 4000);
  };

  useEffect(() => {
    if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
        const scrollHeight = textareaRef.current.scrollHeight;
        textareaRef.current.style.height = `${Math.min(scrollHeight, 200)}px`;
    }
  }, [input]);
  
  const cleanupCamera = useCallback(() => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }
    if (videoRef.current) {
        videoRef.current.srcObject = null;
    }
    setShowCamera(false);
  }, []);

  useEffect(() => {
    return () => {
      cleanupCamera();
      if(recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [cleanupCamera]);
  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (styleMenuRef.current && !styleMenuRef.current.contains(event.target as Node)) {
        setIsStyleMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleToggleCamera = async () => {
    if (showCamera) {
      cleanupCamera();
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        mediaStreamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setShowCamera(true);
      } catch (err) {
        console.error("Camera access denied:", err);
        showError("Camera permission denied. Check browser settings.");
      }
    }
  };
  
  const handleToggleMic = () => {
     if (isMicOn) {
      recognitionRef.current?.stop();
      setIsMicOn(false);
      return;
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      showError("Speech recognition is not supported in this browser.");
      return;
    }
    
    recognitionRef.current = new SpeechRecognition();
    recognitionRef.current.continuous = true;
    recognitionRef.current.interimResults = true;
    recognitionRef.current.onstart = () => setIsMicOn(true);
    recognitionRef.current.onend = () => setIsMicOn(false);
    recognitionRef.current.onerror = (event: any) => {
        showError(`Mic error: ${event.error}`);
    };
    
    let finalTranscript = '';
    recognitionRef.current.onresult = (event: any) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) finalTranscript += event.results[i][0].transcript;
        else interim += event.results[i][0].transcript;
      }
      setInput(finalTranscript + interim);
    };
    recognitionRef.current.start();
  };

  const captureFrameAsBase64 = (): string | null => {
    if (!showCamera || !videoRef.current || videoRef.current.readyState < 2) return null;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    canvas.getContext('2d')?.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.8).split(',')[1];
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading || (!input.trim() && !showCamera)) return;
    
    recognitionRef.current?.stop();
    const imageBase64 = captureFrameAsBase64();
    onSendMessage(input, imageBase64);
    setInput('');
    cleanupCamera();
  };
  
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSubmit(e as unknown as React.FormEvent);
    }
  };

  const handleActionClick = (prefix: string) => {
    setInput(prev => `${prefix}${prev}`);
    textareaRef.current?.focus();
    setActionsOpen(false);
  }

  const handleStyleChange = (style: ResponseStyle) => {
    onResponseStyleChange(style);
    setIsStyleMenuOpen(false);
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-[#fcfcfc] via-[#fcfcfc] to-transparent z-20">
      <div className="container mx-auto max-w-3xl">
        {permissionError && (
            <div className="text-center text-xs text-red-600 mb-2 bg-red-50 py-1 px-2 rounded-md border border-red-200">
                {permissionError}
            </div>
        )}
        {showCamera && (
             <div className="mb-4 relative w-48 h-36 rounded-lg shadow-lg border border-zinc-200 overflow-hidden">
                <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover"></video>
                <button onClick={cleanupCamera} className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1 leading-none w-6 h-6 flex items-center justify-center">&times;</button>
             </div>
        )}
        <div className="rounded-2xl p-[2px] shadow-lg transition-all bg-zinc-200/80 focus-within:bg-gradient-to-r focus-within:from-[#fa5560] focus-within:via-[#b142af] focus-within:to-[#4970f4] focus-within:sparkle-border">
          <form onSubmit={handleSubmit} className="bg-white rounded-[14px] flex flex-col">
            <div className="flex items-end p-2">
                <textarea
                    ref={textareaRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask anything"
                    className="flex-1 bg-transparent text-zinc-800 placeholder-zinc-400 focus:outline-none resize-none mx-2 min-h-[24px]"
                    rows={1}
                    disabled={isLoading}
                />
                {(input.trim() || showCamera) && !isLoading && (
                    <button
                        type="submit"
                        className="ml-2 w-8 h-8 flex items-center justify-center bg-zinc-800 rounded-full text-white hover:bg-zinc-700 transition-colors flex-shrink-0"
                    >
                        <SendIcon />
                    </button>
                )}
            </div>

            <div className="flex items-center justify-between border-t border-zinc-100 px-3 py-1.5">
                <div className="relative" ref={styleMenuRef}>
                    <button
                        type="button"
                        onClick={() => setIsStyleMenuOpen(prev => !prev)}
                        className="flex items-center space-x-2 text-sm text-zinc-600 hover:text-zinc-900 transition-colors"
                    >
                        <SparkleIcon />
                        <span className="capitalize">{responseStyle} response</span>
                        <ChevronDownIcon />
                    </button>
                    {isStyleMenuOpen && (
                        <div className="absolute bottom-full left-0 mb-2 w-48 bg-white rounded-lg shadow-lg border border-zinc-200/80 py-1 z-10">
                            {(['Quick', 'Balanced', 'Detailed'] as ResponseStyle[]).map(style => (
                            <button
                                key={style}
                                onClick={() => handleStyleChange(style)}
                                className="w-full text-left px-3 py-1.5 text-sm text-zinc-700 hover:bg-zinc-100 flex items-center justify-between"
                            >
                                <span>{style}</span>
                                {responseStyle === style && <CheckIcon />}
                            </button>
                            ))}
                        </div>
                    )}
                </div>

                <div className="flex items-center space-x-1">
                    <div className="relative flex items-center">
                        <button type="button" onClick={() => setActionsOpen(prev => !prev)} className={`p-2 text-zinc-500 hover:text-zinc-800 transition-transform duration-300 ${actionsOpen ? 'rotate-45' : 'rotate-0'}`} aria-label="Toggle actions"><PlusIcon /></button>
                        <div className={`flex items-center absolute right-0 bottom-full mb-2 space-x-2 transition-all duration-300 ease-in-out ${actionsOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 pointer-events-none'}`}>
                            <button type="button" onClick={() => handleActionClick('Generate an image of ')} className="p-2 text-zinc-500 bg-white rounded-full shadow-md hover:text-blue-500 hover:bg-zinc-100 transition-all duration-150 ease-in-out active:scale-90" aria-label="Generate Image"><ImageIcon /></button>
                            <button type="button" onClick={() => handleActionClick('Write code for ')} className="p-2 text-zinc-500 bg-white rounded-full shadow-md hover:text-green-500 hover:bg-zinc-100 transition-all duration-150 ease-in-out active:scale-90" aria-label="Write Code"><CodeIcon /></button>
                        </div>
                    </div>
                    <button type="button" onClick={handleToggleCamera} className={`p-2 rounded-full transition-colors ${showCamera ? 'text-blue-500' : 'text-zinc-500 hover:text-zinc-800'}`}><CameraIcon /></button>
                    <button type="button" onClick={handleToggleMic} className={`p-2 rounded-full transition-colors ${isMicOn ? 'text-red-500 animate-pulse' : 'text-zinc-500 hover:text-zinc-800'}`}><MicrophoneIcon /></button>
                </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};