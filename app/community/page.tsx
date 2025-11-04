'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { db, CommunityPost } from '@/lib/db';

export default function CommunityPage() {
  const router = useRouter();
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [content, setContent] = useState('');
  const [userName, setUserName] = useState('');

  useEffect(() => {
    loadUserAndPosts();
  }, []);

  const loadUserAndPosts = async () => {
    try {
      const user = await db.user.toCollection().first();
      if (user) {
        setUserName(user.name);
      }

      const allPosts = await db.communityPosts.orderBy('createdAt').reverse().toArray();
      setPosts(allPosts);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const handleAddPost = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!content.trim()) return;

    try {
      await db.communityPosts.add({
        authorName: userName || 'Anonymous',
        content: content.trim(),
        createdAt: new Date(),
        synced: false,
      });

      setShowAddModal(false);
      setContent('');
      loadUserAndPosts();
    } catch (error) {
      console.error('Error adding post:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-blue-500 text-white p-4">
        <button onClick={() => router.back()} className="mb-4">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-2xl font-bold">Driver Community</h1>
        <p className="text-sm opacity-90">Connect with fellow drivers</p>
      </div>

      {/* Community Feed */}
      <div className="p-4 space-y-4">
        {posts.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <p>No posts yet</p>
            <p className="text-sm">Be the first to share something!</p>
          </div>
        ) : (
          posts.map((post) => (
            <div key={post.id} className="bg-white rounded-xl p-4 shadow">
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0">
                  {post.authorName.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-gray-800">{post.authorName}</h3>
                    <span className="text-xs text-gray-500">
                      {new Date(post.createdAt).toLocaleDateString('en-IN', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  <p className="text-gray-700 whitespace-pre-wrap">{post.content}</p>
                  {post.location && (
                    <p className="text-sm text-blue-500 mt-2">📍 {post.location}</p>
                  )}
                  {!post.synced && (
                    <span className="text-xs text-orange-500 mt-2 inline-block">
                      ● Pending sync
                    </span>
                  )}

                  <div className="flex gap-4 mt-3 pt-3 border-t border-gray-100">
                    <button className="flex items-center gap-1 text-gray-600 hover:text-blue-500">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5"
                        />
                      </svg>
                      <span className="text-sm">Helpful</span>
                    </button>
                    <button className="flex items-center gap-1 text-gray-600 hover:text-blue-500">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                        />
                      </svg>
                      <span className="text-sm">Comment</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Post Button */}
      <button
        onClick={() => setShowAddModal(true)}
        className="fixed bottom-24 right-6 w-16 h-16 bg-blue-500 text-white rounded-full shadow-lg flex items-center justify-center text-3xl active:scale-95 transition"
      >
        +
      </button>

      {/* Add Post Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-end z-50">
          <div className="bg-white rounded-t-3xl p-6 w-full">
            <h2 className="text-xl font-bold mb-4">Share with Community</h2>

            <form onSubmit={handleAddPost} className="space-y-4">
              <div>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
                  placeholder="Share your experience, tips, or ask for help..."
                  rows={6}
                  required
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-3 bg-gray-200 text-gray-700 rounded-lg font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-blue-500 text-white rounded-lg font-medium"
                >
                  Post
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
