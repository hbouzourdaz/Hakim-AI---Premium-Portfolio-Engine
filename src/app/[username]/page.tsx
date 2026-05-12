"use client";

import { useEffect, useState, use, useRef } from "react";
import { FileText, Mail, ArrowLeft, ExternalLink, Moon, Sun, MapPin, Share2, Check, Briefcase, Code, Sparkles, GraduationCap, User } from "lucide-react";
import Link from "next/link";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { useLanguage } from "../context/LanguageContext";
import LanguageSwitcher from "../../components/LanguageSwitcher";

// Custom SVG Icons
const Github = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.2c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>
);

const Linkedin = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg>
);

const XIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
);

// Dynamic Theme Utilities
const getAverageColor = (imageUrl: string): Promise<{r: number, g: number, b: number} | null> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.src = imageUrl;
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) return resolve(null);
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      try {
        const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        let r = 0, g = 0, b = 0, count = 0;
        for (let i = 0; i < data.length; i += 4) {
          if (data[i+3] < 128) continue;
          r += data[i]; g += data[i+1]; b += data[i+2];
          count++;
        }
        if (count === 0) return resolve(null);
        resolve({ r: Math.floor(r / count), g: Math.floor(g / count), b: Math.floor(b / count) });
      } catch (e) { resolve(null); }
    };
    img.onerror = () => resolve(null);
  });
};

const rgbToHsl = (r: number, g: number, b: number) => {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return { h: h * 360, s: s * 100, l: l * 100 };
};

const hslToHex = (h: number, s: number, l: number) => {
  l /= 100;
  const a = s * Math.min(l, 1 - l) / 100;
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
};

