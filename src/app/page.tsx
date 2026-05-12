"use client";

import { useState, useEffect } from "react";
import { SignInButton, UserButton, Show, useUser } from "@clerk/nextjs";
import { FileText, Loader2, Sparkles, Globe, Zap, Palette, Layout, Moon, Sun, X, Upload } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useLanguage } from "./context/LanguageContext";
import LanguageSwitcher from "../components/LanguageSwitcher";

const GithubIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.2c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>
);

export default function Home() {
  const [portfolios, setPortfolios] = useState<any[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [githubUsername, setGithubUsername] = useState("");
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [darkMode, setDarkMode] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user } = useUser();
  const router = useRouter();
  const { t, language, setLanguage } = useLanguage();

  useEffect(() => {
    const fetchPortfolios = async () => {
      try {
        const response = await fetch("/api/list-portfolios");
        const data = await response.json();
        if (data.portfolios) setPortfolios(data.portfolios);
      } catch (error) {
        console.error("Failed to fetch portfolios:", error);
      }
    };
    fetchPortfolios();
  }, []);

  useEffect(() => {
    const savedMode = localStorage.getItem("darkMode");
    if (savedMode !== null) {
      setDarkMode(savedMode === "true");
    }

    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  useEffect(() => {
    localStorage.setItem("darkMode", darkMode.toString());
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setIsGenerating(true);
      try {
        const formData = new FormData();
        formData.append("file", selectedFile);

        const response = await fetch("/api/parse-cv", {
          method: "POST",
          body: formData,
        });

        const data = await response.json();
        
        if (!response.ok) throw new Error(data.error || "Failed to parse CV");

        sessionStorage.setItem("portfolioData", JSON.stringify(data.data));
        sessionStorage.setItem("isAdmin", "true");
        const slug = data.data.name?.toLowerCase().replace(/ /g, '-') || "my-site";

        await fetch("/api/save-portfolio", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username: slug, data: data.data }),
        });

        router.push(`/${slug}`);
      } catch (error) {
        console.error("Error:", error);
        alert("Failed to parse CV. Check your API keys.");
        setIsGenerating(false);
      }
    }
  };

  const handleGithubSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!githubUsername) return;

    setIsGenerating(true);
    try {
      const response = await fetch("/api/parse-github", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: githubUsername }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to parse GitHub");

      sessionStorage.setItem("portfolioData", JSON.stringify(data.data));
      sessionStorage.setItem("isAdmin", "true");
      const slug = data.data.name?.toLowerCase().replace(/ /g, '-') || "my-site";

      await fetch("/api/save-portfolio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: slug, data: data.data }),
      });

      router.push(`/${slug}`);
    } catch (error) {
      console.error("Error:", error);
      alert("Failed to parse GitHub profile.");
      setIsGenerating(false);
    }
  };

  return (
    <main className={`min-h-screen transition-colors duration-500 font-sans selection:bg-indigo-500 selection:text-white ${darkMode ? 'dark' : ''} bg-[var(--m3-surface)]`}>
      
      {/* Clean Background */}
      <div className="fixed inset-0 z-0 pointer-events-none opacity-[0.03] dark:opacity-[0.07]" 
           style={{ backgroundImage: 'radial-gradient(circle, var(--m3-on-surface) 1px, transparent 1px)', backgroundSize: '32px 32px' }} />

      {/* Minimal Navbar */}
      <nav className="fixed top-0 left-0 w-full z-50 h-20 border-b border-[var(--m3-outline)] bg-[var(--m3-surface)]/80 backdrop-blur-md">
         <div className="max-w-6xl mx-auto px-6 h-full flex justify-between items-center">
            <Link href="/" className="flex items-center gap-2 group">
               <div className="w-8 h-8 bg-[var(--m3-on-surface)] text-[var(--m3-surface)] rounded-md flex items-center justify-center font-black text-sm">H</div>
               <span className="text-lg font-bold tracking-tight text-[var(--m3-on-surface)]">hakim.ai</span>
            </Link>
           
           <div className="flex items-center gap-6">
              <div className="hidden md:flex items-center gap-8 mr-4">
                  <Link href="#features" className="text-[10px] font-bold uppercase tracking-widest text-[var(--m3-on-surface-variant)] hover:text-[var(--m3-primary)] transition-colors">Features</Link>
                  <Link href="#showcase" className="text-[10px] font-bold uppercase tracking-widest text-[var(--m3-on-surface-variant)] hover:text-[var(--m3-primary)] transition-colors">Showcase</Link>
              </div>

              <div className="flex items-center gap-1.5 bg-[var(--m3-surface-variant)] p-1 rounded-full border border-[var(--m3-outline)]">
                 <LanguageSwitcher />
                 <button 
                   onClick={() => setDarkMode(!darkMode)}
                   className="p-1.5 rounded-full hover:bg-[var(--m3-surface)] transition-all text-[var(--m3-on-surface-variant)]"
                 >
                    {darkMode ? <Sun size={14} /> : <Moon size={14} />}
                 </button>
              </div>

              <Show when="signed-out">
                 <SignInButton mode="modal">
                    <button className="m3-button-filled h-10 px-6 text-xs uppercase tracking-widest">Sign In</button>
                 </SignInButton>
              </Show>
              <Show when="signed-in">
                 <div className="flex items-center gap-4">
                    <Link href="/edit" className="text-[10px] font-bold uppercase tracking-widest text-[var(--m3-primary)]">Dashboard</Link>
                    <UserButton afterSignOutUrl="/" />
                 </div>
              </Show>
           </div>
        </div>
      </nav>

      {/* Minimal Hero */}
      <section className="relative pt-48 pb-32 px-6 max-w-6xl mx-auto z-10">
         <div className="text-center space-y-12 max-w-4xl mx-auto">
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--m3-primary-container)] text-[var(--m3-primary)] text-[9px] font-bold uppercase tracking-widest"
            >
               <Sparkles size={12} /> {t('heroBadge')}
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-5xl sm:text-7xl md:text-8xl font-bold tracking-tight text-[var(--m3-on-surface)] leading-[1.05]"
            >
               {t('heroTitle1')} <br />
               <span className="opacity-40">{t('heroTitle2')}</span>
            </motion.h1>

            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-lg md:text-xl text-[var(--m3-on-surface-variant)] max-w-2xl mx-auto font-medium"
            >
               {t('heroSub')}
            </motion.p>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex flex-col items-center gap-6"
            >
               <div className="w-full max-w-xl relative group">
                  <form onSubmit={handleGithubSubmit} className="relative flex flex-col md:flex-row gap-3">
                     <div className="flex-1 relative">
                        <input 
                           value={githubUsername}
                           onChange={(e) => setGithubUsername(e.target.value)}
                           placeholder={t('githubPlaceholder')}
                           className="w-full h-14 pl-12 pr-4 rounded-2xl border border-[var(--m3-outline)] bg-[var(--m3-surface-variant)] focus:border-[var(--m3-primary)] focus:ring-4 focus:ring-indigo-500/5 outline-none transition-all text-sm font-medium"
                        />
                        <GithubIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--m3-on-surface-variant)] w-5 h-5 opacity-50" />
                     </div>
                     <button 
                       type="submit"
                       disabled={isGenerating}
                       className="h-14 px-10 rounded-2xl bg-[var(--m3-on-surface)] text-[var(--m3-surface)] font-bold text-xs uppercase tracking-widest hover:opacity-90 transition-all disabled:opacity-50"
                     >
                        {isGenerating ? <Loader2 size={18} className="animate-spin" /> : t('generateBtn')}
                     </button>
                  </form>
               </div>
               
               <div className="flex items-center gap-4 w-full max-w-xl">
                  <div className="h-px bg-[var(--m3-outline)] flex-1" />
                  <span className="text-[10px] font-bold text-[var(--m3-on-surface-variant)] uppercase tracking-widest">or</span>
                  <div className="h-px bg-[var(--m3-outline)] flex-1" />
               </div>

               <label className="flex items-center justify-center gap-3 h-14 px-10 rounded-2xl border border-[var(--m3-outline)] bg-transparent hover:bg-[var(--m3-surface-variant)] transition-all cursor-pointer group">
                  <Upload size={18} className="text-[var(--m3-on-surface-variant)] group-hover:text-[var(--m3-on-surface)]" />
                  <span className="text-xs font-bold text-[var(--m3-on-surface-variant)] group-hover:text-[var(--m3-on-surface)] uppercase tracking-widest">
                     {isGenerating ? t('analyzing') : t('uploadPdf')}
                  </span>
                  <input type="file" accept=".pdf" className="hidden" onChange={handleFileUpload} disabled={isGenerating} />
               </label>
            </motion.div>
         </div>
      </section>

      {/* Minimal Features */}
      <section id="features" className="max-w-6xl mx-auto px-6 py-32 border-t border-[var(--m3-outline)]">
         <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
               { icon: <Zap size={24} />, title: "Instant Polish", desc: "AI-driven professional narrative generation in seconds." },
               { icon: <Palette size={24} />, title: "Minimalist Style", desc: "Clean, focused designs that prioritize your work above all else." },
               { icon: <Globe size={24} />, title: "Global Reach", desc: "Your unique personal link, accessible from anywhere instantly." }
            ].map((feature, i) => (
               <div key={i} className="space-y-6">
                  <div className="w-12 h-12 rounded-xl bg-[var(--m3-surface-variant)] text-[var(--m3-on-surface)] flex items-center justify-center border border-[var(--m3-outline)]">
                     {feature.icon}
                  </div>
                  <div className="space-y-2">
                     <h3 className="text-xl font-bold tracking-tight">{feature.title}</h3>
                     <p className="text-sm font-medium text-[var(--m3-on-surface-variant)] leading-relaxed">{feature.desc}</p>
                  </div>
               </div>
            ))}
         </div>
      </section>

      {/* Minimal Showcase */}
      {portfolios.length > 0 && (
         <section id="showcase" className="max-w-6xl mx-auto px-6 py-32 border-t border-[var(--m3-outline)]">
            <div className="flex items-end justify-between mb-16">
               <h2 className="text-3xl font-bold tracking-tight">Recent Profiles</h2>
               <Link href="/explore" className="text-[10px] font-bold uppercase tracking-widest text-[var(--m3-primary)] border-b border-[var(--m3-primary)] pb-1">View All</Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
               {portfolios.map((port, i) => (
                  <Link 
                    key={i}
                    href={`/${port.slug}`}
                    className="group space-y-4"
                  >
                     <div className="aspect-square rounded-3xl overflow-hidden border border-[var(--m3-outline)] bg-[var(--m3-surface-variant)]">
                        {port.image ? (
                           <img src={port.image} alt={port.name} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" />
                        ) : (
                           <div className="w-full h-full flex items-center justify-center text-3xl font-bold text-[var(--m3-on-surface-variant)] opacity-20">
                              {port.name.charAt(0)}
                           </div>
                        )}
                     </div>
                     <div className="space-y-1">
                        <h3 className="font-bold text-[var(--m3-on-surface)] group-hover:text-[var(--m3-primary)] transition-colors">{port.name}</h3>
                        <p className="text-[10px] font-bold text-[var(--m3-on-surface-variant)] uppercase tracking-widest">{port.title}</p>
                     </div>
                  </Link>
               ))}
            </div>
         </section>
      )}

      {/* Clean Footer */}
      <footer className="max-w-6xl mx-auto px-6 py-20 border-t border-[var(--m3-outline)]">
         <div className="flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex items-center gap-2">
               <div className="w-6 h-6 bg-[var(--m3-on-surface)] text-[var(--m3-surface)] rounded flex items-center justify-center font-black text-[10px]">H</div>
               <span className="text-sm font-bold tracking-tight">hakim.ai</span>
            </div>
            <p className="text-[9px] font-bold uppercase tracking-[0.4em] opacity-40">© 2024 HAKIM PORTFOLIO ENGINE • BUILT WITH ❤️ BY HAKIM BOUZOURDAZ</p>
            <div className="flex gap-6">
               <Link href="#" className="text-[10px] font-bold uppercase tracking-widest opacity-40 hover:opacity-100 transition-opacity">Privacy</Link>
               <Link href="#" className="text-[10px] font-bold uppercase tracking-widest opacity-40 hover:opacity-100 transition-opacity">Terms</Link>
            </div>
         </div>
      </footer>

      {/* Simple Loading Overlay */}
      <AnimatePresence>
        {isGenerating && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-[var(--m3-surface)] flex flex-col items-center justify-center"
          >
             <div className="w-12 h-12 rounded-full border-2 border-[var(--m3-outline)] border-t-[var(--m3-on-surface)] animate-spin" />
             <p className="text-[10px] font-bold uppercase tracking-[0.3em] mt-8 text-[var(--m3-on-surface-variant)]">Processing Data</p>
          </motion.div>
        )}
      </AnimatePresence>

    </main>
  );
}
