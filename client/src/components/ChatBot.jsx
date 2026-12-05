// client/src/components/ChatBot.jsx

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaComments, FaTimes, FaRobot, FaUser } from 'react-icons/fa';
import axios from 'axios';
import { classifyIntent } from '../lib/aiModels';
import { useAuth } from '../context/AuthContext';
import {
  TRANSIT_GUIDES,
  HISTORY_GUIDES,
  ADVISORY_GUIDES,
  MAINLAND_SHIPS,
  FALLBACK_HOTELS,
} from './chatbot/chatKnowledgeBase';
import {
  isSecurityExploitQuery,
  isOffensiveContent,
  extractDistinctiveTokens,
  matchSpecificHotel,
  routeQueryToResponse,
} from './chatbot/chatEngine';
import FormattedBotMessage, { parseMessageTokens } from './chatbot/FormattedBotMessage';

const SendIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
    <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
  </svg>
);

const ModelLoadingIcon = () => (
  <svg className="w-3.5 h-3.5 animate-spin" viewBox="0 0 24 24" fill="none">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
  </svg>
);

const QUICK_REPLIES = [
  'How to reach Baratang?',
  'Ship from Chennai',
  'Budgeted hotel list',
  'History of Cellular Jail',
];

const ChatBot = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      text: "👋 Welcome to Nicoman Tourism Assistant! I can help you with live hotel pricing, ship & ferry schedules, step-by-step directions (like Baratang or Havelock), and island history. What would you like to explore?",
      isBot: true,
    },
  ]);
  const [chatContext, setChatContext] = useState({
    lastIsland: null,
    lastHotel: null,
    lastPlace: null,
    lastRoute: null,
    lastTopic: null,
  });
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [modelReady] = useState(true);
  const [modelLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const isHiddenPage = ['/profile', '/admin', '/auth', '/reset-password'].some((path) =>
    location.pathname.startsWith(path)
  );

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    const handleOpenChat = () => setIsOpen(true);
    window.addEventListener('open-chatbot', handleOpenChat);
    return () => window.removeEventListener('open-chatbot', handleOpenChat);
  }, []);

  const handleNavigate = useCallback(
    (url) => {
      if (!url) return;
      if (url.startsWith('/')) {
        navigate(url);
      } else {
        window.open(url, '_blank', 'noopener,noreferrer');
      }
    },
    [navigate]
  );

  const appendBot = useCallback((text) => {
    setMessages((prev) => [...prev, { text, isBot: true }]);
    setIsTyping(false);
  }, []);

  const handleSend = useCallback(
    async (messageText = input) => {
      const trimmed = messageText.trim();
      if (!trimmed) return;

      setMessages((prev) => [...prev, { text: trimmed, isBot: false }]);
      setInput('');
      setIsTyping(true);

      try {
        const res = await axios.post(
          '/api/chatbot',
          {
            message: trimmed,
            history: messages.slice(-6),
          },
          { timeout: 12000 }
        );

        const botReply = res.data?.reply || res.data?.response;
        if (botReply) {
          appendBot(botReply);
          return;
        }
        throw new Error('Empty gateway reply');
      } catch (err) {
        console.warn('[ChatBot] Gateway unavailable, using offline fallback:', err?.message || err);
        try {
          let intent = null;
          if (modelReady) {
            intent = await classifyIntent(trimmed);
          }
          const { replyText, updatedContext } = await routeQueryToResponse(trimmed, intent, chatContext);
          if (updatedContext) {
            setChatContext(updatedContext);
          }
          appendBot(replyText);
        } catch {
          appendBot("Hello! I'm Nico, your Nicoman Tourism guide 🌴 How can I help you plan your island trip today?");
        }
      }
    },
    [input, messages, modelReady, appendBot, chatContext]
  );

  if (!user || isHiddenPage) return null;

  return createPortal(
    <div className="chatbot-portal-root">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`chatbot-fab w-14 h-14 sm:w-16 sm:h-16 rounded-full shadow-2xl flex items-center justify-center transition-all duration-200 active:scale-95 touch-manipulation cursor-pointer border-2 border-white/40 ${
          isOpen
            ? 'bg-red-500 hover:bg-red-600'
            : 'bg-gradient-to-r from-teal-500 to-cyan-500 hover:shadow-teal-500/50 pulse-glow ring-4 ring-teal-400/25'
        }`}
        aria-label={isOpen ? 'Close chat' : 'Open chat assistant'}
      >
        {isOpen ? <FaTimes className="text-white text-xl sm:text-2xl" /> : <FaComments className="text-white text-xl sm:text-2xl" />}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 350, damping: 28 }}
            className="chatbot-window w-[calc(100vw-1.5rem)] sm:w-[380px] max-w-[400px]"
          >
            <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-700 flex flex-col max-h-[min(560px,calc(100dvh-6.5rem))]">
              <div className="bg-gradient-to-r from-teal-500 to-cyan-500 p-4 sm:p-5 flex-shrink-0">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white/20 rounded-full flex items-center justify-center">
                        <FaRobot className="text-xl sm:text-2xl text-white" />
                      </div>
                      <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 rounded-full border-2 border-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-white text-base sm:text-lg leading-none">Nicoman Assistant</h3>
                      {modelLoading ? (
                        <div className="flex items-center gap-1.5 mt-1">
                          <ModelLoadingIcon />
                          <p className="text-xs text-white/90">Loading AI model...</p>
                        </div>
                      ) : (
                        <p className="text-xs text-white/90 mt-1">
                          {modelReady ? 'AI Powered & Live Data' : 'Nicoman Tourism Assistant'}
                        </p>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="p-2 rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition-colors sm:hidden cursor-pointer"
                    aria-label="Close assistant"
                  >
                    <FaTimes size={16} />
                  </button>
                </div>
              </div>

              <div className="h-80 overflow-y-auto p-4 space-y-4 bg-gray-50 dark:bg-gray-800">
                {messages.map((message, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10, x: message.isBot ? -20 : 20 }}
                    animate={{ opacity: 1, y: 0, x: 0 }}
                    className={`flex ${message.isBot ? 'justify-start' : 'justify-end'}`}
                  >
                    <div className={`flex items-end gap-2 max-w-[85%] ${message.isBot ? 'flex-row' : 'flex-row-reverse'}`}>
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                          message.isBot ? 'bg-gradient-to-r from-teal-500 to-cyan-500' : 'bg-gray-300 dark:bg-gray-600'
                        }`}
                      >
                        {message.isBot ? (
                          <FaRobot className="text-white text-sm" />
                        ) : (
                          <FaUser className="text-gray-600 dark:text-gray-300 text-sm" />
                        )}
                      </div>
                      <div
                        className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                          message.isBot
                            ? 'bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 shadow-md rounded-bl-none'
                            : 'bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-br-none whitespace-pre-line'
                        }`}
                      >
                        {message.isBot ? <FormattedBotMessage text={message.text} onNavigate={handleNavigate} /> : message.text}
                      </div>
                    </div>
                  </motion.div>
                ))}

                {isTyping && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-end gap-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-teal-500 to-cyan-500 flex items-center justify-center">
                      <FaRobot className="text-white text-sm" />
                    </div>
                    <div className="bg-white dark:bg-gray-700 px-4 py-3 rounded-2xl rounded-bl-none shadow-md">
                      <div className="flex space-x-1">
                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    </div>
                  </motion.div>
                )}

                <div ref={messagesEndRef} />
              </div>

              <div className="px-4 py-2 bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
                <div className="flex flex-wrap gap-2">
                  {QUICK_REPLIES.map((reply, index) => (
                    <button
                      key={index}
                      onClick={() => handleSend(reply)}
                      className="px-3 py-1 text-xs bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600 rounded-full hover:bg-teal-50 dark:hover:bg-teal-900/20 hover:border-teal-300 dark:hover:border-teal-600 hover:text-teal-600 dark:hover:text-teal-400 transition-colors cursor-pointer"
                    >
                      {reply}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
                    placeholder="Ask about hotels, ferries, places..."
                    className="flex-1 px-4 py-3 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white placeholder:text-gray-500 dark:placeholder:text-gray-400 rounded-xl border-2 border-transparent focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 transition-all text-sm"
                  />
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleSend()}
                    disabled={!input.trim() || isTyping}
                    className="p-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-xl hover:shadow-lg hover:shadow-teal-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    aria-label="Send message"
                  >
                    <SendIcon />
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>,
    document.body
  );
};

export {
  isSecurityExploitQuery,
  isOffensiveContent,
  extractDistinctiveTokens,
  matchSpecificHotel,
  parseMessageTokens,
  routeQueryToResponse,
  TRANSIT_GUIDES,
  HISTORY_GUIDES,
  ADVISORY_GUIDES,
  MAINLAND_SHIPS,
  FALLBACK_HOTELS,
};

export default ChatBot;
