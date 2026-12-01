import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Container } from '@/components/ui/Container';
import { BlogCard } from '@/components/ui/BlogCard';
import { BlogArticleModal } from '@/components/ui/BlogArticleModal';
import { blogPosts, BlogPost } from '@/data/blog';
import { ArrowRight } from 'lucide-react';

export const BlogSection: React.FC = () => {
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);

  return (
    <section
      id="blog"
      className="pt-16 pb-28 sm:pb-36 bg-slate-50/70 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors duration-300"
    >
      <Container>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-secondary mb-2">
              GW LAND Journal
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Land Insights &amp; Buyer Guides
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1.5 max-w-xl">
              Practical guidance on Rwandan land verification, zoning classifications, and market trends.
            </p>
          </div>
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-sm font-bold text-brand-primary dark:text-brand-secondary hover:underline whitespace-nowrap"
          >
            All Articles
            <ArrowRight size={15} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {blogPosts.slice(0, 3).map((post) => (
            <BlogCard key={post.id} post={post} onSelect={setSelectedPost} />
          ))}
        </div>

        <div className="flex justify-center mt-10">
          <Link
            to="/blog"
            className="group inline-flex items-center justify-center gap-2 bg-brand-primary hover:bg-brand-primary-hover text-white font-bold text-sm px-7 py-3.5 rounded-xl transition-all duration-200 shadow-sm hover:shadow-md cursor-pointer"
          >
            View All Articles
            <ArrowRight size={15} className="transform group-hover:translate-x-1 transition-transform duration-200" />
          </Link>
        </div>
      </Container>

      <BlogArticleModal post={selectedPost} onClose={() => setSelectedPost(null)} />
    </section>
  );
};
