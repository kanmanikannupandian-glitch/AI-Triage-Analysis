import React, { useState, useEffect, useRef } from 'react';
import { Send, MessageSquare, User, Stethoscope, Clock, ShieldCheck } from 'lucide-react';
import { sendMessage, subscribeToMessages } from '../services/firebase';

export default function ConsultationChat({ roomId, currentUser, userRole }) {
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef(null);

  const cleanRoomId = roomId || 'consultation_1';

  useEffect(() => {
    // Subscribe to Firestore real-time message stream for this specific consultation room
    const unsubscribe = subscribeToMessages(cleanRoomId, (liveMessages) => {
      setMessages(liveMessages);
    });

    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, [cleanRoomId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const textToSend = inputText;
    setInputText('');

    const senderName = currentUser?.name || (userRole === 'DOCTOR' ? 'Doctor' : 'Patient');
    const senderRole = userRole || 'PATIENT';

    // Local optimistic update for immediate feedback
    const localMsg = {
      id: `local_${Date.now()}`,
      senderName,
      senderRole,
      text: textToSend,
      createdAt: new Date().toISOString()
    };
    setMessages(prev => [...prev, localMsg]);

    await sendMessage(cleanRoomId, senderName, senderRole, textToSend);
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-xs flex flex-col h-[420px] overflow-hidden">
      
      {/* Chat Header */}
      <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-teal-500/20 text-teal-400 flex items-center justify-center">
            <MessageSquare className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold leading-tight">Live Consultation Chat</h4>
            <p className="text-[10px] text-teal-300">Room: <code className="font-mono">{cleanRoomId}</code> • Firebase Real-Time</p>
          </div>
        </div>
        <span className="text-[10px] font-bold bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
          Realtime Active
        </span>
      </div>

      {/* Messages Stream */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50/50">
        {messages.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-xs space-y-1">
            <MessageSquare className="w-8 h-8 mx-auto text-slate-300" />
            <p className="font-semibold">No messages in consultation room yet.</p>
            <p className="text-[11px] text-slate-400">Type a message below to start real-time chat.</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isDoctor = msg.senderRole === 'DOCTOR';
            const isMe = (userRole === msg.senderRole);

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
              >
                <div className="flex items-center gap-1 mb-1 text-[10px] text-slate-400 font-semibold px-1">
                  <span>{msg.senderName}</span>
                  <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                    isDoctor ? 'bg-teal-100 text-teal-800' : 'bg-indigo-100 text-indigo-800'
                  }`}>
                    {msg.senderRole}
                  </span>
                  <span>• {msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Now'}</span>
                </div>

                <div
                  className={`max-w-[80%] p-3 rounded-2xl text-xs font-medium shadow-xs ${
                    isMe
                      ? 'bg-teal-600 text-white rounded-tr-none'
                      : 'bg-white text-slate-800 border border-slate-200 rounded-tl-none'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Box */}
      <form onSubmit={handleSend} className="p-3 bg-white border-t border-slate-200 flex items-center gap-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={`Type message as ${userRole === 'DOCTOR' ? 'Doctor' : 'Patient'}...`}
          className="flex-1 p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-500 text-slate-900 font-medium"
        />
        <button
          type="submit"
          disabled={!inputText.trim()}
          className="p-2.5 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white rounded-xl transition-all cursor-pointer shadow-xs"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>

    </div>
  );
}
