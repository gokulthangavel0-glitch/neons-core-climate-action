/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Globe, 
  Thermometer, 
  Wind, 
  Droplets, 
  Zap, 
  ShieldAlert, 
  TrendingUp, 
  Info,
  LogOut,
  LogIn,
  User as UserIcon,
  ChevronRight,
  Activity
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie
} from 'recharts';
import ReactMarkdown from 'react-markdown';
import { cn } from './lib/utils';
import { auth, signInWithPopup, googleProvider, signOut, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, type User, db, setDoc, doc, serverTimestamp } from './firebase';
import { getClimateData, getClimateInsights } from './services/gemini';
import { GoogleGenAI, type GenerateContentResponse } from "@google/genai";
import { Mail, Lock, User as UserIconAlt } from 'lucide-react';

// --- Types ---
interface Message {
  role: 'user' | 'model';
  text: string;
}

// --- Auth Page Component ---
const AuthPage = ({ onGoogleLogin }: { onGoogleLogin: any }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    
    setLoading(true);
    setError('');
    
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
    } catch (err: any) {
      console.error("Auth error:", err);
      switch (err.code) {
        case 'auth/operation-not-allowed':
          setError('Email/Password provider is not enabled in Firebase Console.');
          break;
        case 'auth/invalid-credential':
          setError('Invalid email or password. If you are new, click "Initialize Identity" below.');
          break;
        case 'auth/user-not-found':
          setError('No identity found with this email.');
          break;
        case 'auth/wrong-password':
          setError('Invalid authorization credentials.');
          break;
        case 'auth/email-already-in-use':
          setError('This email is already linked to an identity. Try logging in instead.');
          break;
        case 'auth/weak-password':
          setError('Password must be at least 6 characters.');
          break;
        case 'auth/invalid-email':
          setError('Invalid email format.');
          break;
        default:
          setError(err.message || 'An unknown authorization error occurred.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden">
      <CyberBackground />
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="neon-card w-full max-w-md relative z-10 glass-morphism border-neon-cyan/30"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-neon-cyan rounded-2xl mx-auto flex items-center justify-center shadow-[0_0_20px_rgba(0,243,255,0.5)] mb-4">
            <Activity className="text-dark-bg w-10 h-10" />
          </div>
          <h1 className="text-3xl font-black tracking-tighter neon-text">NEONS CORE</h1>
          <p className="text-xs text-white/40 uppercase tracking-[0.3em]">Uplink Authorization</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] uppercase text-white/40 font-bold tracking-widest ml-1">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
              <input 
                type="email" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:border-neon-cyan/50 transition-all text-sm"
                placeholder="name@example.com"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] uppercase text-white/40 font-bold tracking-widest ml-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
              <input 
                type="password" 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:border-neon-cyan/50 transition-all text-sm"
                placeholder="••••••••"
              />
            </div>
          </div>

          {error && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-neon-red/10 border border-neon-red/30 p-3 rounded-lg"
            >
              <p className="text-neon-red text-[10px] font-bold uppercase text-center leading-tight">{error}</p>
            </motion.div>
          )}

          <button 
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-neon-cyan text-dark-bg font-black rounded-xl hover:shadow-[0_0_20px_rgba(0,243,255,0.6)] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading && <div className="w-4 h-4 border-2 border-dark-bg/20 border-t-dark-bg rounded-full animate-spin" />}
            {loading ? 'PROCESSING...' : (isLogin ? 'AUTHORIZE UPLINK' : 'CREATE CORE IDENTITY')}
          </button>
        </form>

        <div className="relative my-8">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/10"></div></div>
          <div className="relative flex justify-center text-[10px] uppercase font-bold tracking-widest">
            <span className="bg-dark-card px-4 text-white/20">or connect via</span>
          </div>
        </div>

        <button 
          onClick={onGoogleLogin}
          disabled={loading}
          className="w-full py-4 border border-white/10 hover:border-neon-pink/50 hover:text-neon-pink font-black rounded-xl transition-all flex items-center justify-center gap-3 group disabled:opacity-50"
        >
          <Globe className="w-5 h-5 group-hover:animate-spin" />
          GOOGLE CORE SYNC
        </button>

        <p className="text-center mt-8 text-[10px] text-white/40 font-bold uppercase tracking-widest">
          {isLogin ? "New to the core?" : "Already have an identity?"}
          <button 
            onClick={() => setIsLogin(!isLogin)}
            className="ml-2 text-neon-cyan hover:underline"
          >
            {isLogin ? "Initialize Identity" : "Authorize Uplink"}
          </button>
        </p>

        <div className="mt-12 pt-6 border-t border-white/5 text-center">
          <p className="text-[8px] uppercase font-black tracking-[0.4em] text-white/10">
            Created by <span className="text-neon-cyan/50">GOKUL T</span>, <span className="text-neon-pink/50">HARINNETHRAN S R M</span>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

