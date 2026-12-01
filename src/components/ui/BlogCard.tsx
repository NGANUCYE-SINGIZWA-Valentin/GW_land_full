import React from 'react';
import { ArrowRight, Calendar } from 'lucide-react';
import { BlogPost } from '@/data/blog';

interface BlogCardProps {
  post: BlogPost;
  onSelect?: (post: BlogPost) => void;
}

const formatDate = (dateStr: string): string => {
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? dateStr : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

export const BlogCard: React.FC<BlogCardProps> = ({ post, onSelect }) => {
  return (
    <article
      onClick={() => onSelect?.(post)}
      className="bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border border-slate-200/90 dark:border-slate-800 hover:border-brand-secondary/50 hover:-translate-y-0.5 shadow-xs hover:shadow-md transition-all duration-200 group flex flex-col justify-between h-full cursor-pointer"
    >
      <div>
        <div className="relative h-52 bg-slate-100 dark:bg-slate-800 overflow-hidden shrink-0">
          <img
            src={post.imageUrl}
            alt={post.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
          <span className="absolute bottom-3 left-3 text-[10px] tracking-wider font-bold uppercase px-2.5 py-1 rounded-md bg-brand-primary text-white z-10">
            {post.category}
          </span>
          {post.readTime && (
            <span className="absolute bottom-3 right-3 text-[10px] font-semibold px-2.5 py-1 rounded-md bg-slate-950/75 text-white z-10">
              {post.readTime}
            </span>
          )}
        </div>

        <div className="p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-400 dark:text-slate-500 mb-2.5">
            <div className="flex items-center gap-1.5">
              <Calendar size={13} className="text-brand-secondary" />
              <span>{formatDate(post.date)}</span>
            </div>
            {post.author && (
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
                {post.author.name}
              </span>
            )}
          </div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 leading-snug mb-2 line-clamp-2 group-hover:text-brand-primary dark:group-hover:text-brand-secondary transition-colors">
            {post.title}
          </h3>
          <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm leading-relaxed line-clamp-2">
            {post.excerpt}
          </p>
        </div>
      </div>

      <div className="px-5 sm:px-6 pb-5 pt-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-primary dark:text-brand-secondary group-hover:text-brand-secondary transition-colors">
          Read Article
          <ArrowRight size={14} className="transform group-hover:translate-x-1 transition-transform duration-200" />
        </span>
      </div>
    </article>
  );
};
