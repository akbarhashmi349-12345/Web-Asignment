"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Newspaper, Sparkles, X, Zap } from "lucide-react";
import { DRAGON_BALL_NEWS } from "@/data/news";
import { CharacterForm, DBCharacter, NewsItem } from "@/types/dragonball";

interface NewsSectionProps {
  characters: DBCharacter[];
  onSelectForm: (char: DBCharacter, form: CharacterForm) => void;
}

const CATEGORIES = ["All", "Manga", "Transformation", "Tournament", "Lore"] as const;

export default function NewsSection({ characters, onSelectForm }: NewsSectionProps) {
  const [category, setCategory] = useState<string>("All");
  const [activeArticle, setActiveArticle] = useState<NewsItem | null>(null);

  const items =
    category === "All"
      ? DRAGON_BALL_NEWS
      : DRAGON_BALL_NEWS.filter((n) => n.category === category);

  function summonFromNews(item: NewsItem) {
    const char =
      characters.find((c) =>
        c.name.toLowerCase().includes(item.featuredCharacter.toLowerCase())
      ) ||
      characters.find((c) =>
        item.featuredCharacter.toLowerCase().includes("frieza")
          ? c.name.toLowerCase().includes("freezer")
          : false
      ) ||
      characters[0];

    if (!char) return;
    const form =
      char.forms.find((f) =>
        f.name.toLowerCase().includes(item.featuredForm.toLowerCase())
      ) ||
      char.forms[char.forms.length - 1] ||
      char.forms[0];

    onSelectForm(char, form);
    setActiveArticle(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <section id="news" className="mx-auto max-w-7xl px-4 py-12 pb-20 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-orange-400/30 bg-orange-500/10 px-3 py-1 text-xs font-hud uppercase tracking-[0.2em] text-orange-300">
            <Newspaper className="h-3.5 w-3.5 text-sky-400" />
            <span>Multiverse Dispatches</span>
          </div>
          <h2 className="font-display text-2xl sm:text-4xl font-black text-white">
            DRAGON BALL{" "}
            <span className="bg-gradient-to-r from-orange-400 to-sky-400 bg-clip-text text-transparent">
              NEWS
            </span>
          </h2>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-xl px-3 py-1.5 text-xs font-hud font-bold uppercase tracking-wider transition cursor-pointer border ${
                category === cat
                  ? "border-orange-400/60 bg-orange-500/20 text-white"
                  : "border-white/10 bg-white/5 text-slate-400 hover:text-white"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.map((item) => (
          <motion.article
            key={item.id}
            whileHover={{ y: -4 }}
            className="rounded-3xl glass-panel p-5 flex flex-col justify-between gap-4 border border-white/10 hover:border-sky-400/40 transition-all"
          >
            <div>
              <div className="mb-3 flex items-center justify-between text-xs">
                <span
                  className="rounded-lg px-2.5 py-0.5 font-hud font-bold uppercase tracking-wider border"
                  style={{
                    color: item.accentColor,
                    borderColor: `${item.accentColor}55`,
                    backgroundColor: `${item.accentColor}15`,
                  }}
                >
                  {item.category}
                </span>
                <span className="text-slate-400">
                  {item.date} • {item.readTime}
                </span>
              </div>
              <h3 className="font-display text-lg font-bold text-white leading-snug">
                {item.title}
              </h3>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed">{item.summary}</p>
            </div>

            <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => setActiveArticle(item)}
                className="text-xs font-semibold text-sky-300 hover:text-sky-200 cursor-pointer"
              >
                Read Full Briefing →
              </button>
              <button
                type="button"
                onClick={() => summonFromNews(item)}
                className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-orange-500/25 to-sky-500/25 border border-orange-400/30 px-2.5 py-1.5 text-[11px] font-bold text-orange-200 hover:brightness-125 cursor-pointer"
              >
                <Zap className="h-3 w-3" />
                <span>3D {item.featuredForm}</span>
              </button>
            </div>
          </motion.article>
        ))}
      </div>

      {/* Article Reader Modal */}
      <AnimatePresence>
        {activeArticle && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveArticle(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-xl w-full rounded-3xl glass-panel aura-border-gradient p-6 shadow-2xl"
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-orange-500/20 px-2.5 py-1 text-xs font-hud uppercase tracking-wider text-orange-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  {activeArticle.category} • {activeArticle.date}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveArticle(null)}
                  className="rounded-lg bg-white/5 p-1.5 text-slate-300 hover:bg-white/10 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <h3 className="font-display text-2xl font-black text-white leading-snug">
                {activeArticle.title}
              </h3>
              <p className="mt-4 text-sm sm:text-base leading-relaxed text-slate-300">
                {activeArticle.content}
              </p>
              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => summonFromNews(activeArticle)}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-sky-500 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white cursor-pointer"
                >
                  <Zap className="h-4 w-4" />
                  Summon {activeArticle.featuredCharacter} ({activeArticle.featuredForm}) in 3D
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
