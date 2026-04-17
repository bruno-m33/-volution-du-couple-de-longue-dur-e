import React, { useState, useEffect } from 'react';
import { GoogleGenAI, Type } from '@google/genai';
import { Search, Copy, CheckCircle, ExternalLink, BookOpen, Clock, Globe } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Article {
  title: string;
  authors: string;
  summary: string;
  link: string;
  language: string;
}

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export default function App() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [hasInitialFetch, setHasInitialFetch] = useState<boolean>(false);

  useEffect(() => {
    if (!hasInitialFetch) {
      setHasInitialFetch(true);
      fetchArticles();
    }
  }, [hasInitialFetch]);

  const fetchArticles = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.1-pro-preview',
        contents: `Tu es un chercheur académique. Trouve exactement 6 études ou articles de recherche académique publiés au cours des 3 derniers mois portant sur l'évolution des relations de couple de longue durée dans le monde (long-term couple relationships). 
        Cherche dans toutes les langues du monde.
        Pour chaque article, tu dois fournir :
        - Le titre
        - Les auteurs ou la source
        - Un résumé approfondi de l'étude rédigé UNIQUEMENT en français.
        - Le lien direct (URL) vers l'article.
        - La langue d'origine de l'étude.
        Utilise impérativement la recherche Google pour trouver des études réelles, récentes et factuelles avec des liens valides. Ne les invente pas.`,
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            description: "Liste de 6 articles académiques",
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING, description: "Titre de l'article" },
                authors: { type: Type.STRING, description: "Auteurs ou institution" },
                summary: { type: Type.STRING, description: "Résumé de l'étude en français" },
                link: { type: Type.STRING, description: "Lien URL complet de l'article" },
                language: { type: Type.STRING, description: "Langue d'origine (ex: Anglais, Espagnol, etc.)" }
              },
              required: ["title", "authors", "summary", "link", "language"]
            }
          }
        }
      });

      if (response.text) {
        let parsed = JSON.parse(response.text);
        if (Array.isArray(parsed)) {
          setArticles(parsed.slice(0, 6)); // Ensure exactly 6 or up to 6
        }
      }
    } catch (err: any) {
      console.error(err);
      setError("Une erreur s'est produite lors de la recherche des articles. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  };

  const copyAllLinks = async () => {
    const textToCopy = articles.map(a => `${a.title}\n${a.link}`).join('\n\n');
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-[#e1e1e6] font-sans selection:bg-[#8e92ff] selection:text-[#0a0a0c]">
      <header className="bg-[#16161a]/50 border-b border-[#2d2d35] sticky top-0 z-10 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between shadow-none">
          <div className="flex items-center gap-3">
            <h1 className="text-[20px] font-medium tracking-[1px] uppercase text-[#8e92ff]">Academia Insight</h1>
          </div>
          <button 
            onClick={fetchArticles}
            disabled={loading}
            className="bg-[rgba(255,255,255,0.03)] hover:bg-[#2d2d35] border border-transparent hover:border-[#2d2d35] text-[#9494a5] hover:text-[#e1e1e6] px-4 py-2 rounded-lg text-[13px] font-medium transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
              >
                <Search className="w-4 h-4" />
              </motion.div>
            ) : (
              <Search className="w-4 h-4" />
            )}
            {loading ? 'Recherche en cours...' : 'Nouvelle recherche'}
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10">
        <div className="mb-10 max-w-2xl">
          <h2 className="text-[24px] font-medium tracking-tight mb-4 text-[#e1e1e6]">Évolution des relations de couple</h2>
          <p className="text-[#9494a5] text-[14px] leading-relaxed">
            Consultez les dernières recherches académiques mondiales (publiées ces 3 derniers mois) sur l'évolution et la dynamique des relations de couple de longue durée. Traduites en français.
          </p>
          
          {articles.length === 0 && !loading && !error && (
            <div className="mt-8 flex gap-4">
              <button 
                onClick={fetchArticles}
                className="bg-[#8e92ff] hover:bg-[#8e92ff]/90 text-[#0a0a0c] px-6 py-3 rounded-[8px] font-semibold transition-all shadow-sm flex items-center gap-2"
              >
                <Search className="w-5 h-5" />
                Lancer l'analyse (Google Scholar & Web)
              </button>
            </div>
          )}
        </div>

        {error && (
          <div className="bg-[#16161a] border border-[#2d2d35] text-red-400 px-6 py-4 rounded-[12px] mb-8">
            {error}
          </div>
        )}

        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[20px]">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-[#16161a] rounded-[12px] p-[20px] border border-[#2d2d35] shadow-sm animate-pulse h-64 flex flex-col gap-4">
                <div className="w-3/4 h-6 bg-[#2d2d35]/60 rounded-lg"></div>
                <div className="w-1/2 h-4 bg-[#2d2d35]/40 rounded-lg"></div>
                <div className="flex-1 space-y-2 mt-4">
                  <div className="w-full h-4 bg-[#2d2d35]/40 rounded"></div>
                  <div className="w-full h-4 bg-[#2d2d35]/40 rounded"></div>
                  <div className="w-5/6 h-4 bg-[#2d2d35]/40 rounded"></div>
                </div>
              </div>
            ))}
          </div>
        )}

        {articles.length > 0 && !loading && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-medium text-[#e1e1e6]">
                {articles.length} résultats trouvés
              </h3>
              <button 
                onClick={() => setShowModal(true)}
                className="text-[#8e92ff] hover:text-[#8e92ff]/80 hover:bg-[rgba(255,255,255,0.03)] px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
              >
                <ExternalLink className="w-4 h-4" />
                Extraire tous les liens
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[20px]">
              {articles.map((article, idx) => (
                <motion.div 
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="bg-[#16161a] rounded-[12px] border border-[#2d2d35] overflow-hidden flex flex-col"
                >
                  <div className="p-[20px] flex-1 flex flex-col justify-between">
                    <div>
                      <div className="text-[10px] uppercase text-[#8e92ff] tracking-[1px] mb-[8px]">
                        {article.language}
                      </div>
                      <h3 className="text-[15px] leading-[1.3] mb-[10px] text-[#e1e1e6]">
                        {article.title}
                      </h3>
                      <p className="text-[12px] text-[#9494a5] mb-[8px] line-clamp-1">
                        {article.authors}
                      </p>
                      <p className="text-[#9494a5] text-[12px] leading-[1.5] mb-[16px] line-clamp-4">
                        Résumé : {article.summary}
                      </p>
                    </div>
                    <a 
                      href={article.link} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 w-full bg-[rgba(255,255,255,0.03)] hover:border-[#2d2d35] border border-transparent text-[#9494a5] hover:text-[#e1e1e6] py-2.5 rounded-[8px] text-[13px] transition-colors mt-auto"
                    >
                      Consulter l'article <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </main>

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowModal(false)}
              className="absolute inset-0 bg-[rgba(0,0,0,0.8)]"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="w-full max-w-[560px] bg-[#16161a] border border-[#8e92ff] rounded-[16px] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)] relative z-10 flex flex-col overflow-hidden"
            >
              <div className="px-[32px] pt-[32px] pb-[16px] border-b border-[#2d2d35] mb-[24px] flex items-center justify-between">
                <h2 className="text-[18px] font-medium text-[#e1e1e6]">
                  Sources Académiques Récupérées
                </h2>
                <span className="bg-[#0a0a0c] text-[#8e92ff] px-[8px] py-[2px] rounded-[10px] text-[11px] font-bold">
                  {articles.length} ARTICLES
                </span>
              </div>
              
              <div className="px-[32px] overflow-y-auto flex-1 mb-[32px]">
                <ul className="list-none space-y-3">
                  {articles.map((article, idx) => (
                    <li key={idx} className="flex items-center gap-[12px] text-[13px] text-[#9494a5] bg-[rgba(255,255,255,0.03)] px-[12px] py-[8px] rounded-[6px] border border-transparent hover:border-[#2d2d35] hover:text-[#e1e1e6] transition-colors">
                      <a href={article.link} target="_blank" rel="noopener noreferrer" className="truncate flex-1">
                        {article.link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="px-[32px] pb-[32px]">
                <button 
                  onClick={copyAllLinks}
                  className="w-full bg-[#8e92ff] text-[#0a0a0c] font-semibold text-[14px] px-[14px] py-[14px] rounded-[8px] flex items-center justify-center gap-[10px] cursor-pointer"
                >
                  {copied ? (
                    <>
                      <CheckCircle className="w-[16px] h-[16px] text-green-700" />
                      Copié avec succès !
                    </>
                  ) : (
                    <>
                      <Copy className="w-[16px] h-[16px]" />
                      Copier tous les liens
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
