import React, { useState, useEffect } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { AppConfig } from '../types';
import { motion } from 'motion/react';
import { ArrowLeft, Github, Twitter, Globe, Mail } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Developer() {
  const navigate = useNavigate();
  const [config, setConfig] = useState<AppConfig | null>(null);

  useEffect(() => {
    const unsubscribe = onSnapshot(doc(db, 'config', 'app'), (snapshot) => {
      if (snapshot.exists()) {
        setConfig(snapshot.data() as AppConfig);
      }
    });
    return () => unsubscribe();
  }, []);

  const dev = config?.developerInfo || {
    name: 'Ludo Grand Team',
    description: 'Professional gaming platform developers.',
    image: 'https://picsum.photos/seed/dev/200/200'
  };

  return (
    <div className="min-h-screen bg-slate-950 p-6">
      <button onClick={() => navigate('/')} className="p-2 text-slate-400 hover:text-white mb-8">
        <ArrowLeft size={24} />
      </button>

      <div className="max-w-2xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center"
        >
          <div className="w-32 h-32 mx-auto mb-6 rounded-3xl overflow-hidden border-4 border-indigo-600/20">
            <img src={dev.image} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          </div>
          
          <h1 className="text-3xl font-display font-bold mb-2">{dev.name}</h1>
          <p className="text-indigo-500 font-bold mb-6">Lead Developer</p>
          
          <p className="text-slate-400 leading-relaxed mb-8">
            {dev.description}
          </p>

          <div className="flex justify-center gap-4">
            <button className="p-4 bg-slate-800 hover:bg-slate-700 rounded-2xl text-slate-300 transition-all">
              <Github size={24} />
            </button>
            <button className="p-4 bg-slate-800 hover:bg-slate-700 rounded-2xl text-slate-300 transition-all">
              <Twitter size={24} />
            </button>
            <button className="p-4 bg-slate-800 hover:bg-slate-700 rounded-2xl text-slate-300 transition-all">
              <Globe size={24} />
            </button>
            <button className="p-4 bg-slate-800 hover:bg-slate-700 rounded-2xl text-slate-300 transition-all">
              <Mail size={24} />
            </button>
          </div>
        </motion.div>

        <div className="mt-8 grid grid-cols-2 gap-4">
          <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-2xl text-center">
            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-1">Version</p>
            <p className="text-xl font-bold">1.0.4-stable</p>
          </div>
          <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-2xl text-center">
            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-1">Engine</p>
            <p className="text-xl font-bold">React 19</p>
          </div>
        </div>
      </div>
    </div>
  );
}
