import React, { useEffect } from 'react';
import { X, Calendar, Clock } from 'lucide-react';
import { BlogPost } from '@/data/blog';

interface BlogArticleModalProps {
  post: BlogPost | null;
  onClose: () => void;
}

export const BlogArticleModal: React.FC<BlogArticleModalProps> = ({ post, onClose }) => {
  useEffect(() => {
    if (!post) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [post, onClose]);

  if (!post) return null;

  return (
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center p-4 sm:p-6 bg-slate-950/75 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={post.title}
    >
      <article
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl max-h-[88vh] overflow-y-auto custom-scrollbar bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close article"
          className="absolute top-4 right-4 z-20 p-2 rounded-xl bg-slate-950/60 hover:bg-slate-950/80 text-white backdrop-blur-sm transition-colors cursor-pointer"
        >
          <X size={18} />
        </button>

        <div className="relative h-56 sm:h-64 w-full bg-slate-100 dark:bg-slate-800">
          <img src={post.imageUrl} alt={post.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
          <span className="absolute bottom-4 left-6 px-3 py-1 rounded-lg bg-brand-secondary text-slate-950 text-[11px] font-bold uppercase tracking-wider">
            {post.category}
          </span>
        </div>

        <div className="p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Calendar size={13} className="text-brand-secondary" />
              {post.date}
            </span>
            {post.readTime && (
              <span className="inline-flex items-center gap-1.5">
                <Clock size={13} className="text-brand-secondary" />
                {post.readTime}
              </span>
            )}
          </div>

          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white leading-snug">
            {post.title}
          </h2>

          <p className="text-sm font-medium text-slate-600 dark:text-slate-300 leading-relaxed border-b border-slate-100 dark:border-slate-800 pb-4">
            {post.excerpt}
          </p>

          <div className="space-y-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {post.content.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>

          {post.author && (
            <div className="pt-5 border-t border-slate-100 dark:border-slate-800 flex items-center gap-3">
              <img
                src={post.author.avatar}
                alt={post.author.name}
                className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-700"
              />
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-white">{post.author.name}</p>
                <p className="text-[11px] text-slate-400">{post.author.role}</p>
              </div>
            </div>
          )}
        </div>
      </article>
    </div>
  );
};
