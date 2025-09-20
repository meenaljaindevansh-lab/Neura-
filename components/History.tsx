import React from 'react';
import { NewChatIcon } from './icons/NewChatIcon';
import { TrashIcon } from './icons/TrashIcon';
import { Logo } from './icons/Logo';
import { Conversation } from '../types';
import { CloseIcon } from './icons/CloseIcon';

interface HistoryProps {
  conversations: Conversation[];
  activeConversationId: string | null;
  isOpen: boolean;
  onClose: () => void;
  onSelectChat: (chatId: string) => void;
  onNewChat: () => void;
  onDeleteChat: (chatId: string) => void;
}

export const History: React.FC<HistoryProps> = ({
  conversations,
  activeConversationId,
  isOpen,
  onClose,
  onSelectChat,
  onNewChat,
  onDeleteChat,
}) => {
  return (
    <>
      <div 
        className={`fixed inset-0 bg-black/40 z-30 transition-opacity ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />
      <aside className={`fixed top-0 left-0 bottom-0 w-72 bg-white border-r border-zinc-200 p-4 flex flex-col flex-shrink-0 z-40 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between mb-4">
            <div className="w-24">
                <Logo />
            </div>
            <button onClick={onClose} className="p-1 text-zinc-500 hover:text-zinc-800 rounded-full hover:bg-zinc-100">
                <CloseIcon />
            </button>
        </div>
        <button
          onClick={onNewChat}
          className="w-full flex items-center justify-center space-x-2 px-4 py-2 mb-4 font-semibold bg-zinc-800 text-white rounded-lg hover:bg-zinc-700 transition-colors focus:outline-none focus:ring-2 ring-offset-2 ring-zinc-800"
        >
          <NewChatIcon />
          <span>New Chat</span>
        </button>
        <div className="flex-1 overflow-y-auto -mr-2 pr-2">
          <h2 className="text-sm font-semibold text-zinc-500 mb-2 px-2">History</h2>
          <ul className="space-y-1">
            {conversations.map((chat) => (
              <li key={chat.id}>
                <button
                  onClick={() => onSelectChat(chat.id)}
                  className={`w-full text-left text-sm px-3 py-2 rounded-md transition-colors flex justify-between items-center group ${
                    activeConversationId === chat.id
                      ? 'bg-zinc-100 text-zinc-800'
                      : 'text-zinc-600 hover:bg-zinc-100'
                  }`}
                >
                  <span className="truncate flex-1 pr-2">{chat.title}</span>
                  <span 
                    onClick={(e) => { e.stopPropagation(); onDeleteChat(chat.id); }}
                    className="text-zinc-400 group-hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                    aria-label="Delete chat"
                  >
                      <TrashIcon />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </>
  );
};