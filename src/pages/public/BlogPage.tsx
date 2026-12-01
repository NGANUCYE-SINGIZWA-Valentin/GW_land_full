import React, { useState, useMemo } from 'react';
import { Container } from '@/components/ui/Container';
import { BlogCard } from '@/components/ui/BlogCard';
import { BlogArticleModal } from '@/components/ui/BlogArticleModal';
import { blogPosts, BlogPost } from '@/data/blog';
import { SEO } from '@/components/seo/SEO';
import { BreadcrumbJsonLd } from '@/components/seo/JsonLd';
import { BreadcrumbNav } from '@/components/navigation/BreadcrumbNav';
import { Search, BookOpen, Calendar } from 'lucide-react';
import blogHeroImage from '@/assets/blog.jpg';

const CATEGORIES = [
  'All Articles',
  'Buying Guide',
  'Market Insights',
  'Selling Tips',
  'Property Investment',
  'Legal & Permits',
  'Architecture & Design',
];

export const BlogPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All Articles');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activePost, setActivePost] = useState<BlogPost | null>(null);

  const featuredPost = useMemo(() => {
    return blogPosts.find((p) => p.featured) || blogPosts[0];
  }, []);

  const filteredPosts = useMemo(() => {
    return blogPosts.filter((post) => {
      const matchesCategory =
        selectedCategory === 'All Articles' || post.category === selectedCategory;
      const query = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !query ||
        post.title.toLowerCase().includes(query) ||
        post.excerpt.toLowerCase().includes(query) ||
        post.category.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });
  }, [selectedCategory, searchQuery]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors duration-300 pb-32">
      <SEO pageKey="blog" />
      <BreadcrumbJsonLd
        items={[
          { label: 'Home', url: '/' },
          { label: 'Journal', url: '/blog' },
        ]}
      />

      {/* Hero Header */}
      <section className="relative pt-12 pb-14 text-white overflow-hidden bg-[#0B1526]">
        <img
          src={blogHeroImage}
          alt="GW LAND Real Estate Journal"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#070F1C]/80 via-[#0B1526]/70 to-[#070F1C]/90" />

        <Container className="relative z-10 text-center">
          <BreadcrumbNav
            variant="overlay"
            className="mb-4 justify-center"
            items={[
              { label: 'Home', href: '/' },
              { label: 'Journal' },
            ]}
          />
          <h1 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-white max-w-2xl mx-auto leading-tight mb-2">
            GW LAND Real Estate Journal
          </h1>
          <p className="text-xs sm:text-sm text-slate-200 max-w-lg mx-auto font-medium leading-relaxed mb-6">
            Land verification guides, zoning updates, and market commentary across Kigali &amp; Rwanda.
          </p>

          <div className="max-w-xl mx-auto relative">
            <div className="relative flex items-center">
              <Search className="absolute left-4 text-slate-400" size={18} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search articles by topic, keyword, or guide..."
                className="w-full pl-11 pr-16 py-3.5 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 text-sm font-medium shadow-xl border border-slate-200/70 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-secondary transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 text-xs font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </Container>
      </section>

      <Container className="pt-10">
        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 no-scrollbar mb-8">
          {CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-brand-primary text-white shadow-sm'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Featured Story */}
        {!searchQuery && selectedCategory === 'All Articles' && featuredPost && (
          <div
            onClick={() => setActivePost(featuredPost)}
            className="mb-12 bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-lg transition-all grid grid-cols-1 lg:grid-cols-12 group cursor-pointer"
          >
            <div className="lg:col-span-7 relative h-64 lg:h-auto overflow-hidden">
              <img
                src={featuredPost.imageUrl}
                alt={featuredPost.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
              />
              <span className="absolute top-4 left-4 text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-lg bg-brand-primary text-white shadow-sm">
                Featured Story
              </span>
            </div>
            <div className="lg:col-span-5 p-7 lg:p-9 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-3 text-xs font-semibold text-slate-400 mb-3">
                  <span className="text-brand-secondary font-bold uppercase tracking-wider">{featuredPost.category}</span>
                  <span>·</span>
                  <div className="flex items-center gap-1">
                    <Calendar size={13} /> {featuredPost.date}
                  </div>
                </div>
                <h2 className="font-display text-xl lg:text-2xl font-extrabold text-slate-900 dark:text-white leading-snug mb-3 group-hover:text-brand-primary dark:group-hover:text-brand-secondary transition-colors">
                  {featuredPost.title}
                </h2>
                <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed mb-6">
                  {featuredPost.excerpt}
                </p>
              </div>

              {featuredPost.author && (
                <div className="flex items-center gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <img
                    src={featuredPost.author.avatar}
                    alt={featuredPost.author.name}
                    className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                  />
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">{featuredPost.author.name}</p>
                    <p className="text-[11px] text-slate-400">{featuredPost.author.role}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Articles Grid */}
        {filteredPosts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPosts.map((post) => (
              <BlogCard key={post.id} post={post} onSelect={setActivePost} />
            ))}
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-12 text-center border border-slate-200 dark:border-slate-800 my-8">
            <BookOpen size={40} className="mx-auto text-slate-300 dark:text-slate-600 mb-3" />
            <h4 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-1">No articles found</h4>
            <p className="text-sm text-slate-400 max-w-sm mx-auto mb-4">
              We couldn't find any articles matching your search query. Try resetting your filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All Articles');
              }}
              className="text-xs font-bold text-brand-primary dark:text-brand-secondary hover:underline cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}
      </Container>

      <BlogArticleModal post={activePost} onClose={() => setActivePost(null)} />
    </div>
  );
};
