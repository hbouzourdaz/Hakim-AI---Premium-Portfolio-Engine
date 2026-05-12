"use client";
import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'en' | 'ar' | 'fr';

const translations = {
  en: {
    heroBadge: "AI-Powered Career Suite",
    heroTitle1: "Craft your future with",
    heroTitle2: "Intelligence.",
    heroSub: "The world's most advanced AI portfolio and resume generator. Transform your GitHub or CV into a premium professional identity in seconds.",
    githubPlaceholder: "Enter GitHub Username...",
    generateBtn: "Generate",
    uploadPdf: "Upload PDF",
    analyzing: "Analyzing AI...",
    readyTitle: "Ready for Review",
    readySub: "Your AI-generated identity is ready for the world.",
    getStarted: "Get Started",
    navDashboard: "Dashboard",
    // edit/page.tsx
    publish: "Publish",
    saving: "Saving...",
    lightMode: "Light Mode",
    darkMode: "Dark Mode",
    overview: "Overview",
    profile: "Profile",
    experience: "Experience",
    projects: "Projects",
    education: "Education",
    skills: "Skills",
    links: "Links",
    aiCopilot: "AI Co-pilot",
    aiPlaceholder: "Ask me to rewrite or update...",
    viewLive: "View Live",
    downloadCV: "Download CV (1cm Margins)",
    preparingPDF: "Preparing PDF...",
    cvSummary: "Professional Summary",
    cvExperience: "Professional Experience",
    cvEducation: "Education",
    cvProjects: "Projects",
    cvSkills: "Technical Skills",
    portAbout: "About Me",
    portProjects: "Featured Projects",
    portExperience: "Experience",
    portEducation: "Education",
    portSkills: "Skills",
    portConnect: "Let's Connect",
    viewResume: "View Resume",
    editPortfolio: "Edit Portfolio",
    copyLink: "Copy Link",
    copiedLink: "Copied!",
    craftedWith: "Crafted with",
  },
  ar: {
    heroBadge: "منصة مهنية مدعومة بالذكاء الاصطناعي",
    heroTitle1: "اصنع مستقبلك مع",
    heroTitle2: "الذكاء الاصطناعي.",
    heroSub: "أكثر منصات إنشاء السير الذاتية والبورتفوليو تطوراً في العالم. حول حسابك على GitHub أو سيرتك الذاتية إلى هوية احترافية فاخرة في ثوانٍ.",
    githubPlaceholder: "أدخل اسم المستخدم على GitHub...",
    generateBtn: "توليد",
    uploadPdf: "رفع سيرة ذاتية (PDF)",
    analyzing: "جاري التحليل...",
    readyTitle: "جاهز للمراجعة",
    readySub: "هويتك المدعومة بالذكاء الاصطناعي جاهزة للعالم.",
    getStarted: "ابدأ الآن",
    navDashboard: "لوحة التحكم",
    publish: "نشر التحديثات",
    saving: "جاري الحفظ...",
    lightMode: "الوضع الفاتح",
    darkMode: "الوضع الداكن",
    overview: "نظرة عامة",
    profile: "الملف الشخصي",
    experience: "الخبرات",
    projects: "المشاريع",
    education: "التعليم",
    skills: "المهارات",
    links: "الروابط",
    aiCopilot: "المساعد الذكي (AI)",
    aiPlaceholder: "اطلب مني إعادة كتابة أو تحديث أي شيء...",
    viewLive: "عرض البورتفوليو",
    downloadCV: "تحميل السيرة (هوامش 1سم)",
    preparingPDF: "جاري تجهيز الملف...",
    cvSummary: "الملخص المهني",
    cvExperience: "الخبرات المهنية",
    cvEducation: "التعليم",
    cvProjects: "المشاريع",
    cvSkills: "المهارات التقنية",
    portAbout: "نبذة عني",
    portProjects: "أبرز المشاريع",
    portExperience: "الخبرات",
    portEducation: "التعليم",
    portSkills: "المهارات",
    portConnect: "تواصل معي",
    viewResume: "عرض السيرة الذاتية",
    editPortfolio: "تعديل البورتفوليو",
    copyLink: "نسخ الرابط",
    copiedLink: "تم النسخ!",
    craftedWith: "تم التصميم بواسطة",
  },
  fr: {
    heroBadge: "Suite de Carrière Propulsée par l'IA",
    heroTitle1: "Forgez votre avenir avec",
    heroTitle2: "l'Intelligence.",
    heroSub: "Le générateur de portfolio et CV par IA le plus avancé au monde. Transformez votre GitHub ou CV en une identité professionnelle premium en quelques secondes.",
    githubPlaceholder: "Entrez le nom d'utilisateur GitHub...",
    generateBtn: "Générer",
    uploadPdf: "Télécharger PDF",
    analyzing: "Analyse IA...",
    readyTitle: "Prêt pour la Révision",
    readySub: "Votre identité générée par l'IA est prête pour le monde.",
    getStarted: "Commencer",
    navDashboard: "Tableau de bord",
    publish: "Publier",
    saving: "Enregistrement...",
    lightMode: "Mode Clair",
    darkMode: "Mode Sombre",
    overview: "Aperçu",
    profile: "Profil",
    experience: "Expérience",
    projects: "Projets",
    education: "Éducation",
    skills: "Compétences",
    links: "Liens",
    aiCopilot: "Copilote IA",
    aiPlaceholder: "Demandez-moi de réécrire ou de mettre à jour...",
    viewLive: "Voir le Portfolio",
    downloadCV: "Télécharger le CV (Marges de 1cm)",
    preparingPDF: "Préparation du PDF...",
    cvSummary: "Résumé Professionnel",
    cvExperience: "Expérience Professionnelle",
    cvEducation: "Éducation",
    cvProjects: "Projets",
    cvSkills: "Compétences Techniques",
    portAbout: "À Propos de Moi",
    portProjects: "Projets Phares",
    portExperience: "Expérience",
    portEducation: "Éducation",
    portSkills: "Compétences",
    portConnect: "Contactez-moi",
    viewResume: "Voir le CV",
    editPortfolio: "Modifier le Portfolio",
    copyLink: "Copier le Lien",
    copiedLink: "Copié !",
    craftedWith: "Créé avec",
  }
};

export type TranslationKey = keyof typeof translations.en;

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKey) => string;
  dir: 'ltr' | 'rtl';
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: React.ReactNode }) => {
  const [language, setLanguage] = useState<Language>('en');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem('appLang') as Language;
    if (saved && ['en', 'ar', 'fr'].includes(saved)) {
      setLanguage(saved);
    }
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.dir = dir;
    document.documentElement.lang = language;
  }, [language, mounted]);

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('appLang', lang);
  };

  const t = (key: TranslationKey): string => {
    return translations[language][key] || translations.en[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t, dir: language === 'ar' ? 'rtl' : 'ltr' }}>
      <div dir={language === 'ar' ? 'rtl' : 'ltr'} className={!mounted ? "invisible" : "w-full h-full"}>
        {children}
      </div>
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used within LanguageProvider");
  return context;
};
