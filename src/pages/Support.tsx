import React, { useState, useEffect, useRef } from 'react';
import { collection, onSnapshot, query, orderBy, addDoc, limit } from 'firebase/firestore';
import { db } from '../firebase';
import { UserProfile, ChatMessage } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Send, MessageCircle, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Support({ profile }: { profile: UserProfile | null }) {
  const navigate = useNavigate();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = query(
      collection(db, 'support_chats'),
      orderBy('timestamp', 'asc'),
      limit(50)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setMessages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ChatMessage)));
      setTimeout(() => {
        scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    });

    return () => unsubscribe();
  }, []);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !profile) return;

    await addDoc(collection(db, 'support_chats'), {
      senderId: profile.uid,
      senderName: profile.displayName,
      text: newMessage,
      timestamp: Date.now(),
      isAdmin: profile.role === 'admin'
    });

    setNewMessage('');
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      <header className="bg-slate-900 border-b border-slate-800 p-4 flex items-center gap-4">
        <button onClick={() => navigate('/')} className="p-2 text-slate-400 hover:text-white">
          <ArrowLeft size={24} />
        </button>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600/20 rounded-full flex items-center justify-center text-indigo-500">
            <MessageCircle size={20} />
          </div>
          <div>
            <h1 className="font-display font-bold">Support Chat</h1>
            <p className="text-xs text-green-500 font-bold uppercase tracking-widest">Online</p>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div 
            key={msg.id}
            className={`flex ${msg.senderId === profile?.uid ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[80%] p-4 rounded-2xl ${
              msg.senderId === profile?.uid 
                ? 'bg-indigo-600 text-white rounded-tr-none' 
                : 'bg-slate-900 border border-slate-800 text-slate-100 rounded-tl-none'
            }`}>
              <p className="text-[10px] font-bold uppercase tracking-widest opacity-60 mb-1">
                {msg.isAdmin ? 'Admin' : msg.senderName}
              </p>
              <p className="text-sm leading-relaxed">{msg.text}</p>
              <p className="text-[10px] opacity-40 mt-2 text-right">
                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        ))}
        <div ref={scrollRef} />
      </main>

      <footer className="p-4 bg-slate-900 border-t border-slate-800">
        <form onSubmit={sendMessage} className="max-w-4xl mx-auto flex gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type your message..."
            className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button 
            type="submit"
            className="bg-indigo-600 hover:bg-indigo-500 text-white p-3 rounded-xl transition-all shadow-lg shadow-indigo-600/20"
          >
            <Send size={24} />
          </button>
        </form>
      </footer>
    </div>
  );
}
