import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy, addDoc, doc, getDoc, updateDoc, setDoc, deleteDoc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { UserProfile, Match, AppConfig, ChatMessage } from '../types';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, 
  Trophy, 
  Plus, 
  MessageCircle, 
  Image as ImageIcon, 
  User as UserIcon,
  Send,
  Trash2,
  Settings,
  LayoutDashboard,
  Code,
  Eye
} from 'lucide-react';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'stats' | 'matches' | 'chat' | 'config' | 'users'>('stats');
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [chats, setChats] = useState<ChatMessage[]>([]);
  const [config, setConfig] = useState<AppConfig | null>(null);
  
  // Form states
  const [newMatchTitle, setNewMatchTitle] = useState('');
  const [newMatchPassword, setNewMatchPassword] = useState('');
  const [newSliderUrl, setNewSliderUrl] = useState('');
  const [devName, setDevName] = useState('');
  const [devDesc, setDevDesc] = useState('');
  const [devImg, setDevImg] = useState('');

  useEffect(() => {
    const unsubUsers = onSnapshot(collection(db, 'users'), (snap) => {
      setUsers(snap.docs.map(d => d.data() as UserProfile));
    });

    const unsubMatches = onSnapshot(collection(db, 'matches'), (snap) => {
      setMatches(snap.docs.map(d => ({ id: d.id, ...d.data() } as Match)));
    });

    const unsubConfig = onSnapshot(doc(db, 'config', 'app'), (snap) => {
      if (snap.exists()) {
        const data = snap.data() as AppConfig;
        setConfig(data);
        setDevName(data.developerInfo?.name || '');
        setDevDesc(data.developerInfo?.description || '');
        setDevImg(data.developerInfo?.image || '');
      } else {
        // Initialize config if it doesn't exist
        setDoc(doc(db, 'config', 'app'), {
          sliderImages: ['https://picsum.photos/seed/ludo1/800/400', 'https://picsum.photos/seed/ludo2/800/400'],
          developerInfo: {
            name: 'Ludo Grand Team',
            description: 'Professional gaming platform developers.',
            image: 'https://picsum.photos/seed/dev/200/200'
          }
        });
      }
    });

    return () => {
      unsubUsers();
      unsubMatches();
      unsubConfig();
    };
  }, []);

  const createMatch = async () => {
    if (!newMatchTitle) return;
    await addDoc(collection(db, 'matches'), {
      title: newMatchTitle,
      password: newMatchPassword || null,
      status: 'pending',
      players: [],
      createdAt: Date.now()
    });
    setNewMatchTitle('');
    setNewMatchPassword('');
  };

  const updateConfig = async () => {
    const configRef = doc(db, 'config', 'app');
    await updateDoc(configRef, {
      developerInfo: {
        name: devName,
        description: devDesc,
        image: devImg
      }
    });
    alert('Config updated!');
  };

  const addSliderImage = async () => {
    if (!newSliderUrl) return;
    const configRef = doc(db, 'config', 'app');
    await updateDoc(configRef, {
      sliderImages: [...(config?.sliderImages || []), newSliderUrl]
    });
    setNewSliderUrl('');
  };

  const deleteMatch = async (id: string) => {
    if (window.confirm('Delete this match?')) {
      await deleteDoc(doc(db, 'matches', id));
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 hidden md:flex flex-col">
        <div className="p-6">
          <h2 className="text-xl font-display font-bold text-indigo-500">Admin Panel</h2>
        </div>
        <nav className="flex-1 px-4 space-y-2">
          <button 
            onClick={() => setActiveTab('stats')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'stats' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
          >
            <LayoutDashboard size={20} /> Stats
          </button>
          <button 
            onClick={() => setActiveTab('matches')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'matches' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
          >
            <Trophy size={20} /> Matches
          </button>
          <button 
            onClick={() => setActiveTab('users')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'users' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
          >
            <Users size={20} /> Users
          </button>
          <button 
            onClick={() => setActiveTab('config')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'config' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
          >
            <Settings size={20} /> App Config
          </button>
          <button 
            onClick={() => setActiveTab('chat')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'chat' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
          >
            <MessageCircle size={20} /> Support Chat
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        {activeTab === 'stats' && (
          <div className="space-y-8">
            <h1 className="text-3xl font-display font-bold">Dashboard Overview</h1>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800">
                <p className="text-slate-500 text-sm font-bold uppercase tracking-wider">Total Users</p>
                <p className="text-4xl font-bold mt-2">{users.length}</p>
              </div>
              <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800">
                <p className="text-slate-500 text-sm font-bold uppercase tracking-wider">Total Matches</p>
                <p className="text-4xl font-bold mt-2">{matches.length}</p>
              </div>
              <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800">
                <p className="text-slate-500 text-sm font-bold uppercase tracking-wider">Active Games</p>
                <p className="text-4xl font-bold mt-2">{matches.filter(m => m.status === 'active').length}</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'matches' && (
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <h1 className="text-3xl font-display font-bold">Manage Matches</h1>
            </div>

            <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 space-y-4">
              <h2 className="text-xl font-bold">Create New Match</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input 
                  type="text" 
                  placeholder="Match Title"
                  value={newMatchTitle}
                  onChange={(e) => setNewMatchTitle(e.target.value)}
                  className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white"
                />
                <input 
                  type="text" 
                  placeholder="Password (Optional)"
                  value={newMatchPassword}
                  onChange={(e) => setNewMatchPassword(e.target.value)}
                  className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white"
                />
              </div>
              <button 
                onClick={createMatch}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-8 rounded-xl transition-all flex items-center gap-2"
              >
                <Plus size={20} /> Create Match
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {matches.map(match => (
                <div key={match.id} className="bg-slate-900 p-6 rounded-3xl border border-slate-800 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-lg">{match.title}</h3>
                    <p className="text-slate-500 text-sm">
                      {match.password ? `Password: ${match.password}` : 'Public Match'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => navigate(`/game/${match.id}`)}
                      className="p-2 text-slate-400 hover:text-indigo-400 hover:bg-indigo-400/10 rounded-lg transition-all"
                      title="Watch Live"
                    >
                      <Eye size={20} />
                    </button>
                    <button 
                      onClick={() => deleteMatch(match.id)}
                      className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'config' && (
          <div className="space-y-8">
            <h1 className="text-3xl font-display font-bold">App Configuration</h1>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Slider Config */}
              <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 space-y-4">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <ImageIcon size={20} /> Slider Images
                </h2>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="Image URL"
                    value={newSliderUrl}
                    onChange={(e) => setNewSliderUrl(e.target.value)}
                    className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white"
                  />
                  <button 
                    onClick={addSliderImage}
                    className="bg-indigo-600 p-3 rounded-xl text-white"
                  >
                    <Plus size={24} />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {config?.sliderImages?.map((url, i) => (
                    <div key={i} className="relative group rounded-xl overflow-hidden aspect-video">
                      <img src={url} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      <button className="absolute top-2 right-2 p-1 bg-red-500 rounded-lg text-white opacity-0 group-hover:opacity-100 transition-opacity">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Developer Config */}
              <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 space-y-4">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Code size={20} /> Developer Info
                </h2>
                <div className="space-y-4">
                  <input 
                    type="text" 
                    placeholder="Developer Name"
                    value={devName}
                    onChange={(e) => setDevName(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white"
                  />
                  <textarea 
                    placeholder="Developer Description"
                    value={devDesc}
                    onChange={(e) => setDevDesc(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white h-24"
                  />
                  <input 
                    type="text" 
                    placeholder="Profile Image URL"
                    value={devImg}
                    onChange={(e) => setDevImg(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white"
                  />
                  <button 
                    onClick={updateConfig}
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-xl transition-all"
                  >
                    Save Developer Info
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="space-y-8">
            <h1 className="text-3xl font-display font-bold">User Management</h1>
            <div className="bg-slate-900 rounded-3xl border border-slate-800 overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-slate-800/50">
                  <tr>
                    <th className="px-6 py-4 text-sm font-bold uppercase tracking-wider text-slate-400">User</th>
                    <th className="px-6 py-4 text-sm font-bold uppercase tracking-wider text-slate-400">Email</th>
                    <th className="px-6 py-4 text-sm font-bold uppercase tracking-wider text-slate-400">Role</th>
                    <th className="px-6 py-4 text-sm font-bold uppercase tracking-wider text-slate-400">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {users.map(user => (
                    <tr key={user.uid} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-6 py-4 flex items-center gap-3">
                        <div className="w-10 h-10 bg-indigo-600/20 rounded-full flex items-center justify-center text-indigo-500">
                          <UserIcon size={20} />
                        </div>
                        <span className="font-bold">{user.displayName}</span>
                      </td>
                      <td className="px-6 py-4 text-slate-400">{user.email}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${user.role === 'admin' ? 'bg-purple-500/20 text-purple-400' : 'bg-slate-700 text-slate-300'}`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-500 text-sm">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
