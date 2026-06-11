'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import axios from 'axios';
import { motion } from 'framer-motion';
import {
  FaLinkedinIn,
  FaTwitter,
  FaInstagram,
  FaFacebookF,
  FaArrowLeft,
  FaCalendarAlt,
  FaClock,
} from 'react-icons/fa';
import { FiChevronRight } from 'react-icons/fi';
import SEO from '@/components/Seo';
import { getAllBlogs } from '@/service/BlogPage.service';
import { VITE_BACKEND_URL } from '@/config';

const toSlug = (title = '') =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const estimateReadTime = (text = '') => {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
};

const getInitials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');

async function fetchAuthorBySlug(slug) {
  const urls = [
    `${VITE_BACKEND_URL}/authors/slug/${slug}`,
    `${VITE_BACKEND_URL}/author/${slug}`,
    `${VITE_BACKEND_URL}/authors/${slug}`,
  ];

  for (const url of urls) {
    try {
      const { data } = await axios.get(url);
      const author = data?.data ?? data?.author ?? data;
      if (author?.name || author?.title) return author;
    } catch {
      // try next endpoint
    }
  }
  return null;
}

export default function AuthorPage() {
  const { slug } = useParams();
  const router = useRouter();
  const [author, setAuthor] = useState(null);
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  useEffect(() => {
    let active = true;

    (async () => {
      setLoading(true);
      try {
        const [authorData, blogsRes] = await Promise.all([
          fetchAuthorBySlug(slug),
          getAllBlogs().catch(() => ({ blogs: [] })),
        ]);

        const allBlogs = blogsRes?.blogs || [];
        const authorBlogs = allBlogs.filter((blog) => {
          const blogAuthorSlug = blog.authorSlug || toSlug(blog.author || '');
          return blogAuthorSlug === slug;
        });

        if (!active) return;

        if (authorData) {
          setAuthor(authorData);
          setBlogs(authorData.blogs?.length ? authorData.blogs : authorBlogs);
        } else if (authorBlogs.length) {
          const first = authorBlogs[0];
          setAuthor({
            name: first.author,
            slug,
            bio: first.authorBio || 'Beauty writer at Glamstreet.',
            image: first.authorImage || null,
          });
          setBlogs(authorBlogs);
        } else {
          setAuthor(null);
          setBlogs([]);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [slug]);

  const socialLinks = useMemo(
    () => [
      { key: 'facebook', Icon: FaFacebookF, href: author?.socialLinks?.facebook },
      { key: 'instagram', Icon: FaInstagram, href: author?.socialLinks?.instagram },
      { key: 'linkedin', Icon: FaLinkedinIn, href: author?.socialLinks?.linkedin },
      { key: 'twitter', Icon: FaTwitter, href: author?.socialLinks?.twitter },
    ].filter((item) => item.href),
    [author]
  );

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-pink-200 border-t-[#C2185B] rounded-full animate-spin" />
      </div>
    );
  }

  if (!author) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
        <p className="text-gray-500 mb-4">Author not found.</p>
        <button
          onClick={() => router.push('/blogs')}
          className="text-[#C2185B] font-medium hover:underline"
        >
          ← Back to Blogs
        </button>
      </div>
    );
  }

  return (
    <>
      <SEO
        title={`${author.name} | Author`}
        description={author.bio || `Articles by ${author.name} on Glamstreet.`}
        author="theglamstreet.in"
      />

      <div className="bg-gray-50 min-h-screen">
        <div className="max-w-5xl mx-auto px-4 py-8">
          <button
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-[#C2185B] mb-6"
          >
            <FaArrowLeft size={12} /> Back
          </button>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl border border-pink-100 p-6 md:p-10 mb-8"
          >
            <div className="flex flex-col md:flex-row gap-6 items-start">
              {author.image ? (
                <img
                  src={author.image}
                  alt={author.name}
                  className="w-28 h-28 rounded-full object-cover border-4 border-pink-50"
                />
              ) : (
                <div className="w-28 h-28 rounded-full bg-pink-100 text-[#C2185B] flex items-center justify-center text-3xl font-bold">
                  {getInitials(author.name)}
                </div>
              )}

              <div className="flex-1">
                <h1 className="font-playfair text-3xl md:text-4xl font-bold text-gray-900 mb-3">
                  {author.name}
                </h1>
                {author.bio && (
                  <p className="text-gray-600 leading-relaxed max-w-2xl">{author.bio}</p>
                )}

                {socialLinks.length > 0 && (
                  <div className="flex gap-3 mt-5">
                    {socialLinks.map(({ key, Icon, href }) => (
                      <a
                        key={key}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-10 h-10 rounded-full border border-pink-100 flex items-center justify-center text-[#C2185B] hover:bg-pink-50"
                      >
                        <Icon size={16} />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>

          <div>
            <h2 className="font-playfair text-2xl font-bold text-gray-900 mb-5">
              Articles by {author.name}
            </h2>

            {blogs.length === 0 ? (
              <p className="text-gray-400">No articles published yet.</p>
            ) : (
              <div className="space-y-4">
                {blogs.map((blog) => {
                  const blogSlug = blog.slug || toSlug(blog.title);
                  const excerpt = (blog.excerpt || blog.content || '')
                    .replace(/<[^>]+>/g, '')
                    .slice(0, 140);

                  return (
                    <motion.button
                      key={blog.id || blogSlug}
                      onClick={() => router.push(`/blog/${blogSlug}`)}
                      className="w-full text-left bg-white rounded-2xl border border-gray-100 hover:border-pink-200 p-5 transition-all group"
                      whileHover={{ y: -2 }}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="font-semibold text-gray-900 group-hover:text-[#C2185B] transition-colors">
                            {blog.title}
                          </h3>
                          {excerpt && (
                            <p className="text-sm text-gray-500 mt-2 line-clamp-2">{excerpt}</p>
                          )}
                          <div className="flex items-center gap-4 mt-3 text-xs text-gray-400">
                            {blog.date && (
                              <span className="inline-flex items-center gap-1">
                                <FaCalendarAlt size={11} />
                                {new Date(blog.date).toLocaleDateString()}
                              </span>
                            )}
                            <span className="inline-flex items-center gap-1">
                              <FaClock size={11} />
                              {estimateReadTime(blog.content || excerpt)} min read
                            </span>
                          </div>
                        </div>
                        <FiChevronRight className="text-gray-300 group-hover:text-[#C2185B] mt-1 shrink-0" />
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
