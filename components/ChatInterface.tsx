import React, { useState, useRef, useEffect } from 'react';
import type { ChatMessage } from '../types';
import ReactMarkdown from 'react-markdown';

interface ChatInterfaceProps {
  history: ChatMessage[];
  onSendMessage: (message: string) => void;
  isLoading: boolean;
}

const SendIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
        <path d="M3.478 2.404a.75.75 0 0 0-.926.941l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.519 60.519 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.517 60.517 0 0 0 3.478 2.404Z" />
    </svg>
);


export const ChatInterface: React.FC<ChatInterfaceProps> = ({ history, onSendMessage, isLoading }) => {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [history]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input.trim());
      setInput('');
    }
  };
  
  const ChatBubble: React.FC<{ message: ChatMessage }> = ({ message }) => {
    const isUser = message.role === 'user';
    return (
        <div className={`flex items-start gap-3 ${isUser ? 'justify-end' : ''} animate-fade-in-up`}>
            {!isUser && (
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-sky-500 to-emerald-400 flex-shrink-0"></div>
            )}
            <div className={`px-4 py-3 rounded-xl max-w-md md:max-w-lg prose prose-invert prose-sm ${isUser ? 'bg-sky-600 text-white' : 'bg-slate-700/80 text-slate-200'}`}>
                <ReactMarkdown
                    components={{
                      p: ({node, ...props}) => <p className="my-1" {...props} />,
                      ul: ({node, ...props}) => <ul className="my-2" {...props} />,
                      li: ({node, ...props}) => <li className="my-1" {...props} />,
                    }}
                >
                    {message.text}
                </ReactMarkdown>
            </div>
        </div>
    );
  };

  return (
    <div className="bg-slate-800/40 border border-slate-700 rounded-xl flex flex-col h-full max-h-[90vh] backdrop-blur-lg">
      <div className="p-4 border-b border-slate-700">
        <h2 className="text-xl font-bold text-white">Conversational Analysis</h2>
        <p className="text-sm text-slate-400">Ask follow-up questions about the report.</p>
      </div>

      <div className="flex-1 p-6 space-y-6 overflow-y-auto custom-scrollbar">
        {history.map((msg, index) => (
          <ChatBubble key={index} message={msg} />
        ))}
        {isLoading && (
            <div className="flex items-start gap-3 animate-fade-in-up">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-sky-500 to-emerald-400 flex-shrink-0"></div>
                <div className="px-4 py-3 rounded-xl bg-slate-700/80 text-slate-200">
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                        <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                        <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
                    </div>
                </div>
            </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-slate-700">
        <form onSubmit={handleSubmit} className="flex items-center gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g., 'What was the net profit margin?'"
            className="flex-1 w-full bg-slate-800 border border-slate-600 rounded-lg py-2 px-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 transition-shadow"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="bg-sky-600 text-white rounded-lg p-2.5 transition-colors duration-200 hover:bg-sky-700 disabled:bg-slate-600 disabled:cursor-not-allowed"
          >
            <SendIcon />
          </button>
        </form>
      </div>
    </div>
  );
};