// --- Chatbot Component ---
const ClimateChat = () => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: 'Greetings. I am the NEONS CORE Climate Analyst. How can I assist your climate action today?' }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsTyping(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const chat = ai.chats.create({
        model: "gemini-3.1-flash-lite-preview",
        config: {
          systemInstruction: "You are the NEONS CORE Climate Analyst, a highly advanced AI dedicated to climate science and action. Your tone is professional, urgent yet hopeful, and tech-forward. You provide accurate data on greenhouse gases, sea levels, and carbon footprints. Encourage users to take measurable actions. Keep responses concise and impactful.",
        },
      });

      // Simple history conversion for the SDK
      const response = await chat.sendMessage({ message: userMsg });
      const text = response.text || "I apologize, I encountered a data sync error.";
      
      setMessages(prev => [...prev, { role: 'model', text }]);
    } catch (error) {
      console.error("Chat error:", error);
      setMessages(prev => [...prev, { role: 'model', text: "Error connecting to Neons Core uplink." }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="neon-card flex flex-col h-[500px] border-neon-cyan/30">
      <div className="flex items-center gap-2 mb-4 border-b border-white/10 pb-4">
        <div className="w-2 h-2 rounded-full bg-neon-cyan animate-pulse" />
        <h3 className="font-bold text-neon-cyan uppercase tracking-widest text-xs">AI Analyst Uplink</h3>
      </div>
      
      <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2 custom-scrollbar">
        {messages.map((msg, i) => (
          <div key={i} className={cn(
            "max-w-[85%] p-3 rounded-xl text-sm leading-relaxed",
            msg.role === 'user' 
              ? "ml-auto bg-neon-cyan/10 border border-neon-cyan/20 text-white" 
              : "mr-auto bg-white/5 border border-white/10 text-white/80"
          )}>
            <ReactMarkdown>{msg.text}</ReactMarkdown>
          </div>
        ))}
        {isTyping && (
          <div className="mr-auto bg-white/5 border border-white/10 p-3 rounded-xl">
            <div className="flex gap-1">
              <div className="w-1.5 h-1.5 bg-neon-cyan rounded-full animate-bounce" />
              <div className="w-1.5 h-1.5 bg-neon-cyan rounded-full animate-bounce [animation-delay:0.2s]" />
              <div className="w-1.5 h-1.5 bg-neon-cyan rounded-full animate-bounce [animation-delay:0.4s]" />
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-2">
        <input 
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask about climate data..."
          className="flex-1 bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-neon-cyan/50 transition-colors"
        />
        <button 
          onClick={handleSend}
          disabled={isTyping}
          className="p-2 bg-neon-cyan text-dark-bg rounded-lg hover:shadow-[0_0_10px_rgba(0,243,255,0.5)] transition-all disabled:opacity-50"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

// --- Types ---
interface ClimateData {
  ghg: Array<{ name: string; value: number; unit: string; description: string }>;
  emissions: Array<{ year: number; value: number; unit: string }>;
  seaLevel: { value: number; unit: string; rate: string; totalRiseSince1880: string; description: string };
  ozone: { status: string; value: number; unit: string; holeSize: string; recoveryStatus: string; description: string };
}

// --- Cyber Background Component ---
const CyberBackground = () => {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    const columns = Math.floor(width / 20);
    const drops: number[] = Array(columns).fill(1);
    const chars = "0123456789";

    const draw = () => {
      ctx.fillStyle = 'rgba(10, 10, 10, 0.05)';
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = '#00f3ff';
      ctx.font = '15px monospace';

      for (let i = 0; i < drops.length; i++) {
        const text = chars[Math.floor(Math.random() * chars.length)];
        ctx.fillText(text, i * 20, drops[i] * 20);

        if (drops[i] * 20 > height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i]++;
      }
    };

    const interval = setInterval(draw, 33);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);
    return () => {
      clearInterval(interval);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <canvas 
      ref={canvasRef} 
      className="fixed inset-0 pointer-events-none opacity-20 z-0"
    />
  );
};

// --- Components ---

const StatCard = ({ title, value, unit, icon: Icon, color, description }: any) => (
  <motion.div 
    whileHover={{ y: -5 }}
    className="neon-card group"
  >
    <div className="flex justify-between items-start mb-4">
      <div className={cn("p-3 rounded-lg bg-opacity-10", color.replace('text-', 'bg-'))}>
        <Icon className={cn("w-6 h-6", color)} />
      </div>
      <div className="text-xs font-mono text-white/40 uppercase tracking-widest">Live Data</div>
    </div>
    <div className="space-y-1">
      <h3 className="text-white/60 text-sm font-medium">{title}</h3>
      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-bold tracking-tight">{value}</span>
        <span className="text-sm text-white/40 font-mono">{unit}</span>
      </div>
      {description && <p className="text-xs text-white/30 mt-2 line-clamp-2">{description}</p>}
    </div>
  </motion.div>
);

const SectionHeader = ({ title, subtitle }: { title: string; subtitle?: string }) => (
  <div className="mb-8">
    <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
      <span className="w-2 h-8 bg-neon-cyan rounded-full inline-block" />
      {title}
    </h2>
    {subtitle && <p className="text-white/40 mt-1 ml-4">{subtitle}</p>}
  </div>
);

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [climateData, setClimateData] = useState<ClimateData | null>(null);
  const [activeInsight, setActiveInsight] = useState<string | null>(null);
  const [insightLoading, setInsightLoading] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        await setDoc(doc(db, 'users', u.uid), {
          uid: u.uid,
          email: u.email,
          displayName: u.displayName,
          photoURL: u.photoURL,
          lastSeen: serverTimestamp()
        }, { merge: true });
      }
      setLoading(false);
    });

    const fetchData = async () => {
      const data = await getClimateData();
      if (data) setClimateData(data);
    };

    fetchData();
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    if (loginLoading) return;
    setLoginLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error: any) {
      if (error.code !== 'auth/cancelled-popup-request' && error.code !== 'auth/popup-closed-by-user') {
        console.error("Login failed", error);
      }
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => signOut(auth);

  const fetchInsight = async (topic: string) => {
    setInsightLoading(true);
    const insight = await getClimateInsights(topic);
    setActiveInsight(insight);
    setInsightLoading(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark-bg">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-neon-cyan/20 border-t-neon-cyan rounded-full animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Globe className="w-6 h-6 text-neon-cyan animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthPage onGoogleLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen pb-20 relative overflow-hidden">
      <CyberBackground />
      {/* Navigation */}
      <nav className="sticky top-0 z-50 glass-morphism px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-neon-cyan rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(0,243,255,0.5)]">
            <Activity className="text-dark-bg w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tighter neon-text">NEONS CORE</h1>
            <p className="text-[10px] text-white/40 uppercase tracking-[0.2em]">Climate Action Hub</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-medium">{user.displayName}</p>
                <p className="text-[10px] text-white/40">{user.email}</p>
              </div>
              {user.photoURL ? (
                <img src={user.photoURL} className="w-10 h-10 rounded-full border border-neon-cyan/30" alt="Avatar" referrerPolicy="no-referrer" />
              ) : (
                <div className="w-10 h-10 rounded-full border border-neon-cyan/30 bg-white/5 flex items-center justify-center">
                  <UserIconAlt className="w-5 h-5 text-white/20" />
                </div>
              )}
              <button onClick={handleLogout} className="p-2 hover:text-neon-red transition-colors">
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          ) : null}
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 pt-12 space-y-16">
        {/* Hero Section */}
        <section className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neon-cyan/10 border border-neon-cyan/30 text-neon-cyan text-xs font-bold"
            >
              <TrendingUp className="w-3 h-3" />
              REAL-TIME CLIMATE MONITORING
            </motion.div>
            <h2 className="text-5xl lg:text-7xl font-black tracking-tighter leading-none">
              THE EARTH <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-neon-cyan to-neon-pink">IS BREATHING</span>
            </h2>
            <p className="text-lg text-white/60 max-w-xl leading-relaxed">
              Neons Core provides a high-fidelity window into our planet's vital signs. 
              From greenhouse gas concentrations to rising sea levels, monitor the metrics that define our future.
            </p>
            <div className="flex flex-wrap gap-4">
              <button 
                onClick={() => fetchInsight('Greenhouse Gases')}
                className="px-8 py-4 bg-white text-dark-bg font-black rounded-xl hover:bg-neon-cyan transition-colors"
              >
                EXPLORE DATA
              </button>
              <button className="px-8 py-4 border border-white/20 font-black rounded-xl hover:border-white transition-colors">
                TAKE ACTION
              </button>
            </div>
          </div>

          <div className="relative aspect-square lg:aspect-video rounded-3xl overflow-hidden neon-border">
            <div className="absolute inset-0 bg-gradient-to-br from-neon-cyan/20 to-neon-pink/20 mix-blend-overlay" />
            <img 
              src="https://picsum.photos/seed/climate/1200/800" 
              className="w-full h-full object-cover opacity-50" 
              alt="Climate"
              referrerPolicy="no-referrer"
            />
            <div className="absolute bottom-8 left-8 right-8 glass-morphism p-6 rounded-2xl">
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-xs text-white/40 uppercase tracking-widest mb-1">Global Temp Anomaly</p>
                  <p className="text-3xl font-bold">+1.2°C</p>
                </div>
                <div className="h-12 w-32">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={[{v:1}, {v:1.2}, {v:1.1}, {v:1.3}, {v:1.2}]}>
                      <Line type="monotone" dataKey="v" stroke="#00f3ff" strokeWidth={3} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Stats Grid */}
        <section>
          <SectionHeader title="Vital Signs" subtitle="Current atmospheric and oceanic metrics" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {climateData?.ghg?.map((gas, i) => (
              <StatCard 
                key={i}
                title={gas.name}
                value={gas.value}
                unit={gas.unit}
                icon={Wind}
                color="text-neon-green"
                description={gas.description}
              />
            ))}
            <StatCard 
              title="Sea Level Rise"
              value={climateData?.seaLevel?.value || '---'}
              unit={climateData?.seaLevel?.unit || ''}
              icon={Droplets}
              color="text-neon-cyan"
              description={`Rate: ${climateData?.seaLevel?.rate || 'N/A'}. Total since 1880: ${climateData?.seaLevel?.totalRiseSince1880 || 'N/A'}`}
            />
            <StatCard 
              title="Ozone Layer"
              value={climateData?.ozone?.value || '---'}
              unit={climateData?.ozone?.unit || ''}
              icon={ShieldAlert}
              color="text-neon-pink"
              description={`${climateData?.ozone?.status}. Hole: ${climateData?.ozone?.holeSize}. Recovery: ${climateData?.ozone?.recoveryStatus}`}
            />
          </div>
        </section>

        {/* Charts Section */}
        <section className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 neon-card">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-xl font-bold">Carbon Emissions Trend</h3>
              <div className="flex gap-2">
                <span className="flex items-center gap-1 text-[10px] text-white/40">
                  <span className="w-2 h-2 rounded-full bg-neon-cyan" /> CO2 Gt
                </span>
              </div>
            </div>
            <div className="h-[400px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={climateData?.emissions || []}>
                  <defs>
                    <linearGradient id="colorEmissions" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00f3ff" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#00f3ff" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                  <XAxis 
                    dataKey="year" 
                    stroke="#ffffff40" 
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={false} 
                  />
                  <YAxis 
                    stroke="#ffffff40" 
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={false} 
                    tickFormatter={(v) => `${v}Gt`}
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#151515', border: '1px solid #ffffff20', borderRadius: '12px' }}
                    itemStyle={{ color: '#00f3ff' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="value" 
                    stroke="#00f3ff" 
                    strokeWidth={4}
                    fillOpacity={1} 
                    fill="url(#colorEmissions)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-8">
            <div className="neon-card">
              <h3 className="text-xl font-bold mb-6">Carbon Footprint Ratio</h3>
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Energy', value: 73 },
                        { name: 'Agriculture', value: 18 },
                        { name: 'Industry', value: 5 },
                        { name: 'Waste', value: 4 },
                      ]}
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      <Cell fill="#00f3ff" />
                      <Cell fill="#ff00ff" />
                      <Cell fill="#39ff14" />
                      <Cell fill="#fff01f" />
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-4">
                {[
                  { label: 'Energy', color: 'bg-neon-cyan' },
                  { label: 'Agri', color: 'bg-neon-pink' },
                  { label: 'Industry', color: 'bg-neon-green' },
                  { label: 'Waste', color: 'bg-neon-yellow' },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className={cn("w-2 h-2 rounded-full", item.color)} />
                    <span className="text-[10px] text-white/60 uppercase tracking-wider">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="neon-card bg-neon-cyan/5 border-neon-cyan/20">
              <div className="flex items-center gap-3 mb-4">
                <Info className="text-neon-cyan w-5 h-5" />
                <h4 className="font-bold">Quick Insight</h4>
              </div>
              <p className="text-sm text-white/60 leading-relaxed">
                Global carbon emissions reached a record high in 2023. We must reduce emissions by 45% by 2030 to limit warming to 1.5°C.
              </p>
              <button 
                onClick={() => fetchInsight('Carbon Footprint Reduction')}
                className="mt-4 text-xs font-bold text-neon-cyan flex items-center gap-1 hover:gap-2 transition-all"
              >
                LEARN MORE <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </section>

        {/* Insight Modal/Section */}
        <AnimatePresence>
          {activeInsight && (
            <motion.section 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="neon-card border-neon-pink/30"
            >
              <div className="flex justify-between items-center mb-8">
                <SectionHeader title="Deep Insights" subtitle="AI-generated climate analysis" />
                <button 
                  onClick={() => setActiveInsight(null)}
                  className="p-2 hover:bg-white/10 rounded-full transition-colors"
                >
                  <ShieldAlert className="w-6 h-6 rotate-45" />
                </button>
              </div>
              <div className="prose prose-invert max-w-none">
                <ReactMarkdown>{activeInsight}</ReactMarkdown>
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* Live Map & Chat Section */}
        <section className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <SectionHeader title="Global Climate Map" subtitle="Real-time environmental monitoring via Google Maps" />
            <div className="neon-card p-0 overflow-hidden h-[500px] relative">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d158858.14736600446!2d-0.1015987!3d51.5286416!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e0!3m2!1sen!2suk!4v1625000000000!5m2!1sen!2suk"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="grayscale invert opacity-80 hover:opacity-100 transition-opacity duration-500"
              />
              <div className="absolute top-4 right-4 glass-morphism p-3 rounded-lg pointer-events-none">
                <p className="text-[10px] font-mono text-neon-cyan animate-pulse">LIVE SATELLITE FEED ACTIVE</p>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col">
            <SectionHeader title="AI Analyst" subtitle="Interactive climate intelligence" />
            <ClimateChat />
          </div>
        </section>

        {/* Detailed Climate Info Section */}
        <section className="grid md:grid-cols-2 gap-8">
          <div className="neon-card border-neon-cyan/20">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Droplets className="text-neon-cyan" /> Sea Level Rise Details
            </h3>
            <div className="space-y-4 text-sm text-white/60 leading-relaxed">
              <p>{climateData?.seaLevel?.description}</p>
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10">
                <div>
                  <p className="text-[10px] uppercase text-white/40">Current Rate</p>
                  <p className="text-lg font-bold text-neon-cyan">{climateData?.seaLevel?.rate}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase text-white/40">Total Rise (1880)</p>
                  <p className="text-lg font-bold text-neon-cyan">{climateData?.seaLevel?.totalRiseSince1880}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="neon-card border-neon-pink/20">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <ShieldAlert className="text-neon-pink" /> Ozone Layer Status
            </h3>
            <div className="space-y-4 text-sm text-white/60 leading-relaxed">
              <p>{climateData?.ozone?.description}</p>
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10">
                <div>
                  <p className="text-[10px] uppercase text-white/40">Hole Size</p>
                  <p className="text-lg font-bold text-neon-pink">{climateData?.ozone?.holeSize}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase text-white/40">Recovery Status</p>
                  <p className="text-lg font-bold text-neon-pink">{climateData?.ozone?.recoveryStatus}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Footer Info */}
        <section className="grid md:grid-cols-3 gap-12 pt-12 border-t border-white/10">
          <div className="space-y-4">
            <h4 className="font-bold text-neon-cyan">Greenhouse Gases</h4>
            <p className="text-sm text-white/40">
              Carbon dioxide (CO2), methane (CH4), and nitrous oxide (N2O) are the primary drivers of global warming, trapping heat in our atmosphere.
            </p>
          </div>
          <div className="space-y-4">
            <h4 className="font-bold text-neon-pink">Sea Level Rise</h4>
            <p className="text-sm text-white/40">
              Thermal expansion and melting ice sheets are causing sea levels to rise at an accelerating rate, threatening coastal communities worldwide.
            </p>
          </div>
          <div className="space-y-4">
            <h4 className="font-bold text-neon-green">Ozone Recovery</h4>
            <p className="text-sm text-white/40">
              The ozone layer is slowly recovering thanks to international cooperation, but monitoring remains critical to protect life from UV radiation.
            </p>
          </div>
        </section>
      </main>

      {/* Credits Footer */}
      <footer className="max-w-7xl mx-auto px-6 py-12 border-t border-white/5 text-center">
        <p className="text-[10px] uppercase font-black tracking-[0.5em] text-white/20">
          Created by <span className="text-neon-cyan">GOKUL T</span>, <span className="text-neon-pink">HARINNETHRAN S R M</span>
        </p>
      </footer>

      {/* Action Bar */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 glass-morphism px-8 py-4 rounded-2xl flex items-center gap-8 shadow-2xl border-neon-cyan/20">
        <button className="flex flex-col items-center gap-1 group">
          <Globe className="w-5 h-5 text-white/40 group-hover:text-neon-cyan transition-colors" />
          <span className="text-[10px] uppercase font-bold tracking-tighter">Global</span>
        </button>
        <button className="flex flex-col items-center gap-1 group">
          <Thermometer className="w-5 h-5 text-white/40 group-hover:text-neon-pink transition-colors" />
          <span className="text-[10px] uppercase font-bold tracking-tighter">Temp</span>
        </button>
        <div className="w-px h-8 bg-white/10" />
        <button className="flex flex-col items-center gap-1 group">
          <Wind className="w-5 h-5 text-white/40 group-hover:text-neon-green transition-colors" />
          <span className="text-[10px] uppercase font-bold tracking-tighter">Air</span>
        </button>
        <button className="flex flex-col items-center gap-1 group">
          <Droplets className="w-5 h-5 text-white/40 group-hover:text-neon-cyan transition-colors" />
          <span className="text-[10px] uppercase font-bold tracking-tighter">Sea</span>
        </button>
      </div>

      {insightLoading && (
        <div className="fixed inset-0 bg-dark-bg/80 backdrop-blur-sm z-[100] flex items-center justify-center">
          <div className="text-center space-y-4">
            <div className="w-12 h-12 border-4 border-neon-pink/20 border-t-neon-pink rounded-full animate-spin mx-auto" />
            <p className="text-neon-pink font-mono animate-pulse">ANALYZING CLIMATE DATA...</p>
          </div>
        </div>
      )}
    </div>
  );
}