export default function PremiumPortfolio({ params }: { params: Promise<{ username: string }> }) {
  const { username } = use(params);
  const [data, setData] = useState<any>(null);
  const [originalData, setOriginalData] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [loading, setLoading] = useState(true);
  const [isTranslating, setIsTranslating] = useState(false);
  const [copied, setCopied] = useState(false);
  const { t, language, dir } = useLanguage();
  
  // Custom Cursor
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);

  // Parallax Scroll (using window scroll instead of ref to prevent hydration issues)
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 500], [0, 150]);
  const opacity = useTransform(scrollY, [0, 300], [1, 0]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => setMousePos({ x: e.clientX, y: e.clientY });
    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('a') || target.closest('button')) setIsHovering(true);
      else setIsHovering(false);
    };
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseover", handleMouseOver);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseover", handleMouseOver);
    };
  }, []);

  useEffect(() => {
    const savedMode = localStorage.getItem("darkMode");
    if (savedMode !== null) setDarkMode(savedMode === "true");
  }, []);

  useEffect(() => {
    localStorage.setItem("darkMode", darkMode.toString());
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const applyTheme = async (imageUrl: string) => {
    const color = await getAverageColor(imageUrl);
    if (!color) return;
    const { h, s } = rgbToHsl(color.r, color.g, color.b);
    if (s < 10) return; // Skip if too grayscale

    const root = document.documentElement;
    if (darkMode) {
      root.style.setProperty('--m3-primary', hslToHex(h, s, 75));
      root.style.setProperty('--m3-on-primary', hslToHex(h, s, 20));
      root.style.setProperty('--m3-primary-container', hslToHex(h, s, 30));
      root.style.setProperty('--m3-on-primary-container', hslToHex(h, s, 90));
      root.style.setProperty('--m3-secondary-container', hslToHex(h, s * 0.4, 25));
    } else {
      root.style.setProperty('--m3-primary', hslToHex(h, s, 45));
      root.style.setProperty('--m3-on-primary', '#FFFFFF');
      root.style.setProperty('--m3-primary-container', hslToHex(h, s, 90));
      root.style.setProperty('--m3-on-primary-container', hslToHex(h, s, 10));
      root.style.setProperty('--m3-secondary-container', hslToHex(h, s * 0.4, 85));
    }
  };

  useEffect(() => {
    if (data?.image) applyTheme(data.image);
  }, [data?.image, darkMode]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const storedData = sessionStorage.getItem("portfolioData");
      const adminFlag = sessionStorage.getItem("isAdmin") === "true";
      setIsAdmin(adminFlag);

      let currentData = null;
      if (storedData) {
        try {
          const parsed = JSON.parse(storedData);
          const currentSlug = parsed.slug || parsed.name?.toLowerCase().replace(/ /g, '-');
          if (currentSlug === username) {
            currentData = parsed;
          }
        } catch (e) { }
      }

      if (!currentData) {
        try {
          const response = await fetch(`/api/get-portfolio/${username}`);
          if (response.ok) currentData = await response.json();
        } catch (error) { }
      }

      if (currentData) {
        setData(currentData);
        setOriginalData(currentData);
        if (localStorage.getItem("darkMode") === null && currentData.darkMode !== undefined) {
          setDarkMode(currentData.darkMode);
        }
      } else {
        setData({
          name: username.split('-').map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' '),
          title: "Portfolio Not Found",
          bio: "This portfolio hasn't been published yet or the link is incorrect.",
          skills: [], experience: [], education: [], social_links: {}
        });
      }
      setLoading(false);
    };

    fetchData();
  }, [username]);

  // Handle AI Translation when Language Changes
  useEffect(() => {
    if (!originalData) return;

    if (language === 'en') {
      setData(originalData);
      return;
    }

    const translateData = async () => {
      setIsTranslating(true);
      try {
        const response = await fetch('/api/translate-content', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ data: originalData, targetLanguage: language })
        });
        
        if (response.ok) {
          const translatedData = await response.json();
          setData(translatedData);
        }
      } catch (e) {
        console.error("Translation failed", e);
      } finally {
        setIsTranslating(false);
      }
    };

    translateData();
  }, [language, originalData]);

  if (loading || isTranslating) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--m3-surface)]">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }} className="w-10 h-10 border-4 border-[var(--m3-primary-container)] border-t-[var(--m3-primary)] rounded-full" />
      </div>
    );
  }

  if (!data) return null;

  return (
    <main className={`min-h-screen transition-colors duration-500 font-sans selection:bg-indigo-500 selection:text-white ${darkMode ? 'dark' : ''} bg-[var(--m3-surface)]`}>
      
      {/* Clean Background Pattern */}
      <div className="fixed inset-0 z-0 pointer-events-none opacity-[0.02] dark:opacity-[0.05]" 
           style={{ backgroundImage: 'radial-gradient(circle, var(--m3-on-surface) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      
      {/* Minimal Navigation */}
      <nav className="fixed top-0 left-0 w-full z-50 bg-[var(--m3-surface)]/80 backdrop-blur-md border-b border-[var(--m3-outline)] h-16">
        <div className="max-w-5xl mx-auto px-6 h-full flex justify-between items-center">
           <Link href="/" className="flex items-center gap-2 group">
              <div className="w-6 h-6 rounded bg-[var(--m3-on-surface)] text-[var(--m3-surface)] flex items-center justify-center font-black text-xs">H</div>
              <span className="font-bold tracking-tight text-[var(--m3-on-surface)] text-sm uppercase">hakim.ai</span>
           </Link>
           <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5 bg-[var(--m3-surface-variant)] p-1 rounded-full border border-[var(--m3-outline)]">
                 <LanguageSwitcher />
                 <button onClick={() => setDarkMode(!darkMode)} className="p-1.5 rounded-full hover:bg-[var(--m3-surface)] text-[var(--m3-on-surface-variant)] transition-all">
                    {darkMode ? <Sun size={14} /> : <Moon size={14} />}
                 </button>
              </div>
              {isAdmin && (
                <Link href="/edit" className="m3-button-filled h-9 px-6 text-[10px] font-bold uppercase tracking-widest">{t('editPortfolio')}</Link>
              )}
           </div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 pt-32 pb-32 relative z-10">
         
         {/* MINIMAL BENTO GRID */}
         <div className="grid grid-cols-1 md:grid-cols-12 auto-rows-auto gap-6">
            
            {/* HERO WIDGET */}
            <motion.div 
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="md:col-span-8 md:row-span-2 relative overflow-hidden p-10 md:p-16 rounded-3xl bg-[var(--m3-surface)] border border-[var(--m3-outline)]"
            >
               <div className="relative z-20 space-y-8">
                  <div className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-[var(--m3-on-surface-variant)]">
                     <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                     Available
                  </div>
                  
                  <div className="space-y-4">
                     <h1 className="font-bold tracking-tight text-[var(--m3-on-surface)] leading-[1.1]" style={{ fontSize: 'clamp(2.5rem, 6vw, 5rem)' }}>{data.name}</h1>
                     <p className="font-medium text-[var(--m3-on-surface-variant)]" style={{ fontSize: 'clamp(1rem, 1.5vw, 1.25rem)' }}>{data.title || "Creative Professional"}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 pt-6">
                     {data.email && (
                        <a href={`mailto:${data.email}`} className="m3-button-filled px-8 h-12 text-xs font-bold uppercase tracking-widest">
                           {t('portConnect')}
                        </a>
                     )}
                     <Link href={`/cv?u=${username}`} className="m3-button-outlined px-8 h-12 text-xs font-bold uppercase tracking-widest">
                        {t('viewResume')}
                     </Link>
                     
                     <div className={`flex items-center gap-2 ${language === 'ar' ? 'mr-auto' : 'ml-auto'}`}>
                        {data.social_links?.github && <a href={data.social_links.github} target="_blank" className="w-10 h-10 rounded-full border border-[var(--m3-outline)] flex items-center justify-center hover:bg-[var(--m3-surface-variant)] transition-all"><Github className="w-5 h-5" /></a>}
                        {data.social_links?.linkedin && <a href={data.social_links.linkedin} target="_blank" className="w-10 h-10 rounded-full border border-[var(--m3-outline)] flex items-center justify-center hover:bg-[var(--m3-surface-variant)] transition-all"><Linkedin className="w-5 h-5" /></a>}
                     </div>
                  </div>
               </div>
            </motion.div>

            {/* IMAGE WIDGET */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
              className="md:col-span-4 rounded-3xl overflow-hidden border border-[var(--m3-outline)] aspect-square md:aspect-auto"
            >
               {data.image ? (
                  <img src={data.image} alt={data.name} className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700" />
               ) : (
                  <div className="w-full h-full bg-[var(--m3-surface-variant)] flex items-center justify-center text-5xl font-bold opacity-10">{data.name.charAt(0)}</div>
               )}
            </motion.div>

            {/* ABOUT WIDGET */}
            <motion.div 
              initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              className="md:col-span-4 p-8 rounded-3xl bg-[var(--m3-surface)] border border-[var(--m3-outline)]"
            >
               <h2 className="text-[10px] font-bold uppercase tracking-widest text-[var(--m3-on-surface-variant)] mb-6">{t('portAbout')}</h2>
               <p className="text-sm font-medium text-[var(--m3-on-surface-variant)] leading-relaxed">{data.bio}</p>
            </motion.div>

            {/* SKILLS WIDGET */}
            {data.skills && data.skills.length > 0 && (
               <motion.div 
                 initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                 className="md:col-span-12 lg:col-span-6 p-8 rounded-3xl bg-[var(--m3-surface)] border border-[var(--m3-outline)]"
               >
                  <h2 className="text-[10px] font-bold uppercase tracking-widest text-[var(--m3-on-surface-variant)] mb-6">Expertise</h2>
                  <div className="flex flex-wrap gap-2">
                     {data.skills.map((skill: string, i: number) => (
                        <span key={i} className="px-4 py-2 rounded-xl bg-[var(--m3-surface-variant)] text-[var(--m3-on-surface)] text-[10px] font-bold uppercase tracking-widest border border-transparent hover:border-[var(--m3-outline)] transition-all">
                           {skill}
                        </span>
                     ))}
                  </div>
               </motion.div>
            )}

            {/* EXPERIENCE WIDGET */}
            {data.experience && data.experience.length > 0 && (
               <motion.div 
                 initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                 className="md:col-span-12 lg:col-span-6 p-8 rounded-3xl bg-[var(--m3-surface)] border border-[var(--m3-outline)]"
               >
                  <h2 className="text-[10px] font-bold uppercase tracking-widest text-[var(--m3-on-surface-variant)] mb-8">{t('portExperience')}</h2>
                  <div className="space-y-8">
                     {data.experience.map((exp: any, i: number) => (
                        <div key={i} className="group">
                           <div className="flex justify-between items-start mb-2">
                              <div>
                                 <h4 className="text-sm font-bold">{exp.role}</h4>
                                 <p className="text-[10px] font-bold text-[var(--m3-on-surface-variant)] uppercase tracking-widest">{exp.company}</p>
                              </div>
                              <span className="text-[9px] font-bold text-[var(--m3-on-surface-variant)] opacity-40">{exp.period}</span>
                           </div>
                           <p className="text-xs font-medium text-[var(--m3-on-surface-variant)] leading-relaxed line-clamp-2">{exp.description}</p>
                        </div>
                     ))}
                  </div>
               </motion.div>
            )}

            {/* PROJECTS WIDGET */}
            {data.projects && data.projects.length > 0 && (
               <motion.div 
                 initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                 className="md:col-span-12 mt-6"
               >
                  <h2 className="text-[10px] font-bold uppercase tracking-widest text-[var(--m3-on-surface-variant)] mb-10 px-2">{t('portProjects')}</h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                     {data.projects.map((proj: any, i: number) => (
                        <div key={i} className="group p-8 rounded-3xl bg-[var(--m3-surface)] border border-[var(--m3-outline)] hover:border-[var(--m3-on-surface)] transition-all duration-500">
                           <div className="flex justify-between items-start mb-6">
                              <h4 className="font-bold text-lg">{proj.name}</h4>
                              {proj.live && <ExternalLink size={14} className="opacity-40 group-hover:opacity-100 transition-opacity" />}
                           </div>
                           <p className="text-xs font-medium text-[var(--m3-on-surface-variant)] mb-8 line-clamp-3 leading-relaxed">{proj.description}</p>
                           <div className="flex flex-wrap gap-2 pt-4 border-t border-[var(--m3-outline)]">
                              {proj.tech?.slice(0, 3).map((t: string, ti: number) => (
                                 <span key={ti} className="text-[9px] font-bold uppercase tracking-widest opacity-40">{t}</span>
                              ))}
                           </div>
                        </div>
                     ))}
                  </div>
               </motion.div>
            )}

         </div>

         {/* Minimal Footer */}
         <footer className="mt-48 pt-10 border-t border-[var(--m3-outline)] text-center">
            <p className="text-[9px] font-bold uppercase tracking-[0.5em] text-[var(--m3-on-surface-variant)] opacity-40">
               © {new Date().getFullYear()} {data.name} • BUILT WITH ❤️ BY HAKIM BOUZOURDAZ • <Link href="/" className="hover:opacity-70 transition-opacity underline">hakim.ai</Link>
            </p>
         </footer>
      </div>
    </main>
  );
}
