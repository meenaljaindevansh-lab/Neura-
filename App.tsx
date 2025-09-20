import React, { useState, useEffect, useCallback } from 'react';
import { WelcomeScreen } from './components/WelcomeScreen';
import { Header } from './components/Header';
import { History } from './components/History';
import { SettingsModal } from './components/SettingsModal';
import { InputBar } from './components/InputBar';
import { Message } from './components/Message';
import { ChatMessage, Sender, Conversation, ResponseStyle } from './types';
import { getAIResponseStream, generateImageFromPrompt } from './services/geminiService';

export interface AppSettings {
  model: string;
  showGreeting: boolean;
  responseStyle: ResponseStyle;
}

const App: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const savedSettings = localStorage.getItem('neura-settings');
      return savedSettings ? JSON.parse(savedSettings) : { model: 'gemini-2.5-flash', showGreeting: true, responseStyle: 'Balanced' };
    } catch {
      return { model: 'gemini-2.5-flash', showGreeting: true, responseStyle: 'Balanced' };
    }
  });

  const [conversations, setConversations] = useState<Record<string, Conversation>>(() => {
    try {
      const saved = localStorage.getItem('neura-conversations');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [currentConversationId, setCurrentConversationId] = useState<string | null>(() => {
      return localStorage.getItem('neura-active-conversation-id') || null;
  });

  const activeConversation = currentConversationId ? conversations[currentConversationId] : null;
  const activeMessages = activeConversation?.messages || [];

  const sortedConversations = Object.values(conversations).sort((a, b) => b.lastUpdated - a.lastUpdated);

  useEffect(() => {
    localStorage.setItem('neura-settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('neura-conversations', JSON.stringify(conversations));
  }, [conversations]);

  useEffect(() => {
    if (currentConversationId) {
        localStorage.setItem('neura-active-conversation-id', currentConversationId);
    } else {
        localStorage.removeItem('neura-active-conversation-id');
    }
  }, [currentConversationId]);
  
  const createNewConversation = useCallback(() => {
    const newId = Date.now().toString();
    const newConversation: Conversation = {
      id: newId,
      title: "New Chat",
      messages: [],
      lastUpdated: Date.now(),
    };
    setConversations(prev => ({ ...prev, [newId]: newConversation }));
    setCurrentConversationId(newId);
    return newId;
  }, []);

  const handleSendMessage = async (input: string, imageBase64?: string | null) => {
    if (!input.trim() && !imageBase64) return;
    
    let conversationId = currentConversationId;
    let isNewChat = !conversationId;

    if (!conversationId) {
      conversationId = createNewConversation();
    }

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      sender: Sender.User,
      text: input,
    };
    
    setIsLoading(true);
    setError(null);
    
    // Add user message to state
    setConversations(prev => {
        const convo = prev[conversationId!];
        const newTitle = isNewChat && input.trim() ? input.substring(0, 40) : convo.title;
        return {
            ...prev,
            [conversationId!]: {
                ...convo,
                title: newTitle,
                messages: [...convo.messages, userMessage],
                lastUpdated: Date.now(),
            }
        };
    });

    // Handle Image Generation
    const imagePromptPrefix = 'Generate an image of ';
    if (input.toLowerCase().startsWith(imagePromptPrefix.toLowerCase())) {
        const prompt = input.substring(imagePromptPrefix.length);
        const aiMessageId = (Date.now() + 1).toString();
        
        // Add loading message
        setConversations(prev => {
            const convo = prev[conversationId!];
            return { ...prev, [conversationId!]: { ...convo, messages: [...convo.messages, { id: aiMessageId, sender: Sender.AI, text: 'Generating image...' }]}};
        });

        try {
            const imageUrl = await generateImageFromPrompt(prompt);
             setConversations(prev => {
                const convo = prev[conversationId!];
                return { ...prev, [conversationId!]: { ...convo, messages: convo.messages.map(m => m.id === aiMessageId ? { ...m, text: `Generated image: ${prompt}`, imageUrl } : m)}};
            });
        } catch(err) {
            const errorMessage = "Sorry, I couldn't generate that image.";
            setConversations(prev => {
                const convo = prev[conversationId!];
                return { ...prev, [conversationId!]: { ...convo, messages: convo.messages.map(m => m.id === aiMessageId ? { ...m, text: errorMessage, isError: true } : m)}};
            });
        } finally {
            setIsLoading(false);
        }
        return;
    }

    // Handle Text Generation
    const aiMessageId = (Date.now() + 1).toString();
    setConversations(prev => {
        const convo = prev[conversationId!];
        return { ...prev, [conversationId!]: { ...convo, messages: [...convo.messages, { id: aiMessageId, sender: Sender.AI, text: '...' }]}};
    });

    try {
      const stream = await getAIResponseStream(input, imageBase64, settings.model, settings.responseStyle);
      let fullText = '';
      for await (const chunk of stream) {
        fullText += chunk.text;
        setConversations(prev => {
            const convo = prev[conversationId!];
            // Need to check if convo exists in case user deletes it mid-stream
            if (!convo) return prev;
            return { ...prev, [conversationId!]: { ...convo, messages: convo.messages.map(m => m.id === aiMessageId ? { ...m, text: fullText } : m)}};
        });
      }
    } catch (err) {
      const errorMessage = 'Sorry, something went wrong. Please try again.';
      setError(errorMessage);
       setConversations(prev => {
            const convo = prev[conversationId!];
            if (!convo) return prev;
            return { ...prev, [conversationId!]: { ...convo, messages: convo.messages.map(m => m.id === aiMessageId ? { ...m, text: errorMessage, isError: true } : m)}};
        });
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewChat = () => {
    setCurrentConversationId(null);
  };
  
  const handleDeleteChat = (chatId: string) => {
    const newConversations = { ...conversations };
    delete newConversations[chatId];
    setConversations(newConversations);
    
    if (currentConversationId === chatId) {
        const remainingChats = Object.values(newConversations).sort((a, b) => b.lastUpdated - a.lastUpdated);
        setCurrentConversationId(remainingChats.length > 0 ? remainingChats[0].id : null);
    }
  };

  const handleClearHistory = () => {
    setConversations({});
    setCurrentConversationId(null);
  };

  return (
    <div className="h-screen w-screen flex flex-col font-sans antialiased bg-[#fcfcfc]">
        <History 
            conversations={sortedConversations}
            activeConversationId={currentConversationId}
            isOpen={isHistoryOpen}
            onClose={() => setIsHistoryOpen(false)}
            onSelectChat={(id) => {
                setCurrentConversationId(id);
                setIsHistoryOpen(false);
            }}
            onNewChat={() => {
                handleNewChat();
                setIsHistoryOpen(false);
            }}
            onDeleteChat={handleDeleteChat}
        />
        
        <Header 
            onToggleHistory={() => setIsHistoryOpen(prev => !prev)}
            onOpenSettings={() => setIsSettingsOpen(true)}
            onNewChat={handleNewChat}
        />
      
        <main className="flex-1 overflow-y-auto pb-40 pt-20">
           {activeMessages.length === 0 ? (
                <WelcomeScreen 
                    onSuggestionClick={(suggestion) => handleSendMessage(suggestion)}
                    showGreeting={settings.showGreeting}
                />
           ) : (
             <div className="container mx-auto max-w-3xl space-y-8 p-4 md:p-6">
                {activeMessages.map((msg) => (
                    <Message key={msg.id} message={msg} />
                ))}
             </div>
           )}
        </main>
      
        <InputBar 
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
            responseStyle={settings.responseStyle}
            onResponseStyleChange={(style) => setSettings(s => ({...s, responseStyle: style}))}
        />

        <SettingsModal 
            isOpen={isSettingsOpen}
            onClose={() => setIsSettingsOpen(false)}
            settings={settings}
            onUpdateSettings={setSettings}
            onClearHistory={handleClearHistory}
        />
    </div>
  );
};

export default App;