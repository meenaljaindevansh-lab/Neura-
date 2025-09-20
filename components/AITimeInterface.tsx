import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ChatMessage, Sender } from '../types';
// Fix: Use the correct exported function name from the geminiService module.
import { getAIResponseStream } from '../services/geminiService';
import { Message } from './Message';
import { SendIcon } from './icons/SendIcon';
import { RobotIcon } from './icons/RobotIcon';
import { CameraIcon } from './icons/CameraIcon';
import { CameraOffIcon } from './icons/CameraOffIcon';
import { MicrophoneIcon } from './icons/MicrophoneIcon';
import { MicrophoneOffIcon } from './icons/MicrophoneOffIcon';

// This is to inform TypeScript that SpeechRecognition can be on the window object
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

export const AITimeInterface: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [isCameraOn, setIsCameraOn] = useState(false);
  const [isMicOn, setIsMicOn] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  
  const recognitionRef = useRef<any>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
        textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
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
  }, []);

  useEffect(() => {
    return () => {
      cleanupCamera();
      if(recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [cleanupCamera]);

  const handleToggleCamera = async () => {
    if (isCameraOn) {
      cleanupCamera();
      setIsCameraOn(false);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        mediaStreamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setIsCameraOn(true);
      } catch (err) {
        console.error("Camera access denied:", err);
        setError("Camera access was denied. Please enable it in your browser settings.");
      }
    }
  };
  
  const handleToggleMic = () => {
     if (isMicOn) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsMicOn(false);
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError("Speech recognition is not supported in this browser.");
      return;
    }
    
    recognitionRef.current = new SpeechRecognition();
    recognitionRef.current.continuous = true;
    recognitionRef.current.interimResults = true;
    recognitionRef.current.lang = 'en-US';

    recognitionRef.current.onstart = () => setIsMicOn(true);
    recognitionRef.current.onend = () => setIsMicOn(false);
    recognitionRef.current.onerror = (event: any) => setError(`Speech recognition error: ${event.error}`);
    
    let finalTranscript = '';
    recognitionRef.current.onresult = (event: any) => {
      let interimTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }
      setInput(finalTranscript + interimTranscript);
    };
    
    recognitionRef.current.start();
  };

  const captureFrameAsBase64 = (): string | null => {
    if (!isCameraOn || !videoRef.current || videoRef.current.readyState < 2) return null;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.8).split(',')[1];
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsMicOn(false);
    }
    
    const imageBase64 = captureFrameAsBase64();
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      sender: Sender.User,
      text: input,
      timestamp: new Date().toISOString(),
    };
    const updatedMessagesAfterUser = [...messages, userMessage];
    setMessages(updatedMessagesAfterUser);
    setInput('');
    setIsLoading(true);
    setError(null);

    const aiMessageId = (Date.now() + 1).toString();
    const initialAiMessage: ChatMessage = {
      id: aiMessageId,
      sender: Sender.AI,
      text: '...',
      timestamp: new Date().toISOString(),
    };
    setMessages(prev => [...prev, initialAiMessage]);

    try {
      // Fix: Pass the missing responseStyle argument to the getAIResponseStream function.
      const stream = await getAIResponseStream(input, imageBase64, 'gemini-2.5-flash', 'Balanced');
      let fullText = '';
      for await (const chunk of stream) {
        fullText += chunk.text;
        setMessages([...updatedMessagesAfterUser, { ...initialAiMessage, text: fullText }]);
      }
    } catch (err) {
      const errorMessage = 'Sorry, something went wrong. Please try again.';
      setError(errorMessage);
      setMessages([...updatedMessagesAfterUser, { ...initialAiMessage, text: errorMessage }]);
    } finally {
      setIsLoading(false);
    }
  };

  const MessageWithTimestamp: React.FC<{ message: ChatMessage }> = ({ message }) => (
    <div>
        <Message message={message} />
        {message.timestamp && (
            <div className={`text-xs text-gray-500 mt-1.5 px-4 ${message.sender === Sender.User ? 'text-right' : 'text-left ml-12'}`}>
                {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
        )}
    </div>
  );

  return (
    <div className="flex-1 flex flex-col overflow-hidden relative">
      {isCameraOn && (
        <div className="absolute top-4 right-4 z-20">
            <video ref={videoRef} autoPlay playsInline muted className="w-48 h-36 rounded-lg shadow-2xl border-2 border-indigo-500/50 object-cover transform-gpu"></video>
        </div>
      )}

      <main className="flex-1 overflow-y-auto p-4 md:p-6">
         {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center text-gray-400">
             <div className="mb-4 p-4 bg-gray-800/50 rounded-full border-2 border-indigo-500/30">
                <RobotIcon />
             </div>
            <h2 className="mt-2 text-2xl font-bold text-white">AI Time</h2>
            <p className="mt-1 max-w-sm">Have a friendly chat with Neura. You can even use your camera and microphone!</p>
          </div>
        ) : (
          <div className="container mx-auto max-w-4xl space-y-2">
            {messages.map((msg) => (
              <MessageWithTimestamp key={msg.id} message={msg} />
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </main>

      <footer className="bg-gray-900/80 backdrop-blur-sm border-t border-gray-700 p-4 md:p-6 z-10">
        <div className="container mx-auto max-w-4xl">
          {error && <p className="text-red-400 text-center text-sm mb-2">{error}</p>}
          <form onSubmit={handleSubmit} className="flex items-end bg-gray-800 border border-gray-600 rounded-lg p-2">
            <button type="button" onClick={handleToggleCamera} className={`p-2 rounded-full transition-colors ${isCameraOn ? 'text-indigo-400 hover:bg-indigo-500/20' : 'text-gray-400 hover:bg-gray-700'}`} aria-label="Toggle camera">
              {isCameraOn ? <CameraIcon /> : <CameraOffIcon />}
            </button>
            <button type="button" onClick={handleToggleMic} className={`p-2 rounded-full transition-colors ${isMicOn ? 'text-red-400 hover:bg-red-500/20 animate-pulse' : 'text-gray-400 hover:bg-gray-700'}`} aria-label="Toggle microphone">
              {isMicOn ? <MicrophoneIcon /> : <MicrophoneOffIcon />}
            </button>
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {if (e.key === 'Enter' && !e.shiftKey) handleSubmit(e as any)}}
              placeholder="Type your message..."
              className="flex-1 bg-transparent text-gray-200 placeholder-gray-500 focus:outline-none resize-none max-h-48 mx-2"
              rows={1}
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="p-2 bg-indigo-600 rounded-full text-white hover:bg-indigo-500 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <SendIcon />
            </button>
          </form>
        </div>
      </footer>
    </div>
  );
};