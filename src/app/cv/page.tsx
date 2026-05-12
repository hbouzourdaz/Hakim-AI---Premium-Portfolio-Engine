"use client";

import { useEffect, useState, useRef } from "react";
import { Mail, Phone, MapPin, Globe, ArrowLeft, Download, Loader2 } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useLanguage } from "../context/LanguageContext";
import LanguageSwitcher from "../../components/LanguageSwitcher";

const GithubIcon = ({ className, size = 12 }: { className?: string, size?: number }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.2c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>
);

const LinkedinIcon = ({ className, size = 12 }: { className?: string, size?: number }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg>
);

export default function CVPage() {
  const [data, setData] = useState<any>(null);
  const [originalData, setOriginalData] = useState<any>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const cvRef = useRef<HTMLDivElement>(null);

  const searchParams = useSearchParams();
  const username = searchParams.get("u");
  const { t, language, dir } = useLanguage();

  useEffect(() => {
    const fetchData = async () => {
      // 1. If username is in URL, fetch from API
      if (username) {
        try {
          const res = await fetch(`/api/get-portfolio/${username}`);
          if (res.ok) {
            const fetchedData = await res.json();
            setData(fetchedData);
            setOriginalData(fetchedData);
            sessionStorage.setItem("portfolioData", JSON.stringify(fetchedData));
            return;
          }
        } catch (e) {
          console.error("Failed to fetch CV data by username");
        }
      }
      
      // 2. Fallback to sessionStorage
      const storedData = sessionStorage.getItem("portfolioData");
      if (storedData) {
        const parsed = JSON.parse(storedData);
        setData(parsed);
        setOriginalData(parsed);
      } else {
        // 3. Fallback for empty state to show the layout but with empty arrays
        const emptyData = { name: "", title: "", bio: "", skills: [], experience: [], education: [], social_links: {} };
        setData(emptyData);
        setOriginalData(emptyData);
      }
    };
    
    fetchData();
  }, [username]);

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

  const handleDownload = async () => {
    if (!cvRef.current) return;
    setIsDownloading(true);

    try {
      const html2pdf = (await import("html2pdf.js")).default;
      const element = cvRef.current;
      const opt = {
        margin: [10, 10, 10, 10], // Exactly 1cm margins
        filename: `${(data?.name || "Portfolio").replace(/ /g, "_")}_CV.pdf`,
        image: { type: 'jpeg', quality: 1 },
        html2canvas: { scale: 4, useCORS: true, letterRendering: true },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
      };

      await html2pdf().set(opt).from(element).save();
    } catch (error) {
      console.error("Download error:", error);
    } finally {
      setIsDownloading(false);
    }
  };

  if (!data || isTranslating) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 flex-col gap-4">
      <Loader2 className="w-8 h-8 animate-spin text-[var(--m3-primary)]" />
      {isTranslating && <p className="text-sm font-bold text-[var(--m3-on-surface-variant)] animate-pulse">{language === 'ar' ? 'جاري الترجمة باستخدام الذكاء الاصطناعي...' : language === 'fr' ? 'Traduction par IA en cours...' : 'Translating...'}</p>}
    </div>
  );

  return (
    <div className="min-h-screen bg-[var(--m3-surface)] py-6 md:py-12 px-4 font-serif transition-all overflow-x-auto selection:bg-[var(--m3-primary-container)]">
      
      {/* M3 Control Bar */}
      <div className="max-w-[210mm] mx-auto mb-8 flex justify-between items-center no-print bg-[var(--m3-surface-container-high)] p-4 rounded-[28px] border border-[var(--m3-outline-variant)] shadow-lg">
        <Link href="/edit" className="m3-button-tonal flex items-center gap-2 text-xs">
          <ArrowLeft size={16} className={language === 'ar' ? "rotate-180" : ""} /> {t('navDashboard')}
        </Link>
        <div className="flex items-center gap-4">
           <LanguageSwitcher />
           <button 
             onClick={handleDownload}
             disabled={isDownloading}
             className="m3-button-filled flex items-center gap-2 shadow-md hover:shadow-lg active:scale-95 transition-all disabled:opacity-50 text-xs"
           >
             {isDownloading ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
             {isDownloading ? t('preparingPDF') : t('downloadCV')}
           </button>
        </div>
      </div>

      {/* A4 Resume Body */}
      <div 
        ref={cvRef}
        dir={dir}
        className="max-w-[210mm] mx-auto bg-white shadow-xl print:shadow-none transition-all relative overflow-hidden"
        style={{ minHeight: '297mm', padding: '10mm' }}
      >
        {/* Professional Layout */}
        <div className="flex flex-col gap-6 text-[#000]">
          
          {/* Header */}
          <header className="text-center pb-6">
             <h1 className="text-3xl font-bold tracking-tight mb-3 uppercase leading-none">{data.name}</h1>
             <div className="flex flex-wrap justify-center items-center gap-x-6 gap-y-2 text-[11px] font-medium text-[#334155]">
                {data.location && <span className="flex items-center gap-1.5"><MapPin size={12} className="text-[#64748b]" /> {data.location}</span>}
                {data.phone && <span className="flex items-center gap-1.5"><Phone size={12} className="text-[#64748b]" /> {data.phone}</span>}
                {data.email && <span className="flex items-center gap-1.5 font-bold underline"><Mail size={12} className="text-[#64748b]" /> {data.email}</span>}
                {data.social_links?.linkedin && <span className="flex items-center gap-1.5"><LinkedinIcon size={12} className="text-[#64748b]" /> {data.social_links.linkedin.replace('https://', '')}</span>}
                {data.social_links?.github && <span className="flex items-center gap-1.5"><GithubIcon size={12} className="text-[#64748b]" /> github.com/{data.social_links.github.split('/').pop()}</span>}
             </div>
             <div className="h-[1px] bg-[#000] w-full mt-6" />
          </header>

          {/* Professional Summary */}
          <section className="space-y-2">
             <h2 className="text-[12px] font-bold uppercase tracking-wider">{t('cvSummary')}</h2>
             <div className="h-[0.5px] bg-[#e2e8f0] w-full mb-2" />
             <p className="text-[11px] leading-[1.6] text-justify text-[#1e293b]">
                {data.bio}
             </p>
          </section>

          {/* Experience */}
          {data.experience && data.experience.length > 0 && (
            <section className="space-y-4">
               <div>
                  <h2 className="text-[12px] font-bold uppercase tracking-wider">{t('cvExperience')}</h2>
                  <div className="h-[0.5px] bg-[#e2e8f0] w-full mt-1 mb-3" />
               </div>
               <div className="space-y-5">
                  {data.experience.map((exp: any, i: number) => (
                    <div key={i} className="page-break-avoid">
                       <div className="flex justify-between items-baseline mb-1">
                          <h3 className="text-[11px] font-bold uppercase tracking-tight">{exp.company}</h3>
                          <span className="text-[10px] font-bold italic">{exp.period}</span>
                       </div>
                       <div className="flex justify-between items-baseline mb-2">
                          <p className="text-[10.5px] font-bold italic text-[#475569]">{exp.role}</p>
                          <span className="text-[10px] italic text-[#64748b]">{data.location?.split(',')[0]}</span>
                       </div>
                       <p className="text-[11px] leading-[1.5] text-[#334155] pl-3 border-l-[1.5px] border-[#f1f5f9]">
                          {exp.description}
                       </p>
                    </div>
                  ))}
               </div>
            </section>
          )}

          {/* {t('cvProjects')} */}
          {data.projects && data.projects.length > 0 && (
            <section className="space-y-4">
               <div>
                  <h2 className="text-[12px] font-bold uppercase tracking-wider">{t('cvProjects')}</h2>
                  <div className="h-[0.5px] bg-[#e2e8f0] w-full mt-1 mb-3" />
               </div>
               <div className="space-y-4">
                  {data.projects.map((proj: any, i: number) => (
                    <div key={i} className="page-break-avoid">
                       <h3 className="text-[11px] font-bold uppercase tracking-tight mb-1">{proj.name}</h3>
                       <p className="text-[11px] leading-[1.5] text-[#334155] mb-2">{proj.description}</p>
                       {proj.tech && (
                          <p className="text-[9.5px] font-bold text-[#64748b]">
                             Technologies: {proj.tech.join(' • ')}
                          </p>
                       )}
                    </div>
                  ))}
               </div>
            </section>
          )}

          {/* {t('cvEducation')} */}
          {data.education && data.education.length > 0 && (
            <section className="space-y-3">
               <div>
                  <h2 className="text-[12px] font-bold uppercase tracking-wider">{t('cvEducation')}</h2>
                  <div className="h-[0.5px] bg-[#e2e8f0] w-full mt-1 mb-2" />
               </div>
               <div className="space-y-3">
                  {data.education.map((edu: any, i: number) => (
                    <div key={i} className="flex justify-between items-baseline">
                       <div>
                          <h3 className="text-[11px] font-bold">{edu.institution}</h3>
                          <p className="text-[11px] italic text-[#475569]">{edu.degree}</p>
                       </div>
                       <span className="text-[10px] font-bold italic">{edu.period}</span>
                    </div>
                  ))}
               </div>
            </section>
          )}

          {/* Skills */}
          {data.skills && data.skills.length > 0 && (
            <section className="space-y-2">
               <div>
                  <h2 className="text-[12px] font-bold uppercase tracking-wider">{t('cvSkills')}</h2>
                  <div className="h-[0.5px] bg-[#e2e8f0] w-full mt-1 mb-2" />
               </div>
               <p className="text-[11px] leading-[1.6] text-[#334155]">
                  <span className="font-bold">Expertise: </span>
                  {data.skills.join(' • ')}
               </p>
          </section>
          )}

          {/* Footer Statement */}
          <footer className="mt-auto pt-8 text-center">
             <div className="h-[1px] bg-[#f1f5f9] w-full mb-4" />
             <p className="text-[9px] font-bold italic text-[#94a3b8]">
                References available upon request.
             </p>
          </footer>
        </div>
      </div>

      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Libre+Baskerville:wght@400;700&family=Inter:wght@400;500;600;700&display=swap');
        
        body { 
          font-family: 'Inter', sans-serif; 
          background-color: #f1f5f9;
        }

        h1, h2 {
          font-family: 'Libre Baskerville', serif;
        }

        @media print {
          body { background: white !important; padding: 0 !important; }
          .no-print { display: none !important; }
          .shadow-xl { box-shadow: none !important; }
        }

        .page-break-avoid {
           page-break-inside: avoid;
        }
      `}</style>
    </div>
  );
}


