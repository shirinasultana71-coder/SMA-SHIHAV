import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, onSnapshot, updateDoc, arrayUnion } from 'firebase/firestore';
import { db } from '../firebase';
import { UserProfile, GameState } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, 
  RotateCcw, 
  Smile, 
  MessageSquare,
  Trophy,
  Users
} from 'lucide-react';

const EMOJIS = ['😂', '🔥', '👍', '😢', '😡', '😮', '👋', '👑'];

export default function LudoGame({ profile }: { profile: UserProfile | null }) {
  const { matchId } = useParams();
  const navigate = useNavigate();
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [diceRolling, setDiceRolling] = useState(false);
  const [showEmojis, setShowEmojis] = useState(false);
  const [recentEmojis, setRecentEmojis] = useState<{id: string, emoji: string, sender: string}[]>([]);

  useEffect(() => {
    if (!matchId) return;

    const unsubscribe = onSnapshot(doc(db, 'games', matchId), (snapshot) => {
      if (snapshot.exists()) {
        setGameState(snapshot.data() as GameState);
      } else {
        // Initialize game if it doesn't exist
        const initialGame: GameState = {
          board: Array(15).fill(0).map(() => Array(15).fill(0)),
          turn: 0,
          players: [
            { id: profile?.uid || '1', color: 'red', positions: [-1, -1, -1, -1] },
            { id: '2', color: 'blue', positions: [-1, -1, -1, -1] },
            { id: '3', color: 'green', positions: [-1, -1, -1, -1] },
            { id: '4', color: 'yellow', positions: [-1, -1, -1, -1] },
          ],
          lastRoll: 0,
          status: 'playing'
        };
        // In a real app, you'd create this doc in Firestore
        setGameState(initialGame);
      }
    });

    // Listen for emojis (simplified)
    const emojiUnsubscribe = onSnapshot(doc(db, 'game_events', matchId), (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        if (data.lastEmoji) {
          setRecentEmojis(prev => [...prev, data.lastEmoji].slice(-5));
        }
      }
    });

    return () => {
      unsubscribe();
      emojiUnsubscribe();
    };
  }, [matchId]);

  const rollDice = () => {
    if (diceRolling) return;
    setDiceRolling(true);
    
    setTimeout(() => {
      const roll = Math.floor(Math.random() * 6) + 1;
      setDiceRolling(false);
      if (gameState) {
        setGameState({ ...gameState, lastRoll: roll });
      }
    }, 600);
  };

  const sendEmoji = async (emoji: string) => {
    if (!matchId || !profile) return;
    setShowEmojis(false);
    
    // In a real app, update Firestore
    const eventRef = doc(db, 'game_events', matchId);
    try {
      await updateDoc(eventRef, {
        lastEmoji: {
          id: Math.random().toString(36).substr(2, 9),
          emoji,
          sender: profile.displayName,
          timestamp: Date.now()
        }
      });
    } catch (e) {
      // Create doc if it doesn't exist
      console.log("Event doc might not exist");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      {/* Game Header */}
      <header className="bg-slate-900 border-b border-slate-800 p-4 flex items-center justify-between">
        <button onClick={() => navigate('/')} className="p-2 text-slate-400 hover:text-white">
          <ArrowLeft size={24} />
        </button>
        <div className="flex items-center gap-2">
          <Trophy className="text-yellow-500 w-5 h-5" />
          <span className="font-display font-bold">Match #{matchId?.slice(0, 4)}</span>
        </div>
        <div className="flex items-center gap-2 text-slate-400">
          <Users size={20} />
          <span className="text-xs font-bold">4/4</span>
        </div>
      </header>

      {/* Game Area */}
      <main className="flex-1 flex flex-col items-center justify-center p-4 gap-8">
        {/* Ludo Board (Simplified Visual Representation) */}
        <div className="relative w-full max-w-[400px] aspect-square bg-white rounded-xl shadow-2xl overflow-hidden grid grid-cols-15 grid-rows-15 border-4 border-slate-800">
          {/* Red Base */}
          <div className="col-span-6 row-span-6 bg-red-500 flex items-center justify-center p-4">
            <div className="w-full h-full bg-white/20 rounded-lg grid grid-cols-2 grid-rows-2 gap-2 p-2">
              {[1,2,3,4].map(i => <div key={i} className="bg-red-600 rounded-full shadow-inner border-2 border-red-400" />)}
            </div>
          </div>
          {/* Top Path */}
          <div className="col-span-3 row-span-6 bg-slate-100 grid grid-cols-3 grid-rows-6 border-x border-slate-300">
            {Array(18).fill(0).map((_, i) => (
              <div key={i} className={`border border-slate-200 ${i % 3 === 1 && i > 2 ? 'bg-blue-100' : ''}`} />
            ))}
          </div>
          {/* Blue Base */}
          <div className="col-span-6 row-span-6 bg-blue-500 flex items-center justify-center p-4">
            <div className="w-full h-full bg-white/20 rounded-lg grid grid-cols-2 grid-rows-2 gap-2 p-2">
              {[1,2,3,4].map(i => <div key={i} className="bg-blue-600 rounded-full shadow-inner border-2 border-blue-400" />)}
            </div>
          </div>

          {/* Middle Row */}
          <div className="col-span-15 row-span-3 grid grid-cols-15 grid-rows-3">
            {/* Left Path */}
            <div className="col-span-6 grid grid-cols-6 grid-rows-3 border-y border-slate-300">
               {Array(18).fill(0).map((_, i) => (
                <div key={i} className={`border border-slate-200 ${Math.floor(i/6) === 1 && i % 6 > 0 ? 'bg-red-100' : ''}`} />
              ))}
            </div>
            {/* Center */}
            <div className="col-span-3 bg-slate-800 flex items-center justify-center">
              <div className="w-full h-full relative">
                <div className="absolute inset-0 border-[20px] border-transparent border-l-red-500 border-r-yellow-500 border-t-blue-500 border-b-green-500" />
              </div>
            </div>
            {/* Right Path */}
            <div className="col-span-6 grid grid-cols-6 grid-rows-3 border-y border-slate-300">
               {Array(18).fill(0).map((_, i) => (
                <div key={i} className={`border border-slate-200 ${Math.floor(i/6) === 1 && i % 6 < 5 ? 'bg-yellow-100' : ''}`} />
              ))}
            </div>
          </div>

          {/* Bottom Row */}
          <div className="col-span-6 row-span-6 bg-green-500 flex items-center justify-center p-4">
            <div className="w-full h-full bg-white/20 rounded-lg grid grid-cols-2 grid-rows-2 gap-2 p-2">
              {[1,2,3,4].map(i => <div key={i} className="bg-green-600 rounded-full shadow-inner border-2 border-green-400" />)}
            </div>
          </div>
          <div className="col-span-3 row-span-6 bg-slate-100 grid grid-cols-3 grid-rows-6 border-x border-slate-300">
            {Array(18).fill(0).map((_, i) => (
              <div key={i} className={`border border-slate-200 ${i % 3 === 1 && i < 15 ? 'bg-green-100' : ''}`} />
            ))}
          </div>
          <div className="col-span-6 row-span-6 bg-yellow-500 flex items-center justify-center p-4">
            <div className="w-full h-full bg-white/20 rounded-lg grid grid-cols-2 grid-rows-2 gap-2 p-2">
              {[1,2,3,4].map(i => <div key={i} className="bg-yellow-600 rounded-full shadow-inner border-2 border-yellow-400" />)}
            </div>
          </div>

          {/* Floating Emojis */}
          <div className="absolute inset-0 pointer-events-none">
            <AnimatePresence>
              {recentEmojis.map((e) => (
                <motion.div
                  key={e.id}
                  initial={{ opacity: 0, y: 20, scale: 0.5 }}
                  animate={{ opacity: 1, y: -100, scale: 1.5 }}
                  exit={{ opacity: 0 }}
                  className="absolute bottom-10 left-1/2 -translate-x-1/2 text-4xl"
                >
                  {e.emoji}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Game Controls */}
        <div className="w-full max-w-md bg-slate-900 rounded-3xl p-6 border border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-red-500 rounded-full border-4 border-white/20 shadow-lg" />
            <div>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Current Turn</p>
              <p className="font-bold text-lg">{profile?.displayName || 'You'}</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => setShowEmojis(!showEmojis)}
              className="p-3 bg-slate-800 hover:bg-slate-700 rounded-xl text-slate-300 transition-all"
            >
              <Smile size={24} />
            </button>
            
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={rollDice}
              disabled={diceRolling}
              className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl font-bold shadow-2xl transition-all ${
                diceRolling ? 'bg-slate-700 animate-bounce' : 'bg-indigo-600 hover:bg-indigo-500'
              }`}
            >
              {gameState?.lastRoll || '?'}
            </motion.button>
          </div>
        </div>
      </main>

      {/* Emoji Picker */}
      <AnimatePresence>
        {showEmojis && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-24 left-1/2 -translate-x-1/2 bg-slate-900 border border-slate-800 p-4 rounded-2xl shadow-2xl z-40 grid grid-cols-4 gap-2"
          >
            {EMOJIS.map(emoji => (
              <button
                key={emoji}
                onClick={() => sendEmoji(emoji)}
                className="text-2xl p-2 hover:bg-slate-800 rounded-lg transition-colors"
              >
                {emoji}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat Overlay (Simplified) */}
      <div className="fixed bottom-4 right-4">
        <button className="w-12 h-12 bg-indigo-600 rounded-full flex items-center justify-center shadow-lg shadow-indigo-600/20">
          <MessageSquare size={24} />
        </button>
      </div>
    </div>
  );
}
