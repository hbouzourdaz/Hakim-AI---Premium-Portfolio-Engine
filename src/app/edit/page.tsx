"use client";

import { useEffect, useState } from "react";
import { 
  FileText, Globe, Mail, Phone, MapPin, Plus, Trash, Layout, 
  User, ExternalLink, Save, 
  Image as ImageIcon, Briefcase, GraduationCap, Code, ArrowLeft,
  ChevronRight, Pencil, Sparkles, Moon, Sun, CheckCircle2, Check, Loader2,
  MessageSquare, Send, X, BarChart3, Share2, Link as LinkIcon
} from "lucide-react";
import { useUser, UserButton, Show } from "@clerk/nextjs";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "../context/LanguageContext";
import LanguageSwitcher from "../../components/LanguageSwitcher";

export default function AdvancedDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [data, setData] = useState<any>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [showLiveModal, setShowLiveModal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showAIChat, setShowAIChat] = useState(false);
  const [aiInput, setAIInput] = useState("");
  const [newSkill, setNewSkill] = useState("");
  const [isAILoading, setIsAILoading] = useState(false);
  const [aiMessages, setAIMessages] = useState<any[]>([]);
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  const [toast, setToast] = useState<{ message: string, type: 'success' | 'error' | 'info' } | null>(null);
  const router = useRouter();
  const { t, language } = useLanguage();

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const { user, isLoaded } = useUser();

  useEffect(() => {
    const savedMode = localStorage.getItem("darkMode");
    if (savedMode !== null) {
      setDarkMode(savedMode === "true");
    }

    const fetchData = async () => {
      if (!isLoaded || !user) return;
      
      try {
        const response = await fetch(`/api/get-portfolio-by-user/${user.id}`);
        if (response.ok) {
          const result = await response.json();
          setData(result);
        } else {
          const storedData = sessionStorage.getItem("portfolioData");
          if (storedData) {
            setData(JSON.parse(storedData));
          } else {
            router.push("/");
          }
        }
      } catch (err) {
        console.error("Fetch error:", err);
      }
    };

    fetchData();
  }, [user, isLoaded, router]);

  useEffect(() => {
    localStorage.setItem("darkMode", darkMode.toString());
    setData((prev: any) => prev ? { ...prev, darkMode } : prev);
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const handleAIAssist = async (manualPrompt?: string) => {
    const promptToUse = manualPrompt || aiInput;
    if (!promptToUse.trim()) return;
    
    const userMsg = { role: 'user', content: promptToUse };
    setAIMessages(prev => [...prev, userMsg]);
    setAIInput("");
    setIsAILoading(true);

    try {
       const response = await fetch("/api/ai-assist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt: promptToUse, currentData: data })
       });

       const result = await response.json();
       if (result.error) throw new Error(result.error);

       setData(result.data);
       showToast("AI has updated your portfolio!", "success");
       setAIMessages(prev => [...prev, { role: 'ai', content: "Done! I've updated your portfolio. Check the fields!" }]);
    } catch (err: any) {
       showToast(err.message, "error");
       setAIMessages(prev => [...prev, { role: 'ai', content: `Error: ${err.message}` }]);
    } finally {
       setIsAILoading(false);
    }
  };

  const handlePublish = async () => {
    setIsSaving(true);
    try {
      const response = await fetch("/api/save-portfolio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: data.slug || data.name.toLowerCase().replace(/ /g, '-'), data })
      });
      if (response.ok) {
        showToast("Portfolio saved successfully!", "success");
        sessionStorage.setItem("portfolioData", JSON.stringify(data));
        setShowLiveModal(true);
      } else {
        showToast("Failed to save portfolio.", "error");
      }
    } catch (error) {
      showToast("Connection error while saving.", "error");
      console.error("Save failed:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const addItem = (field: string, template: any) => {
    setData({ ...data, [field]: [...(data[field] || []), template] });
  };

  const removeItem = (field: string, index: number) => {
    const newList = [...data[field]];
    newList.splice(index, 1);
    setData({ ...data, [field]: newList });
  };

  const updateItem = (field: string, index: number, key: string, value: any) => {
    const newList = [...data[field]];
    newList[index] = { ...newList[index], [key]: value };
    setData({ ...data, [field]: newList });
  };

  if (!data) return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
       <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const tabs = [
    { id: "overview", label: t('overview'), icon: BarChart3 },
    { id: "basic", label: t('profile'), icon: User },
    { id: "experience", label: t('experience'), icon: Briefcase },
    { id: "projects", label: t('projects'), icon: Code },
    { id: "education", label: t('education'), icon: GraduationCap },
    { id: "skills", label: t('skills'), icon: Layout },
    { id: "socials", label: t('links'), icon: Globe },
  ];

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.4 } }
  };

  return (
    <div className={`min-h-screen transition-colors duration-500 ${darkMode ? 'dark bg-[#050505] text-white' : 'bg-gray-50 text-black'}`}>
      
      {/* Sidebar Navigation */}
      <aside className="fixed left-0 top-0 h-full w-72 border-r border-[var(--m3-outline)] glass z-40 hidden lg:flex flex-col">
         <div className="p-10 flex-1 overflow-y-auto">
            <Link href="/" className="flex items-center gap-3 mb-12 group">
               <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[var(--m3-primary)] to-[#6366f1] text-white flex items-center justify-center font-black text-xl shadow-lg shadow-indigo-500/20 transition-transform group-hover:scale-110">H</div>
               <div className="flex flex-col">
                  <span className="font-black tracking-tight text-lg text-[var(--m3-on-surface)]">hakim.dash</span>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--m3-primary)] opacity-80">Pro Studio</span>
               </div>
            </Link>

            <nav className="space-y-2">
               {tabs.map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-4 px-5 py-3.5 rounded-2xl text-sm font-bold transition-all duration-300 ${activeTab === tab.id ? 'bg-[var(--m3-primary)] text-white shadow-lg shadow-indigo-500/25 scale-[1.02]' : 'text-[var(--m3-on-surface-variant)] hover:bg-[var(--m3-surface-variant)] hover:text-[var(--m3-on-surface)]'}`}
                  >
                     <tab.icon size={20} className={activeTab === tab.id ? 'text-white' : 'text-[var(--m3-primary)]'} />
                     {tab.label}
                  </button>
               ))}
            </nav>
         </div>

          <div className="p-10 border-t border-[var(--m3-outline)]">
            <button 
              onClick={() => setDarkMode(!darkMode)}
              className="w-full flex items-center justify-between px-6 py-4 rounded-2xl text-xs font-black uppercase tracking-widest transition-all bg-[var(--m3-surface-variant)] text-[var(--m3-on-surface)] hover:bg-[var(--m3-outline)] border border-[var(--m3-outline)]"
            >
               <span className="flex items-center gap-3">
                  {darkMode ? <Sun size={18} className="text-amber-400" /> : <Moon size={18} className="text-indigo-600" />}
                  {darkMode ? t('lightMode') : t('darkMode')}
               </span>
               <div className={`w-8 h-4 rounded-full relative transition-colors ${darkMode ? 'bg-indigo-600' : 'bg-slate-300'}`}>
                  <div className={`absolute top-1 w-2 h-2 rounded-full bg-white transition-all ${darkMode ? 'right-1' : 'left-1'}`} />
               </div>
            </button>
         </div>
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 w-full border-t border-[var(--m3-outline-variant)] z-[100] lg:hidden flex items-center justify-around p-2 bg-[var(--m3-surface-container)]/95 backdrop-blur-xl">
         {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center gap-1 p-2 rounded-2xl transition-all ${activeTab === tab.id ? 'text-[var(--m3-primary)] bg-[var(--m3-primary-container)]/30' : 'text-[var(--m3-on-surface-variant)]'}`}
            >
               <tab.icon size={20} />
               <span className="text-[8px] font-bold uppercase tracking-widest">{tab.label}</span>
            </button>
         ))}
      </nav>

      {/* Main Content Area */}
      <main className="lg:pl-72 min-h-screen flex flex-col pb-24 lg:pb-0">
          
          {/* Top Header */}
          <header className="sticky top-0 z-30 glass border-b border-[var(--m3-outline)] px-8 md:px-12 h-24 flex items-center justify-between">
            <div className="flex items-center gap-6">
               <Link href="/" className="p-3 rounded-2xl bg-[var(--m3-surface-variant)] hover:bg-[var(--m3-outline)] text-[var(--m3-on-surface-variant)] transition-all border border-[var(--m3-outline)]"><ArrowLeft size={20} /></Link>
               <div className="flex flex-col">
                  <h2 className="text-xs font-black uppercase tracking-[0.3em] text-[var(--m3-primary)] mb-1">{tabs.find(t => t.id === activeTab)?.label}</h2>
                  <p className="text-[10px] font-bold text-[var(--m3-on-surface-variant)] opacity-60">Portfolio / Dashboard / {tabs.find(t => t.id === activeTab)?.label}</p>
               </div>
            </div>

            <div className="flex items-center gap-4">
               <div className="hidden sm:flex items-center gap-3 bg-[var(--m3-surface-variant)] p-1.5 rounded-2xl border border-[var(--m3-outline)]">
                  <LanguageSwitcher />
               </div>
               <div className="w-px h-8 bg-[var(--m3-outline)] hidden sm:block mx-2" />
               <Show when="signed-in"><div className="p-1 rounded-full border-2 border-[var(--m3-primary)]/20 hover:border-[var(--m3-primary)]/50 transition-colors"><UserButton afterSignOutUrl="/" /></div></Show>
               <Link 
                 href={`/${data.slug || data.name.toLowerCase().replace(/ /g, '-')}`}
                 className="m3-button-outlined hidden md:flex items-center gap-2 group"
               >
                  <ExternalLink size={16} className="group-hover:rotate-12 transition-transform" /> {t('viewLive')}
               </Link>
               <button 
                 onClick={handlePublish}
                 disabled={isSaving}
                 className="m3-button-filled flex items-center gap-3 shadow-xl"
               >
                  {isSaving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                  <span className="uppercase tracking-widest text-[10px] font-black">{isSaving ? t('saving') : t('publish')}</span>
               </button>
            </div>
          </header>

          <div className="p-6 md:p-10 max-w-6xl mx-auto w-full">
            <AnimatePresence mode="wait">
               {/* Overview Tab */}
               {activeTab === "overview" && (
                  <motion.div key="overview" variants={itemVariants} initial="hidden" animate="visible" exit="hidden" className="space-y-8">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="m3-card group">
                           <div className="flex justify-between items-start mb-6">
                              <div className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"><BarChart3 size={24} /></div>
                              <span className="text-[10px] font-black text-green-600 bg-green-500/10 px-2 py-1 rounded-lg">+12%</span>
                           </div>
                           <p className="text-xs font-black uppercase tracking-widest text-[var(--m3-on-surface-variant)] mb-1">Portfolio Visits</p>
                           <h3 className="text-4xl font-black tracking-tight text-[var(--m3-on-surface)] group-hover:scale-105 transition-transform origin-left">1.2k</h3>
                        </div>
                        <div className="m3-card group">
                           <div className="flex justify-between items-start mb-6">
                              <div className="p-3 rounded-2xl bg-[var(--m3-surface-variant)] text-[var(--m3-primary)]"><CheckCircle2 size={24} /></div>
                              <span className="text-[10px] font-bold text-[var(--m3-primary)] bg-[var(--m3-primary-container)] px-2 py-1 rounded-lg">High</span>
                           </div>
                           <p className="text-xs font-bold uppercase tracking-widest text-[var(--m3-on-surface-variant)] mb-1">Profile Strength</p>
                           <h3 className="text-4xl font-bold tracking-tight text-[var(--m3-on-surface)] mb-4 group-hover:scale-105 transition-transform origin-left">92%</h3>
                           <div className="w-full h-1 bg-[var(--m3-outline)] rounded-full overflow-hidden">
                              <div className="h-full bg-[var(--m3-primary)]" style={{ width: '92%' }} />
                           </div>
                        </div>
                        <div className="m3-card bg-[var(--m3-on-surface)] text-[var(--m3-surface)] border-none relative overflow-hidden group">
                           <div className="relative z-10">
                              <div className="p-3 rounded-2xl bg-[var(--m3-surface)]/10 text-[var(--m3-surface)] w-fit mb-6"><Sparkles size={24} /></div>
                              <p className="text-xs font-bold uppercase tracking-widest opacity-70 mb-1">AI Co-pilot</p>
                              <h3 className="text-4xl font-bold tracking-tight mb-2">Active</h3>
                              <p className="text-[10px] font-bold opacity-60 uppercase tracking-widest">Enhanced by Gemini</p>
                           </div>
                           <div className="absolute -right-4 -bottom-4 w-32 h-32 bg-white/5 rounded-full blur-3xl group-hover:bg-white/10 transition-colors" />
                        </div>
                     </div>

                     <div className="m3-card p-10 md:p-16 relative overflow-hidden">
                        <div className="flex flex-col md:flex-row items-center justify-between gap-12 relative z-10">
                           <div className="flex-1 space-y-6 text-center md:text-left">
                              <h3 className="text-4xl md:text-5xl font-black tracking-tight leading-tight">Welcome back,<br /><span className="text-[var(--m3-primary)]">{data.name.split(' ')[0]}!</span></h3>
                              <p className="text-[var(--m3-on-surface-variant)] font-bold text-lg leading-relaxed max-w-xl opacity-80">Your professional identity is evolving. Use our AI tools to stay ahead of the curve.</p>
                           </div>
                           <div className="flex items-center gap-4">
                              <button onClick={() => setShowAIChat(true)} className="m3-button-filled px-10 py-5 text-lg group">
                                 <Sparkles size={24} className="group-hover:rotate-12 transition-transform" /> Launch AI Co-pilot
                              </button>
                           </div>
                        </div>
                        <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--m3-primary)]/5 rounded-full blur-[100px]" />
                     </div>
                  </motion.div>
               )}

                {activeTab === "basic" && (
                  <motion.div key="basic" variants={itemVariants} initial="hidden" animate="visible" exit="hidden" className="grid grid-cols-1 md:grid-cols-2 gap-10">
                     <div className="m3-card space-y-8">
                        <div className="space-y-3">
                           <label className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--m3-primary)] ml-1">Full Identity</label>
                           <input value={data.name || ""} onChange={(e) => setData({...data, name: e.target.value})} className="w-full px-6 py-4 rounded-2xl bg-[var(--m3-surface-variant)] border border-[var(--m3-outline)] focus:border-[var(--m3-primary)] focus:ring-4 focus:ring-[var(--m3-primary)]/10 outline-none text-sm font-bold transition-all" />
                        </div>
                        <div className="space-y-3">
                           <label className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--m3-primary)] ml-1">Professional Title</label>
                           <input value={data.title || ""} onChange={(e) => setData({...data, title: e.target.value})} className="w-full px-6 py-4 rounded-2xl bg-[var(--m3-surface-variant)] border border-[var(--m3-outline)] focus:border-[var(--m3-primary)] focus:ring-4 focus:ring-[var(--m3-primary)]/10 outline-none text-sm font-bold transition-all" />
                        </div>
                        <div className="space-y-3">
                           <label className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--m3-primary)] ml-1">Current Base</label>
                           <input value={data.location || ""} onChange={(e) => setData({...data, location: e.target.value})} className="w-full px-6 py-4 rounded-2xl bg-[var(--m3-surface-variant)] border border-[var(--m3-outline)] focus:border-[var(--m3-primary)] focus:ring-4 focus:ring-[var(--m3-primary)]/10 outline-none text-sm font-bold transition-all" />
                        </div>
                        <div className="space-y-3">
                           <label className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--m3-primary)] ml-1">Direct Contact</label>
                           <input value={data.email || ""} onChange={(e) => setData({...data, email: e.target.value})} className="w-full px-6 py-4 rounded-2xl bg-[var(--m3-surface-variant)] border border-[var(--m3-outline)] focus:border-[var(--m3-primary)] focus:ring-4 focus:ring-[var(--m3-primary)]/10 outline-none text-sm font-bold transition-all" />
                        </div>
                     </div>
                     <div className="space-y-10">
                        <div className="m3-card">
                           <label className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--m3-primary)] ml-1 mb-6 block">Visual Presence</label>
                           <div className="flex items-center gap-8">
                              <div className="relative group shrink-0">
                                 <div className="w-28 h-28 rounded-[32px] overflow-hidden border-2 border-[var(--m3-outline)] shadow-xl group-hover:border-[var(--m3-primary)] transition-all">
                                    {data.image ? <img src={data.image} alt="Profile" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" /> : <div className="w-full h-full bg-[var(--m3-surface-variant)] flex items-center justify-center text-[var(--m3-on-surface-variant)] font-black text-xs">AVATAR</div>}
                                 </div>
                                 <label className="absolute inset-0 flex items-center justify-center bg-indigo-600/60 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer rounded-[32px]">
                                    <ImageIcon className="text-white" size={28} />
                                    <input type="file" accept="image/*" className="hidden" onChange={(e: any) => {
                                       const file = e.target.files[0];
                                       if (file) {
                                          const reader = new FileReader();
                                          reader.onloadend = () => setData({...data, image: reader.result});
                                          reader.readAsDataURL(file);
                                       }
                                    }} />
                                 </label>
                              </div>
                              <div className="flex-1 space-y-2">
                                 <p className="text-[10px] font-bold text-[var(--m3-on-surface-variant)] mb-2 opacity-60 uppercase tracking-widest">Image URL Or Upload</p>
                                 <input value={data.image || ""} onChange={(e) => setData({...data, image: e.target.value})} placeholder="https://..." className="w-full px-5 py-3 rounded-xl bg-[var(--m3-surface-variant)] border border-[var(--m3-outline)] text-xs font-bold outline-none focus:border-[var(--m3-primary)] transition-all" />
                              </div>
                           </div>
                        </div>
                        <div className="m3-card flex-1">
                           <label className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--m3-primary)] ml-1 mb-6 block">Professional Story (Bio)</label>
                           <textarea value={data.bio || ""} onChange={(e) => setData({...data, bio: e.target.value})} rows={10} className="w-full px-6 py-5 rounded-[24px] bg-[var(--m3-surface-variant)] border border-[var(--m3-outline)] focus:border-[var(--m3-primary)] focus:ring-4 focus:ring-[var(--m3-primary)]/10 outline-none text-sm font-bold leading-relaxed resize-none transition-all" />
                        </div>
                     </div>
                  </motion.div>
               )}

                {activeTab === "experience" && (
                  <motion.div key="experience" variants={itemVariants} initial="hidden" animate="visible" exit="hidden" className="space-y-8">
                     <div className="flex justify-between items-center px-6">
                        <div className="flex flex-col">
                           <h3 className="text-3xl font-black">Work History</h3>
                        </div>
                        <button onClick={() => addItem("experience", { company: "Company Name", role: "Your Role", period: "2024 - Present", description: "What did you achieve?" })} className="px-4 py-2 border border-[var(--m3-outline)] rounded-lg text-xs font-bold uppercase tracking-widest">
                           + Add Role
                        </button>
                     </div>
                     <div className="grid grid-cols-1 gap-8">
                        {data.experience?.map((exp: any, i: number) => (
                           <div key={i} className="m3-card relative group hover:border-[var(--m3-primary)]/50 transition-all">
                              <button onClick={() => removeItem("experience", i)} className="absolute top-6 right-6 p-2.5 rounded-xl bg-red-500/5 text-red-500 hover:bg-red-500 hover:text-white opacity-0 group-hover:opacity-100 transition-all shadow-sm"><Trash size={18} /></button>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                 <div className="space-y-6">
                                    <div className="space-y-2">
                                       <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--m3-primary)] opacity-70">Role / Position</p>
                                       <input value={exp.role || ""} onChange={(e) => updateItem("experience", i, "role", e.target.value)} placeholder="Role Name" className="w-full bg-transparent text-2xl font-black outline-none border-b-2 border-transparent focus:border-[var(--m3-primary)] py-1 transition-all" />
                                    </div>
                                    <div className="space-y-2">
                                       <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--m3-on-surface-variant)] opacity-70">Organization</p>
                                       <input value={exp.company || ""} onChange={(e) => updateItem("experience", i, "company", e.target.value)} placeholder="Company Name" className="w-full bg-transparent text-sm font-black text-[var(--m3-primary)] outline-none border-b border-transparent focus:border-[var(--m3-primary)] py-1 transition-all" />
                                    </div>
                                 </div>
                                 <div className="flex md:justify-end">
                                    <div className="space-y-2 w-full md:w-fit">
                                       <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--m3-on-surface-variant)] opacity-70 md:text-right">Time Period</p>
                                       <input value={exp.period || ""} onChange={(e) => updateItem("experience", i, "period", e.target.value)} placeholder="Period (e.g. 2020 - 2023)" className="bg-[var(--m3-surface-variant)] px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] text-[var(--m3-on-surface-variant)] h-fit border border-[var(--m3-outline)] outline-none focus:border-[var(--m3-primary)] transition-all w-full text-center" />
                                    </div>
                                 </div>
                                 <div className="col-span-1 md:col-span-2 space-y-2">
                                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--m3-on-surface-variant)] opacity-70">Key Achievements</p>
                                    <textarea value={exp.description || ""} onChange={(e) => updateItem("experience", i, "description", e.target.value)} placeholder="What did you achieve?" rows={5} className="w-full bg-[var(--m3-surface-variant)] text-sm font-bold leading-relaxed outline-none border border-[var(--m3-outline)] focus:border-[var(--m3-primary)] focus:ring-4 focus:ring-[var(--m3-primary)]/5 rounded-[24px] p-6 resize-none transition-all" />
                                 </div>
                              </div>
                           </div>
                        ))}
                     </div>
                  </motion.div>
               )}

                {activeTab === "projects" && (
                  <motion.div key="projects" variants={itemVariants} initial="hidden" animate="visible" exit="hidden" className="space-y-8">
                     <div className="flex justify-between items-center px-6">
                        <div className="flex flex-col">
                           <h3 className="text-3xl font-black tracking-tight">Showcase</h3>
                           <p className="text-xs font-bold text-[var(--m3-on-surface-variant)] opacity-60 uppercase tracking-widest">Featured Projects</p>
                        </div>
                        <button onClick={() => addItem("projects", { name: "Project Name", description: "Short description...", tech: ["React", "Next.js"], live: "", github: "" })} className="m3-button-outlined flex items-center gap-2 border-dashed">
                           <Plus size={18} /> New Project
                        </button>
                     </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {data.projects?.map((proj: any, i: number) => (
                           <div key={i} className="m3-card relative group h-full flex flex-col hover:border-[var(--m3-primary)]/50 transition-all">
                              <button onClick={() => removeItem("projects", i)} className="absolute top-6 right-6 p-2.5 rounded-xl bg-red-500/5 text-red-500 hover:bg-red-500 hover:text-white opacity-0 group-hover:opacity-100 transition-all shadow-sm"><Trash size={18} /></button>
                              <div className="space-y-6 flex-1">
                                 <div className="space-y-2">
                                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--m3-primary)] opacity-70">Project Title</p>
                                    <input value={proj.name || ""} onChange={(e) => updateItem("projects", i, "name", e.target.value)} placeholder="Project Name" className="w-full bg-transparent text-2xl font-black outline-none border-b-2 border-transparent focus:border-[var(--m3-primary)] py-1 transition-all" />
                                 </div>
                                 <div className="space-y-2">
                                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--m3-on-surface-variant)] opacity-70">Concept / Mission</p>
                                    <textarea value={proj.description || ""} onChange={(e) => updateItem("projects", i, "description", e.target.value)} placeholder="What did you build?" rows={3} className="w-full bg-transparent text-sm font-bold leading-relaxed outline-none border-b border-transparent focus:border-[var(--m3-primary)] resize-none py-1 transition-all" />
                                 </div>
                                 <div className="space-y-3">
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--m3-primary)] opacity-70">Technology Stack</label>
                                    <div className="flex flex-wrap gap-2">
                                       <input value={proj.tech?.join(", ") || ""} onChange={(e) => updateItem("projects", i, "tech", e.target.value.split(",").map(s => s.trim()))} placeholder="React, Tailwind, Node.js" className="w-full bg-[var(--m3-surface-variant)] border border-[var(--m3-outline)] rounded-xl px-4 py-2.5 text-xs font-black uppercase tracking-widest text-[var(--m3-on-surface)] outline-none focus:border-[var(--m3-primary)] transition-all" />
                                    </div>
                                 </div>
                                 <div className="grid grid-cols-2 gap-4 pt-4 border-t border-[var(--m3-outline)]">
                                    <div className="flex items-center gap-3 text-xs font-black text-[var(--m3-on-surface-variant)]">
                                       <GithubIcon className="text-[var(--m3-primary)]" /> <input value={proj.github || ""} onChange={(e) => updateItem("projects", i, "github", e.target.value)} placeholder="Source" className="bg-transparent w-full outline-none focus:text-[var(--m3-on-surface)] transition-colors" />
                                    </div>
                                    <div className="flex items-center gap-3 text-xs font-black text-[var(--m3-on-surface-variant)]">
                                       <Globe size={16} className="text-[var(--m3-primary)]" /> <input value={proj.live || ""} onChange={(e) => updateItem("projects", i, "live", e.target.value)} placeholder="Preview" className="bg-transparent w-full outline-none focus:text-[var(--m3-on-surface)] transition-colors" />
                                    </div>
                                 </div>
                              </div>
                           </div>
                        ))}
                     </div>
                  </motion.div>
               )}

                {activeTab === "education" && (
                  <motion.div key="education" variants={itemVariants} initial="hidden" animate="visible" exit="hidden" className="space-y-8">
                     <div className="flex justify-between items-center px-6">
                        <div className="flex flex-col">
                           <h3 className="text-3xl font-black tracking-tight">Academic Journey</h3>
                           <p className="text-xs font-bold text-[var(--m3-on-surface-variant)] opacity-60 uppercase tracking-widest">Education & Certificates</p>
                        </div>
                        <button onClick={() => addItem("education", { institution: "University", degree: "Your Degree", period: "2018 - 2022" })} className="m3-button-outlined flex items-center gap-2 border-dashed">
                           <Plus size={18} /> Add Degree
                        </button>
                     </div>
                     <div className="grid grid-cols-1 gap-8">
                        {data.education?.map((edu: any, i: number) => (
                           <div key={i} className="m3-card relative group hover:border-[var(--m3-primary)]/50 transition-all">
                              <button onClick={() => removeItem("education", i)} className="absolute top-6 right-6 p-2.5 rounded-xl bg-red-500/5 text-red-500 hover:bg-red-500 hover:text-white opacity-0 group-hover:opacity-100 transition-all shadow-sm"><Trash size={18} /></button>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                                 <div className="space-y-6">
                                    <div className="space-y-2">
                                       <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--m3-primary)] opacity-70">Institution</p>
                                       <input value={edu.institution || ""} onChange={(e) => updateItem("education", i, "institution", e.target.value)} placeholder="University Name" className="w-full bg-transparent text-2xl font-black outline-none border-b-2 border-transparent focus:border-[var(--m3-primary)] py-1 transition-all" />
                                    </div>
                                    <div className="space-y-2">
                                       <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--m3-on-surface-variant)] opacity-70">Field of Study</p>
                                       <input value={edu.degree || ""} onChange={(e) => updateItem("education", i, "degree", e.target.value)} placeholder="Degree / Certificate" className="w-full bg-transparent text-sm font-black text-[var(--m3-primary)] outline-none border-b border-transparent focus:border-[var(--m3-primary)] py-1 transition-all" />
                                    </div>
                                 </div>
                                 <div className="flex md:justify-end">
                                    <div className="space-y-2 w-full md:w-fit">
                                       <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--m3-on-surface-variant)] opacity-70 md:text-right">Duration</p>
                                       <input value={edu.period || ""} onChange={(e) => updateItem("education", i, "period", e.target.value)} placeholder="Duration" className="bg-[var(--m3-surface-variant)] px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] text-[var(--m3-on-surface-variant)] outline-none border border-[var(--m3-outline)] focus:border-[var(--m3-primary)] transition-all w-full text-center" />
                                    </div>
                                 </div>
                              </div>
                           </div>
                        ))}
                     </div>
                  </motion.div>
               )}

               {/* Skills Tab */}
                {activeTab === "skills" && (
                  <motion.div key="skills" variants={itemVariants} initial="hidden" animate="visible" exit="hidden" className="space-y-8">
                     <div className="m3-card overflow-hidden relative">
                        <div className="flex flex-col mb-8">
                           <h3 className="text-3xl font-black tracking-tight">Expertise Stack</h3>
                           <p className="text-xs font-bold text-[var(--m3-on-surface-variant)] opacity-60 uppercase tracking-widest">Technologies & Skills</p>
                        </div>
                        <div className="space-y-6">
                           <textarea 
                             value={data.skills?.join(", ") || ""} 
                             onChange={(e) => setData({...data, skills: e.target.value.split(",").map(s => s.trim())})}
                             placeholder="TypeScript, React, Node.js, AWS..."
                             className="w-full p-8 rounded-[32px] border border-[var(--m3-outline)] bg-[var(--m3-surface-variant)] text-xl font-black focus:ring-4 focus:ring-[var(--m3-primary)]/10 focus:border-[var(--m3-primary)] outline-none min-h-[300px] leading-loose transition-all uppercase tracking-widest"
                           />
                           <div className="p-6 rounded-2xl bg-indigo-500/5 border border-indigo-500/10 flex items-center gap-4">
                              <Sparkles className="text-[var(--m3-primary)]" />
                              <p className="text-sm font-bold text-[var(--m3-primary)]">Pro Tip: AI will automatically categorize these skills for your public portfolio.</p>
                           </div>
                        </div>
                        <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--m3-primary)]/5 rounded-full blur-3xl" />
                     </div>
                  </motion.div>
               )}

                {activeTab === "socials" && (
                  <motion.div key="socials" variants={itemVariants} initial="hidden" animate="visible" exit="hidden" className="space-y-8">
                     <div className="m3-card relative overflow-hidden">
                        <div className="flex flex-col mb-10">
                           <h3 className="text-3xl font-black tracking-tight">Digital Presence</h3>
                           <p className="text-xs font-bold text-[var(--m3-on-surface-variant)] opacity-60 uppercase tracking-widest">Global Connections</p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                           <div className="space-y-3">
                              <label className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.2em] text-[var(--m3-primary)] ml-1"><GithubIcon className="text-[var(--m3-primary)]" /> GitHub URL</label>
                              <input value={data.social_links?.github || ""} onChange={(e) => setData({...data, social_links: {...data.social_links, github: e.target.value}})} placeholder="https://github.com/yourprofile" className="w-full px-6 py-4 rounded-2xl bg-[var(--m3-surface-variant)] border border-[var(--m3-outline)] focus:border-[var(--m3-primary)] focus:ring-4 focus:ring-[var(--m3-primary)]/10 outline-none text-xs font-black transition-all" />
                           </div>
                           <div className="space-y-3">
                              <label className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.2em] text-[var(--m3-primary)] ml-1"><LinkedinIcon className="text-[var(--m3-primary)]" /> LinkedIn URL</label>
                              <input value={data.social_links?.linkedin || ""} onChange={(e) => setData({...data, social_links: {...data.social_links, linkedin: e.target.value}})} placeholder="https://linkedin.com/in/yourprofile" className="w-full px-6 py-4 rounded-2xl bg-[var(--m3-surface-variant)] border border-[var(--m3-outline)] focus:border-[var(--m3-primary)] focus:ring-4 focus:ring-[var(--m3-primary)]/10 outline-none text-xs font-black transition-all" />
                           </div>
                           <div className="space-y-3">
                              <label className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.2em] text-[var(--m3-primary)] ml-1"><XIcon className="w-4 h-4 text-[var(--m3-primary)]" /> Twitter / X</label>
                              <input value={data.social_links?.twitter || ""} onChange={(e) => setData({...data, social_links: {...data.social_links, twitter: e.target.value}})} placeholder="https://x.com/yourprofile" className="w-full px-6 py-4 rounded-2xl bg-[var(--m3-surface-variant)] border border-[var(--m3-outline)] focus:border-[var(--m3-primary)] focus:ring-4 focus:ring-[var(--m3-primary)]/10 outline-none text-xs font-black transition-all" />
                           </div>
                           <div className="space-y-3">
                              <label className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.2em] text-[var(--m3-primary)] ml-1"><Globe size={18} className="text-[var(--m3-primary)]" /> Personal Website</label>
                              <input value={data.social_links?.website || ""} onChange={(e) => setData({...data, social_links: {...data.social_links, website: e.target.value}})} placeholder="https://yourwebsite.com" className="w-full px-6 py-4 rounded-2xl bg-[var(--m3-surface-variant)] border border-[var(--m3-outline)] focus:border-[var(--m3-primary)] focus:ring-4 focus:ring-[var(--m3-primary)]/10 outline-none text-xs font-black transition-all" />
                           </div>
                        </div>
                        <div className="absolute -bottom-8 -right-8 w-48 h-48 bg-pink-500/5 rounded-full blur-3xl" />
                     </div>
                  </motion.div>
               )}
            </AnimatePresence>
             <footer className="mt-20 pt-10 border-t border-[var(--m3-outline)] text-center pb-10">
                <p className="text-[10px] font-bold uppercase tracking-[0.4em] opacity-30">
                   Built with ❤️ by Hakim BOUZOURDAZ
                </p>
             </footer>
          </div>
      </main>

      {/* Floating AI Button */}
      <button 
        onClick={() => setShowAIChat(true)}
        className="fixed bottom-28 lg:bottom-12 right-8 lg:right-12 w-20 h-20 rounded-[32px] bg-gradient-to-br from-[var(--m3-primary)] to-[#6366f1] text-white shadow-2xl shadow-indigo-500/40 flex items-center justify-center hover:scale-110 active:scale-95 transition-all z-50 group border-4 border-white dark:border-[var(--m3-surface)]"
      >
         <Sparkles size={32} className="group-hover:rotate-12 transition-transform" />
         <div className="absolute -top-2 -right-2 w-6 h-6 bg-pink-500 rounded-full flex items-center justify-center border-2 border-white dark:border-[var(--m3-surface)] animate-bounce">
            <div className="w-2 h-2 bg-white rounded-full" />
         </div>
      </button>

      {/* AI Chat Drawer */}
      <AnimatePresence>
         {showAIChat && (
            <>
               <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowAIChat(false)} className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[150]" />
               <motion.div initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} className="fixed top-0 right-0 h-full w-full max-w-md shadow-2xl z-[160] flex flex-col glass border-l border-[var(--m3-outline)]">
                  <div className="p-8 border-b border-[var(--m3-outline)] flex items-center justify-between">
                     <div className="flex items-center gap-5">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[var(--m3-primary)] to-[#6366f1] flex items-center justify-center shadow-lg shadow-indigo-500/20"><Sparkles size={28} className="text-white" /></div>
                        <div>
                           <h3 className="text-xl font-black">{t('aiCopilot')}</h3>
                           <div className="flex items-center gap-2">
                              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                              <p className="text-[10px] font-bold text-[var(--m3-on-surface-variant)] uppercase tracking-widest opacity-60">System Online</p>
                           </div>
                        </div>
                     </div>
                     <button onClick={() => setShowAIChat(false)} className="p-3 rounded-2xl hover:bg-[var(--m3-surface-variant)] border border-transparent hover:border-[var(--m3-outline)] transition-all"><X size={28} /></button>
                  </div>
                  <div className="flex-1 overflow-y-auto p-8 space-y-8 scrollbar-hide bg-transparent">
                     {aiMessages.length === 0 && (
                        <div className="h-full flex flex-col items-center justify-center text-center opacity-40 space-y-4">
                           <MessageSquare size={48} />
                           <p className="text-sm font-bold uppercase tracking-widest">Ask me to write your bio<br />or list your skills</p>
                        </div>
                     )}
                     {aiMessages.map((msg, i) => (
                        <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                           <div className={`max-w-[85%] p-5 rounded-3xl text-sm font-bold leading-relaxed shadow-sm ${msg.role === 'user' ? 'bg-[var(--m3-primary)] text-white rounded-tr-none' : 'bg-[var(--m3-surface-variant)] text-[var(--m3-on-surface)] rounded-tl-none border border-[var(--m3-outline)]'}`}>{msg.content}</div>
                        </div>
                     ))}
                     {isAILoading && <div className="p-5 rounded-3xl bg-[var(--m3-surface-variant)] w-fit animate-pulse border border-[var(--m3-outline)]"><Loader2 size={24} className="animate-spin text-[var(--m3-primary)]" /></div>}
                  </div>
                  <div className="p-8 border-t border-[var(--m3-outline)]">
                     <div className="flex items-center p-2 rounded-[24px] border border-[var(--m3-outline)] bg-[var(--m3-surface)] focus-within:border-[var(--m3-primary)] focus-within:ring-4 ring-[var(--m3-primary)]/10 transition-all shadow-inner">
                        <input value={aiInput} onChange={(e) => setAIInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleAIAssist()} placeholder={t('aiPlaceholder')} className="flex-1 bg-transparent border-none outline-none px-6 text-sm font-bold" />
                        <button onClick={() => handleAIAssist()} disabled={isAILoading} className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[var(--m3-primary)] to-[#6366f1] text-white flex items-center justify-center hover:shadow-lg disabled:opacity-50 transition-all shadow-indigo-500/20"><Send size={24} /></button>
                     </div>
                  </div>
               </motion.div>
            </>
         )}
      </AnimatePresence>

      {/* Success Dialog */}
      <AnimatePresence>
         {showLiveModal && (
            <div className="fixed inset-0 flex items-center justify-center z-[200] p-6">
               <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={() => setShowLiveModal(false)} />
               <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="relative w-full max-w-lg p-12 rounded-[48px] text-center glass border border-[var(--m3-outline)] shadow-2xl">
                  <div className="w-28 h-28 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-10 relative">
                     <CheckCircle2 size={56} className="text-green-500" />
                     <div className="absolute inset-0 rounded-full border-2 border-green-500/20 animate-ping" />
                  </div>
                  <h3 className="text-4xl font-black tracking-tight mb-4">You're Live!</h3>
                  <p className="text-sm text-[var(--m3-on-surface-variant)] font-bold mb-10 leading-relaxed opacity-70 uppercase tracking-widest">Your professional portfolio is now globally accessible.</p>
                  
                  <div className="p-6 rounded-[32px] bg-[var(--m3-surface-variant)] border border-[var(--m3-outline)] mb-10 flex items-center justify-between gap-6 shadow-inner">
                     <span className="text-xs font-black text-[var(--m3-primary)] truncate uppercase tracking-widest">{`localhost:3000/${data.slug || data.name.toLowerCase().replace(/ /g, '-')}`}</span>
                     <button 
                       onClick={() => {
                          navigator.clipboard.writeText(`http://localhost:3000/${data.slug || data.name.toLowerCase().replace(/ /g, '-')}`);
                          setCopied(true);
                          showToast("Link Copied!", "success");
                          setTimeout(() => setCopied(false), 2000);
                       }}
                       className={`flex items-center gap-2 px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all shadow-md ${copied ? 'bg-green-600 text-white' : 'm3-button-tonal'}`}
                     >
                        {copied ? <Check size={14} /> : <Share2 size={14} />}
                        {copied ? "Copied" : "Copy Link"}
                     </button>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-4">
                     <Link href={`/${data.slug || data.name.toLowerCase().replace(/ /g, '-')}`} className="flex-1 m3-button-filled flex items-center justify-center gap-3 py-5">
                        Launch <ChevronRight size={18} />
                     </Link>
                     <button onClick={() => setShowLiveModal(false)} className="flex-1 m3-button-outlined py-5">Dismiss</button>
                  </div>
               </motion.div>
            </div>
         )}
      </AnimatePresence>

      {/* Toast Notification */}
      <AnimatePresence>
         {toast && (
            <motion.div 
               initial={{ y: 100, opacity: 0, scale: 0.9 }}
               animate={{ y: 0, opacity: 1, scale: 1 }}
               exit={{ y: 100, opacity: 0, scale: 0.9 }}
               className={`fixed bottom-12 left-1/2 -translate-x-1/2 px-8 py-5 rounded-[24px] shadow-2xl z-[300] flex items-center gap-5 min-w-[350px] border glass ${
                 toast.type === 'success' ? 'border-green-500/20' : 
                 toast.type === 'error' ? 'border-red-500/20' : 'border-indigo-500/20'
               }`}
            >
               <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-lg ${
                  toast.type === 'success' ? 'bg-green-500 text-white' : 
                  toast.type === 'error' ? 'bg-red-500 text-white' : 'bg-indigo-600 text-white'
               }`}>
                  {toast.type === 'success' ? <Check size={24} /> : (toast.type === 'error' ? <X size={24} /> : <MessageSquare size={24} />)}
               </div>
               <div className="flex-1">
                  <p className="text-sm font-black tracking-tight uppercase tracking-[0.1em]">{toast.message}</p>
                  <p className="text-[10px] font-bold opacity-50 uppercase tracking-widest">System Notification</p>
               </div>
               <button onClick={() => setToast(null)} className="p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-xl transition-all"><X size={20} /></button>
            </motion.div>
         )}
      </AnimatePresence>


    </div>
  );
}

function GithubIcon({ className, style }: { className?: string, style?: any }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} style={style}><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.2c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>
  );
}

function LinkedinIcon({ className, style }: { className?: string, style?: any }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} style={style}><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg>
  );
}

function XIcon({ className, style }: { className?: string, style?: any }) {
  return (
    <svg className={className} style={style} viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
  );
}
