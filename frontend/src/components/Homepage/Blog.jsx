import React from 'react';
import { Calendar, ArrowRight } from 'lucide-react';

const Blog = () => {
  const blogPosts = [
    {
      id: 1,
      title: 'San Jose Community Development Update',
      date: '2026-04-25',
      category: 'News',
      excerpt: 'Latest updates on our community development initiatives and infrastructure projects across San Jose.',
      image: null,
    },
    {
      id: 2,
      title: 'Tourism Guide: Exploring Local Attractions',
      date: '2026-04-20',
      category: 'Tourism',
      excerpt: 'Discover the hidden gems and must-visit locations in San Jose that showcase our rich cultural heritage.',
      image: null,
    },
    {
      id: 3,
      title: 'Environmental Conservation Efforts',
      date: '2026-04-15',
      category: 'Environment',
      excerpt: 'Join us in our mission to preserve and protect our natural resources for future generations.',
      image: null,
    },
  ];

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  return (
    <div className="py-16 px-4 sm:px-6 lg:px-8 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">Latest News & Updates</h2>
          <p className="text-xl text-gray-600">
            Stay informed with the latest happenings in San Jose
          </p>
        </div>

        {/* Blog Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {blogPosts.map((post) => (
            <article
              key={post.id}
              className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300 flex flex-col"
            >
              {/* Image Placeholder */}
              <div className="h-48 bg-linear-to-br from-blue-400 to-blue-600 flex items-center justify-center">
                {post.image ? (
                  <img
                    src={post.image}
                    alt={post.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-center text-white">
                    <div className="text-6xl mb-2">📸</div>
                    <p className="text-sm">Image placeholder</p>
                  </div>
                )}
              </div>

              {/* Content */}
              <div className="p-6 flex flex-col grow">
                {/* Category & Date */}
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-semibold text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                    {post.category}
                  </span>
                  <div className="flex items-center text-gray-500 text-sm">
                    <Calendar className="w-4 h-4 mr-1" />
                    {formatDate(post.date)}
                  </div>
                </div>

                {/* Title */}
                <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2">
                  {post.title}
                </h3>

                {/* Excerpt */}
                <p className="text-gray-600 text-sm mb-4 line-clamp-3 grow">
                  {post.excerpt}
                </p>

                {/* Read More Button */}
                <button className="inline-flex items-center text-blue-600 font-semibold hover:text-blue-800 transition-colors duration-200">
                  Read More
                  <ArrowRight className="w-4 h-4 ml-2" />
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* View All Button */}
        <div className="text-center mt-12">
          <button className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg transition-colors duration-200">
            View All Posts
          </button>
        </div>
      </div>
    </div>
  );
};

export default Blog;
