import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { collection, onSnapshot, query, orderBy, doc, getDoc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { UserProfile, Match, AppConfig } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, 
  Settings, 
  MessageCircle, 
  User as UserIcon, 
  LogOut,
  ChevronLeft,
  ChevronRight,
  Lock,
  Code
} from 'lucide-react';

export default function Home({ profile }: { profile: UserProfile | null }) {
  const navigate = useNavigate();
  const [matches, setMatches] = useState<Match[]>([]);
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [matchPassword, setMatchPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'matches'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setMatches(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Match)));
    });

    const configRef = doc(db, 'config', 'app');
    const unsubscribeConfig = onSnapshot(configRef, (snapshot) => {
      if (snapshot.exists()) {
        setConfig(snapshot.data() as AppConfig);
      }
    });

    return () => {
      unsubscribe();
      unsubscribeConfig();
    };
  }, []);

  const handleLogout = () => {
    auth.signOut();
  };

  const handleMatchClick = (match: Match) => {
    if (match.password) {
      setSelectedMatch(match);
      setShowPasswordModal(true);
      setMatchPassword('');
      setPasswordError('');
    } else {
      navigate(`/game/${match.id}`);
    }
  };

  const verifyPassword = () => {
    if (selectedMatch && matchPassword === selectedMatch.password) {
      navigate(`/game/${selectedMatch.id}`);
    } else {
      setPasswordError('Incorrect password. Please try again.');
    }
  };

  const nextSlide = () => {
    if (config?.sliderImages) {
      setCurrentSlide((prev) => (prev + 1) % config.sliderImages.length);
    }
  };

  const prevSlide = () => {
    if (config?.sliderImages) {
      setCurrentSlide((prev) => (prev - 1 + config.sliderImages.length) % config.sliderImages.length);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 pb-20">
      {/* Header */}
      <header className="bg-slate-900/80 backdrop-blur-md sticky top-0 z-30 border-b border-slate-800">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Play className="text-white w-5 h-5 fill-current" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight">Ludo Grand</span>
          </div>
          
          <div className="flex items-center gap-4">
            {profile?.role === 'admin' && (
              <Link 
                to="/admin" 
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-all"
              >
                <Settings size={20} />
              </Link>
            )}
            <button 
              onClick={handleLogout}
              className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6 space-y-8">
        {/* Slider */}
        <section className="relative h-48 md:h-64 rounded-3xl overflow-hidden group shadow-2xl">
          {config?.sliderImages && config.sliderImages.length > 0 ? (
            <>
              <AnimatePresence mode="wait">
                <motion.img
                  key={currentSlide}
                  src={config.sliderImages[currentSlide]}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5 }}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </AnimatePresence>
              
              <button 
                onClick={prevSlide}
                className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-black/50 backdrop-blur-md rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <ChevronLeft size={24} />
              </button>
              <button 
                onClick={nextSlide}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-black/50 backdrop-blur-md rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <ChevronRight size={24} />
              </button>

              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                {config.sliderImages.map((_, i) => (
                  <div 
                    key={i}
                    className={`w-2 h-2 rounded-full transition-all ${i === currentSlide ? 'bg-white w-4' : 'bg-white/50'}`}
                  />
                ))}
              </div>
            </>
          ) : (
            <div className="w-full h-full bg-slate-900 flex items-center justify-center">
              <p className="text-slate-500">Welcome to Ludo Grand Tournament</p>
            </div>
          )}
        </section>

        {/* Matches Grid */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-display font-bold">Active Matches</h2>
            <span className="text-xs bg-indigo-500/20 text-indigo-400 px-2 py-1 rounded-full font-medium">
              {matches.length} Live
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {matches.map((match) => (
              <motion.button
                key={match.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleMatchClick(match)}
                className="bg-slate-900/50 border border-slate-800 p-6 rounded-2xl flex items-center justify-between group hover:border-indigo-500/50 transition-all"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-slate-800 rounded-xl flex items-center justify-center group-hover:bg-indigo-600 transition-colors">
                    <Play className="text-slate-400 group-hover:text-white w-6 h-6 fill-current" />
                  </div>
                  <div className="text-left">
                    <h3 className="font-bold text-lg">{match.title}</h3>
                    <p className="text-slate-500 text-sm">Join to play</p>
                  </div>
                </div>
                {match.password && (
                  <Lock size={18} className="text-slate-600" />
                )}
              </motion.button>
            ))}

            {matches.length === 0 && (
              <div className="col-span-full py-12 text-center bg-slate-900/30 rounded-3xl border border-dashed border-slate-800">
                <p className="text-slate-500">No matches available right now.</p>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 w-full bg-slate-900/80 backdrop-blur-xl border-t border-slate-800 z-30">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex flex-col items-center gap-1 text-indigo-500">
            <Play size={24} />
            <span className="text-[10px] font-bold uppercase tracking-widest">Home</span>
          </Link>
          <Link to="/support" className="flex flex-col items-center gap-1 text-slate-400 hover:text-white transition-colors">
            <MessageCircle size={24} />
            <span className="text-[10px] font-bold uppercase tracking-widest">Support</span>
          </Link>
          <Link to="/developer" className="flex flex-col items-center gap-1 text-slate-400 hover:text-white transition-colors">
            <Code size={24} />
            <span className="text-[10px] font-bold uppercase tracking-widest">Dev</span>
          </Link>
          <div className="flex flex-col items-center gap-1 text-slate-400">
            <UserIcon size={24} />
            <span className="text-[10px] font-bold uppercase tracking-widest">Profile</span>
          </div>
        </div>
      </nav>

      {/* Password Modal */}
      <AnimatePresence>
        {showPasswordModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowPasswordModal(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-sm bg-slate-900 border border-slate-800 p-8 rounded-3xl shadow-2xl"
            >
              <div className="w-12 h-12 bg-indigo-600/20 rounded-xl flex items-center justify-center mb-6 mx-auto">
                <Lock className="text-indigo-500" />
              </div>
              <h3 className="text-xl font-bold text-center mb-2">Private Match</h3>
              <p className="text-slate-400 text-center text-sm mb-6">Enter the password to join this match.</p>
              
              <input
                type="password"
                value={matchPassword}
                onChange={(e) => setMatchPassword(e.target.value)}
                placeholder="Enter Password"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white mb-4 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                autoFocus
              />

              {passwordError && (
                <p className="text-red-400 text-xs text-center mb-4">{passwordError}</p>
              )}

              <div className="flex gap-3">
                <button 
                  onClick={() => setShowPasswordModal(false)}
                  className="flex-1 bg-slate-800 hover:bg-slate-700 text-white font-bold py-3 rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button 
                  onClick={verifyPassword}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-indigo-600/20"
                >
                  Join Now
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
