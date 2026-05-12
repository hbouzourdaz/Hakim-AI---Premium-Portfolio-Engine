"use client";

import { useEffect, useState } from "react";
import { FileText, Globe, Mail, Phone, ArrowLeft, ExternalLink } from "lucide-react";

// Custom SVG Icons
const Github = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.2c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>
);

const Linkedin = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg>
);
import Link from "next/link";

export default function WebPortfolio() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    const storedData = sessionStorage.getItem("portfolioData");
    if (storedData) {
      try {
        setData(JSON.parse(storedData));
      } catch (e) {
        console.error("Failed to parse portfolio data");
      }
    } else {
      // Fallback Mock Data
      setData({
        name: "Hakim Bouzourdaz",
        title: "Experienced graphic designer and front-end developer",
        bio: "At Physics Teacher, our team leverages web technologies such as HTML5, CSS, and JavaScript to craft secure, responsive websites. With a master's degree in nuclear physics from Université Ferhat Abbas, Sétif, I keenly apply scientific precision to front-end development, ensuring each project excels in both form and function.",
        email: "hbouzourdaz@gmail.com",
        phone: "+213 792 573 095",
        location: "Setif, Algeria",
        skills: ["HTML5", "CSS", "JavaScript", "Microsoft softwares", "Organization Skills", "Graphic Design", "Responsive Web Design", "Front-end Development", "Nuclear Physics", "Scientific Precision"],
        projects: [
          {
            name: "Modélisation paramétrique & simulation SMR",
            description: "Création d'un Outil Python pour la modélisation paramétrique et la simulation d'un cœur de réacteur SMR générique avec du combustible Thorium-Uranium.",
            tech: ["Python"],
            github: "",
            live: "academia.edu"
          }
        ],
        experience: [
          {
            company: "Home • Full-Time",
            role: "Graphic Designer",
            period: "Jul 2018 - Present",
            description: "Responsible for creating visually appealing and functional graphic designs for various projects. Utilized design software and tools to enhance user experience and meet project requirements."
          },
          {
            company: "Home • Full-Time",
            role: "Front-end Developer",
            period: "Jul 2018 - Present",
            description: "Developed and maintained responsive and secure web applications using HTML5, CSS, and JavaScript. Applied scientific precision to ensure high-quality and efficient web solutions."
          }
        ],
        education: [
          {
            institution: "Université Ferhat Abbas, Sétif",
            degree: "Master's degree, Nuclear Physics",
            period: "2019 - 2021"
          }
        ],
        social_links: {
          github: "https://github.com/hbouzourdaz",
          linkedin: "https://linkedin.com/in/hbouzourdaz",
          website: "https://linktr.ee/hbouzourdaz"
        }
      });
    }
  }, []);

  if (!data) {
    return <div className="min-h-screen flex items-center justify-center bg-white text-slate-800 font-sans">Loading portfolio...</div>;
  }

  return (
    <div className="min-h-screen bg-[#fafafa] text-[#1a1a1a] font-sans selection:bg-gray-100 flex flex-col items-center">
      
      {/* Floating Action Bar */}
      <div className="fixed top-6 right-6 flex gap-3 z-50 no-print">
        <Link href="/edit" className="bg-white border border-gray-100 text-gray-900 hover:bg-gray-50 px-4 py-2.5 rounded-xl text-xs font-bold shadow-xl shadow-black/5 transition-all flex items-center gap-2">
           <Pencil className="w-3.5 h-3.5" /> Edit Page
        </Link>
        <Link href="/cv" className="bg-black text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-xl shadow-black/10 transition-all flex items-center gap-2">
          <FileText className="w-3.5 h-3.5" /> Download CV
        </Link>
      </div>

      <div className="fixed top-6 left-6 z-50 no-print">
        <Link href="/" className="bg-white border border-gray-100 text-gray-900 hover:bg-gray-50 p-2.5 rounded-xl shadow-xl shadow-black/5 transition-all block">
          <ArrowLeft className="w-4 h-4" />
        </Link>
      </div>

      <div className="bg-white w-full max-w-[800px] min-h-screen shadow-[0_0_80px_rgba(0,0,0,0.02)] border-x border-gray-50 p-12 md:p-20 flex flex-col">
        
        {/* Header Section */}
        <header className="flex flex-col-reverse sm:flex-row gap-12 justify-between items-start mb-20">
          <div className="flex-1">
            <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 mb-4">
              {data.name}
            </h1>
            <p className="text-gray-500 text-base mb-6 leading-relaxed max-w-md">
              {data.title || "Professional Developer"}
            </p>
            {data.location && (
              <p className="text-gray-400 text-xs font-medium mb-6">
                {data.location}
              </p>
            )}
            
            {/* Social Links Icons */}
            <div className="flex items-center gap-4">
              {data.email && (
                <a href={`mailto:${data.email}`} className="text-gray-400 hover:text-black transition-colors">
                  <Mail className="w-5 h-5" />
                </a>
              )}
              {data.phone && (
                <a href={`tel:${data.phone}`} className="text-gray-400 hover:text-black transition-colors">
                  <Phone className="w-5 h-5" />
                </a>
              )}
              {data.social_links?.linkedin && (
                <a href={data.social_links.linkedin} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-black transition-colors">
                  <Linkedin className="w-5 h-5" />
                </a>
              )}
              {data.social_links?.github && (
                <a href={data.social_links.github} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-black transition-colors">
                  <Github className="w-5 h-5" />
                </a>
              )}
              {data.social_links?.twitter && (
                <a href={data.social_links.twitter} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-black transition-colors">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                </a>
              )}
              {data.social_links?.website && (
                <a href={data.social_links.website} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-black transition-colors">
                  <Globe className="w-5 h-5" />
                </a>
              )}
            </div>
          </div>
          
          <div className="shrink-0">
            {data.image ? (
              <img 
                src={data.image} 
                alt={data.name} 
                className="w-32 h-32 rounded-full border-4 border-gray-50 object-cover shadow-2xl shadow-black/5"
              />
            ) : (
              <div className="w-32 h-32 rounded-full bg-gradient-to-br from-gray-900 to-gray-700 flex items-center justify-center shadow-2xl">
                 <div className="w-28 h-28 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center text-white text-3xl font-black">
                   {data.name?.charAt(0) || "U"}
                 </div>
              </div>
            )}
          </div>
        </header>

        {/* About Section */}
        {data.bio && (
          <section className="mb-16">
            <h2 className="text-xl font-extrabold text-gray-900 mb-6">About</h2>
            <p className="text-gray-500 text-[15px] leading-relaxed max-w-2xl">
              {data.bio}
            </p>
          </section>
        )}

        {/* Work Experience */}
        {data.experience && data.experience.length > 0 && (
          <section className="mb-16">
            <h2 className="text-xl font-extrabold text-gray-900 mb-8">Work Experience</h2>
            <div className="space-y-12">
              {data.experience.map((exp: any, idx: number) => (
                <div key={idx} className="group">
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-2 gap-2">
                    <div className="flex items-center gap-3">
                      <h3 className="text-base font-bold text-gray-900">{exp.role}</h3>
                      <span className="text-[10px] font-black bg-gray-100 text-gray-500 px-2 py-0.5 rounded uppercase tracking-wider">
                        {data.location?.split(',')[0] || "Remote"}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-gray-400 shrink-0 uppercase tracking-wider">{exp.period}</span>
                  </div>
                  <p className="text-xs font-bold text-gray-400 mb-4 uppercase tracking-widest">{exp.company}</p>
                  <p className="text-[14px] text-gray-500 leading-relaxed max-w-2xl">
                    {exp.description}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Projects (If any) */}
        {data.projects && data.projects.length > 0 && (
          <section className="mb-16">
            <h2 className="text-xl font-extrabold text-gray-900 mb-8">Projects</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              {data.projects.map((proj: any, idx: number) => (
                <div key={idx} className="group bg-gray-50 border border-gray-100 p-6 rounded-2xl hover:bg-white hover:shadow-2xl hover:shadow-black/5 transition-all">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="font-bold text-gray-900 flex items-center gap-2 group-hover:text-black transition-colors">
                      {proj.name}
                    </h3>
                    <div className="flex gap-2">
                      {proj.live && (
                        <a href={proj.live.startsWith('http') ? proj.live : `https://${proj.live}`} target="_blank" rel="noopener noreferrer" className="text-gray-300 hover:text-black">
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                      {proj.github && (
                        <a href={proj.github.startsWith('http') ? proj.github : `https://${proj.github}`} target="_blank" rel="noopener noreferrer" className="text-gray-300 hover:text-black">
                          <Github className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                  </div>
                  <p className="text-[13px] text-gray-500 leading-relaxed mb-4 line-clamp-3">
                    {proj.description}
                  </p>
                  {proj.tech && proj.tech.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {proj.tech.map((t: string, i: number) => (
                        <span key={i} className="text-[9px] font-black bg-white border border-gray-100 text-gray-400 px-2 py-0.5 rounded uppercase tracking-tighter">{t}</span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Education */}
        {data.education && data.education.length > 0 && (
          <section className="mb-16">
            <h2 className="text-xl font-extrabold text-gray-900 mb-8">Education</h2>
            <div className="space-y-8">
              {data.education.map((edu: any, idx: number) => (
                <div key={idx} className="flex justify-between items-start">
                  <div>
                    <h3 className="text-base font-bold text-gray-900 mb-1">{edu.institution}</h3>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{edu.degree}</p>
                  </div>
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">{edu.period}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Skills */}
        {data.skills && data.skills.length > 0 && (
          <section className="mb-20">
            <h2 className="text-xl font-extrabold text-gray-900 mb-8">Skills</h2>
            <div className="flex flex-wrap gap-2">
              {data.skills.map((skill: string, idx: number) => (
                <span key={idx} className="bg-black text-white text-[11px] font-black px-3 py-1.5 rounded-lg uppercase tracking-wider">
                  {skill}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Footer */}
        <footer className="mt-auto pt-12 border-t border-gray-50 text-center">
          <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest">
            Made by <a href="/" className="text-gray-400 hover:text-black underline decoration-gray-100 hover:decoration-black transition-all">hakim.resume</a>
          </p>
        </footer>

      </div>
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
        body { font-family: 'Inter', system-ui, sans-serif; }
      `}</style>
    </div>
  );
}

const Pencil = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
);
