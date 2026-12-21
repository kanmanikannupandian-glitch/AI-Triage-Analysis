import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  MessageSquare,
  X,
  Send,
  Bot,
  User,
  Loader2,
  Minimize2,
  ChevronDown
} from 'lucide-react';
import { aiApi } from '../services/api';

export default function AiChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: 'Namaste! 🙏 I am your SwasthyaAI Health Assistant. How can I help you today with symptoms, appointments, or prescriptions?',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen, isTyping]);

  const handleSend = async (e) => {
    e?.preventDefault();
    const message = inputMessage.trim();
    if (!message || isTyping) return;

    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: message,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMessage('');
    setIsTyping(true);

    try {
      const data = await aiApi.chat(message);
      const botMsg = {
        id: Date.now() + 1,
        sender: 'bot',
        text: data.reply || 'I am here to guide you with platform features and symptom guidance.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      // Robust client fallback response if gateway is offline
      let fallbackReply = "I am your SwasthyaAI Health Assistant. You can book teleconsultations under 'Doctor Network', or submit vitals under 'Submit Symptoms'.";
      const lower = message.toLowerCase();
      if (lower.includes('book') || lower.includes('appointment') || lower.includes('doctor')) {
        fallbackReply = "To book a teleconsultation, navigate to 'Doctor Network' or 'My Appointments' in the sidebar, select a verified doctor, and choose an available slot.";
      } else if (lower.includes('symptom') || lower.includes('triage') || lower.includes('fever') || lower.includes('chest')) {
        fallbackReply = "You can submit your vitals and symptoms under 'Submit Symptoms'. The Spring Boot clinical engine will analyze your risk level (Red/Yellow/Green) instantly.";
      } else if (lower.includes('bp') || lower.includes('blood pressure')) {
        fallbackReply = "Normal Blood Pressure is around 120/80 mmHg. Systolic over 140 mmHg triggers a Yellow Priority warning, while over 160 mmHg indicates a Red Emergency.";
      }

      const botMsg = {
        id: Date.now() + 1,
        sender: 'bot',
        text: fallbackReply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, botMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const quickQuestions = [
    "How to book a doctor appointment?",
    "What does Red Triage mean?",
    "Where are my prescriptions?",
    "Explain normal Blood Pressure range"
  ];

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      
      {/* Floating Chat Window Modal */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="w-[90vw] sm:w-[380px] h-[520px] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden mb-4"
          >
            {/* Widget Header */}
            <div className="bg-gradient-to-r from-teal-800 via-teal-700 to-emerald-800 p-4 text-white flex items-center justify-between shadow-md">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-center border border-white/20">
                  <Bot className="w-6 h-6 text-teal-200" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-white flex items-center gap-1.5">
                    SwasthyaAI Assistant
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  </h3>
                  <p className="text-[11px] text-teal-100 font-medium">Real-Time Clinical & System Guide</p>
                </div>
              </div>

              <button
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Chat Messages Feed */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-slate-50/60">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex items-start gap-2.5 ${
                    msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'
                  }`}
                >
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                      msg.sender === 'user'
                        ? 'bg-teal-700 text-white'
                        : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    }`}
                  >
                    {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </div>

                  <div className={`max-w-[78%] space-y-1`}>
                    <div
                      className={`p-3 text-xs leading-relaxed rounded-2xl shadow-sm ${
                        msg.sender === 'user'
                          ? 'bg-teal-800 text-white rounded-tr-none font-medium'
                          : 'bg-white text-slate-800 border border-slate-200/80 rounded-tl-none'
                      }`}
                    >
                      {msg.text}
                    </div>
                    <span className={`text-[10px] text-slate-400 block px-1 ${msg.sender === 'user' ? 'text-right' : 'text-left'}`}>
                      {msg.timestamp}
                    </span>
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="flex items-center gap-2 text-slate-400 text-xs py-1 px-2">
                  <Bot className="w-4 h-4 text-teal-600 animate-spin" />
                  <span className="italic font-medium">SwasthyaAI is thinking...</span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Quick Suggestion Chips */}
            {messages.length < 4 && (
              <div className="px-3 py-2 bg-white border-t border-slate-100 flex gap-1.5 overflow-x-auto scrollbar-none">
                {quickQuestions.map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setInputMessage(q);
                    }}
                    className="text-[11px] whitespace-nowrap bg-teal-50 hover:bg-teal-100 text-teal-800 font-medium px-2.5 py-1 rounded-full border border-teal-200 transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {/* Input Form */}
            <form onSubmit={handleSend} className="p-3 bg-white border-t border-slate-200 flex items-center gap-2">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Ask SwasthyaAI anything..."
                className="flex-1 text-xs bg-slate-100 border border-slate-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-teal-600 text-slate-800"
              />
              <button
                type="submit"
                disabled={!inputMessage.trim() || isTyping}
                className="w-9 h-9 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-50 text-white flex items-center justify-center transition-colors shrink-0 shadow-sm"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Launcher Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-teal-800 via-teal-700 to-emerald-600 text-white shadow-2xl flex items-center justify-center border-2 border-white/30 relative group overflow-hidden"
      >
        <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
        {isOpen ? (
          <Minimize2 className="w-6 h-6" />
        ) : (
          <div className="relative">
            <Bot className="w-7 h-7 text-white" />
            <Sparkles className="w-3.5 h-3.5 text-teal-300 absolute -top-1 -right-1 animate-bounce" />
          </div>
        )}
      </motion.button>

    </div>
  );
}
