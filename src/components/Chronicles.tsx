import React from 'react';
import { ChronicleEntry } from '../types';
import ReactMarkdown from 'react-markdown';
import { motion, AnimatePresence } from 'motion/react';
import { BookOpen } from 'lucide-react';

interface ChroniclesProps {
  entries: ChronicleEntry[];
}

export const Chronicles: React.FC<ChroniclesProps> = ({ entries }) => {
  const scrollRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [entries]);

  return (
    <div className="flex flex-col h-full">
      <div className="p-6 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BookOpen size={16} className="text-white/40" />
          <h2 className="text-xs uppercase tracking-[0.3em] text-white/60 font-bold">The Chronicles of Aetheria</h2>
        </div>
        <span className="text-[10px] text-white/30 font-mono">Entries: {entries.length}</span>
      </div>

      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 space-y-8 scrollbar-hide mask-fade-bottom"
      >
        <AnimatePresence initial={false}>
          {[...entries].reverse().map((entry, idx) => (
            <motion.div
              key={entry.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="space-y-3 group"
            >
              <div className="flex items-center gap-3">
                <span className="text-[10px] font-mono text-white/20">EON {entry.age}</span>
                <div className="h-px flex-1 bg-white/5 group-hover:bg-white/10 transition-colors" />
                <span className="text-[10px] uppercase tracking-widest text-emerald-500/60 font-bold">{entry.event}</span>
              </div>
              
              <div className="pl-4 border-l border-white/5 space-y-2">
                <p className="text-sm text-white/70 leading-relaxed font-serif italic">
                  {entry.consequence}
                </p>
                <div className="text-[11px] text-white/40 font-mono bg-white/5 p-3 rounded-lg border border-white/5">
                  <span className="text-emerald-400/50 mr-2">◈</span>
                  {entry.revelation}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {entries.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-20">
            <BookOpen size={48} strokeWidth={1} />
            <p className="text-xs uppercase tracking-widest">The pages are blank.<br/>Begin the creation.</p>
          </div>
        )}
      </div>
    </div>
  );
};
