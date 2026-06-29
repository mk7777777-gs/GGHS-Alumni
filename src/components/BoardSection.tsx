import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Heart, 
  Eye, 
  MessageSquare, 
  Plus, 
  ArrowLeft, 
  Filter, 
  Search, 
  Trash2, 
  Calendar, 
  Smile,
  ShieldAlert,
  LogIn,
  Flower
} from 'lucide-react';
import { 
  collection, 
  doc, 
  setDoc,
  addDoc, 
  getDocs,
  getDoc,
  deleteDoc, 
  updateDoc, 
  query, 
  orderBy, 
  onSnapshot, 
  writeBatch,
  serverTimestamp,
  increment
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { BoardPost, Comment } from '../types';
import { INITIAL_POSTS } from '../data/mockData';

interface BoardSectionProps {
  onOpenAuth: () => void;
}

export default function BoardSection({ onOpenAuth }: BoardSectionProps) {
  const { currentUser, userProfile } = useAuth();
  
  const [posts, setPosts] = useState<BoardPost[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [filteredType, setFilteredType] = useState<'all' | 'notice' | 'free' | 'family'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPost, setSelectedPost] = useState<BoardPost | null>(null);
  
  // Real-time comments for selected post
  const [currentPostComments, setCurrentPostComments] = useState<Comment[]>([]);

  // Form states for creating a new post
  const [isWriting, setIsWriting] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<'notice' | 'free' | 'family'>('free');
  const [newContent, setNewContent] = useState('');

  // Form states for adding a comment
  const [commentText, setCommentText] = useState('');

  // Editing state for updating a post
  const [isEditingPost, setIsEditingPost] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editCategory, setEditCategory] = useState<'notice' | 'free' | 'family'>('free');

  // 1. Subscribe to Posts real-time
  useEffect(() => {
    const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'));
    
    const unsubscribe = onSnapshot(q, async (snapshot) => {
      if (snapshot.empty) {
        // Seed initial mockup data on first run if database is completely empty
        await seedMockData();
        return;
      }

      const fetched: BoardPost[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        fetched.push({
          id: docSnap.id,
          category: data.category,
          title: data.title,
          content: data.content,
          author: data.author,
          gradYear: data.gradYear,
          date: data.date,
          views: data.views || 0,
          likes: data.likes || 0,
          userId: data.userId,
          comments: [] // populated list on details screen
        });
      });
      
      setPosts(fetched);
      localStorage.setItem('local-posts', JSON.stringify(fetched));
      setLoadingPosts(false);
    }, (error) => {
      console.warn("Using offline fallback for posts due to DB permission/offline error:", error);
      const local = localStorage.getItem('local-posts');
      if (local) {
        setPosts(JSON.parse(local));
      } else {
        setPosts(INITIAL_POSTS);
        localStorage.setItem('local-posts', JSON.stringify(INITIAL_POSTS));
      }
      setLoadingPosts(false);
    });

    return () => unsubscribe();
  }, []);

  // 2. Subscribe to Comments for the active selectedPost
  useEffect(() => {
    if (!selectedPost) {
      setCurrentPostComments([]);
      return;
    }

    const commentsRef = collection(db, 'posts', selectedPost.id, 'comments');
    const unsub = onSnapshot(commentsRef, (snapshot) => {
      const comms: Comment[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        comms.push({
          id: docSnap.id,
          author: data.author,
          gradYear: data.gradYear,
          content: data.content,
          date: data.date,
          userId: data.userId
        });
      });
      setCurrentPostComments(comms);
      localStorage.setItem(`local-comments-${selectedPost.id}`, JSON.stringify(comms));
    }, (error) => {
      console.warn("Using offline comments due to permission error:", error);
      const localComs = localStorage.getItem(`local-comments-${selectedPost.id}`);
      if (localComs) {
        setCurrentPostComments(JSON.parse(localComs));
      } else {
        // Fallback to initial comments if post matches mock posts
        const mockMatch = INITIAL_POSTS.find(p => p.id === selectedPost.id);
        if (mockMatch) {
          setCurrentPostComments(mockMatch.comments);
        } else {
          setCurrentPostComments([]);
        }
      }
    });

    return () => unsub();
  }, [selectedPost]);

  // Seeding Database transactionally if empty
  const seedMockData = async () => {
    try {
      const batch = writeBatch(db);
      for (const item of INITIAL_POSTS) {
        const postRef = doc(db, 'posts', item.id);
        batch.set(postRef, {
          id: item.id,
          category: item.category,
          title: item.title,
          content: item.content,
          author: item.author,
          gradYear: item.gradYear,
          date: item.date,
          views: item.views,
          likes: item.likes,
          userId: 'system-seed-user-uid',
          createdAt: serverTimestamp()
        });

        // Seed default comments
        for (const comm of item.comments) {
          const commRef = doc(db, 'posts', item.id, 'comments', comm.id);
          batch.set(commRef, {
            id: comm.id,
            author: comm.author,
            gradYear: comm.gradYear,
            content: comm.content,
            date: comm.date,
            userId: 'system-seed-user-uid'
          });
        }
      }
      await batch.commit();
      console.log('Seeded Firestore with original mockup notices & free articles successfully.');
    } catch (err) {
      console.warn('Silent seeding fallback for posts database:', err);
    }
  };

  // 3. Handle Select Post and Increment Views
  const handleSelectPost = async (post: BoardPost) => {
    // Select immediately for responsive render
    setSelectedPost(post);

    // Increment locally
    const updated = posts.map(p => {
      if (p.id === post.id) {
        return { ...p, views: p.views + 1 };
      }
      return p;
    });
    setPosts(updated);
    localStorage.setItem('local-posts', JSON.stringify(updated));

    // Increment view count on server
    const postRef = doc(db, 'posts', post.id);
    try {
      await updateDoc(postRef, {
        views: increment(1)
      });
    } catch (err) {
      console.warn("Non-author view counter increment bypassed:", err);
    }
  };

  // 4. Increment Likes
  const handleLikePost = async (postId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentUser) {
      alert('공감(Like)을 표시하려면 먼저 동창회 로그인이 필요합니다!');
      onOpenAuth();
      return;
    }
    // Increment locally
    const updated = posts.map(p => {
      if (p.id === postId) {
        return { ...p, likes: p.likes + 1 };
      }
      return p;
    });
    setPosts(updated);
    localStorage.setItem('local-posts', JSON.stringify(updated));
    if (selectedPost && selectedPost.id === postId) {
      setSelectedPost({ ...selectedPost, likes: selectedPost.likes + 1 });
    }

    try {
      const postRef = doc(db, 'posts', postId);
      await updateDoc(postRef, {
        likes: increment(1)
      });
    } catch (err) {
      console.warn("Could not sync post like to Firestore, kept locally:", err);
    }
  };

  // 5. Submit New Post
  const handleCreatePostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !userProfile) {
      onOpenAuth();
      return;
    }

    if (!newTitle.trim() || !newContent.trim()) {
      alert('소식의 제목과 내용을 정성스럽게 작성해 주세요!');
      return;
    }

    const draftId = `post-${Date.now()}`;
    const newPostData = {
      id: draftId,
      category: newCategory,
      title: newTitle,
      content: newContent,
      author: userProfile.name,       // Locked to registered profile name
      gradYear: userProfile.gradYear, // Locked to registered profile grad-year
      date: new Date().toISOString().split('T')[0],
      views: 0,
      likes: 0,
      userId: currentUser.uid
    };

    // Optimistically load locally
    const local = localStorage.getItem('local-posts');
    const existing = local ? JSON.parse(local) : posts;
    const updated = [newPostData, ...existing];
    setPosts(updated);
    localStorage.setItem('local-posts', JSON.stringify(updated));

    // Reset variables
    setNewTitle('');
    setNewContent('');
    setIsWriting(false);

    try {
      await setDoc(doc(db, 'posts', draftId), {
        ...newPostData,
        createdAt: serverTimestamp()
      });
    } catch (err) {
      console.warn("Could not sync post to Cloud Firestore, saved locally:", err);
    }
  };

  // 6. Submit Comment
  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPost) return;

    if (!currentUser || !userProfile) {
      onOpenAuth();
      return;
    }

    if (!commentText.trim()) {
      alert('안부 나눔 내용을 작성해 주세요.');
      return;
    }

    const draftCommId = `comm-${Date.now()}`;
    const commentData = {
      id: draftCommId,
      author: userProfile.name,       // Locked to profile name
      gradYear: userProfile.gradYear, // Locked to profile grad-year
      content: commentText,
      date: new Date().toISOString().split('T')[0],
      userId: currentUser.uid
    };

    // Optimistically update locally
    const updatedComments = [...currentPostComments, commentData];
    setCurrentPostComments(updatedComments);
    localStorage.setItem(`local-comments-${selectedPost.id}`, JSON.stringify(updatedComments));
    setCommentText('');

    try {
      await setDoc(doc(db, 'posts', selectedPost.id, 'comments', draftCommId), commentData);
    } catch (err) {
      console.warn("Could not sync comment to Cloud Firestore, saved locally:", err);
    }
  };

  // 7. Delete Post (Only author can perform)
  const handleDeletePost = async (postId: string) => {
    if (!currentUser) return;
    if (window.confirm("정말로 이 정겨운 소식글을 목록에서 영구히 삭제하시겠습니까?")) {
      const updated = posts.filter(p => p.id !== postId);
      setPosts(updated);
      localStorage.setItem('local-posts', JSON.stringify(updated));
      setSelectedPost(null);

      try {
        await deleteDoc(doc(db, 'posts', postId));
      } catch (err) {
        console.warn("Could not sync post deletion to Cloud Firestore:", err);
      }
    }
  };

  // 8. Delete Comment (Only author can perform)
  const handleDeleteComment = async (commId: string) => {
    if (!selectedPost || !currentUser) return;
    if (window.confirm("이 안부 댓글을 삭제하시겠습니까?")) {
      const updated = currentPostComments.filter(c => c.id !== commId);
      setCurrentPostComments(updated);
      localStorage.setItem(`local-comments-${selectedPost.id}`, JSON.stringify(updated));

      try {
        await deleteDoc(doc(db, 'posts', selectedPost.id, 'comments', commId));
      } catch (err) {
        console.warn("Could not sync comment deletion to Cloud Firestore:", err);
      }
    }
  };

  // 9. Edit Post (Only author can perform)
  const handleEditPostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPost || !currentUser) return;
    if (!editTitle.trim() || !editContent.trim()) {
      alert('소식의 제목과 내용을 정성스럽게 작성해 주세요!');
      return;
    }

    const updatedPost: BoardPost = {
      ...selectedPost,
      title: editTitle,
      content: editContent,
      category: editCategory
    };

    const updatedList = posts.map(p => p.id === selectedPost.id ? updatedPost : p);
    setPosts(updatedList);
    localStorage.setItem('local-posts', JSON.stringify(updatedList));
    setSelectedPost(updatedPost);
    setIsEditingPost(false);

    try {
      const postRef = doc(db, 'posts', selectedPost.id);
      await updateDoc(postRef, {
        title: editTitle,
        content: editContent,
        category: editCategory
      });
    } catch (err) {
      console.warn("Could not sync post edits to Cloud Firestore, saved locally:", err);
    }
  };

  // Filter posts based on query and category selector
  const displayedPosts = posts.filter(post => {
    const matchesCategory = filteredType === 'all' || post.category === filteredType;
    const matchesSearch = 
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.gradYear.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div id="board-container" className="space-y-6 pb-16 animate-fade-in">
      
      {/* Back to list or Header */}
      {selectedPost ? (
        <div id="board-reader-view" className="space-y-6">
          <div className="flex items-center justify-between">
            <button 
              id="reader-back-btn"
              onClick={() => setSelectedPost(null)}
              className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-white border border-gray-150 hover:bg-plum-50 hover:border-plum-200 text-gray-700 hover:text-plum-900 transition-all text-sm font-medium shadow-3xs"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>목록으로 돌아가기</span>
            </button>

            {/* Render Delete / Edit post if the current user owns it or is admin */}
            {currentUser && (selectedPost.userId === currentUser.uid || userProfile?.role === 'admin') && !isEditingPost && (
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => {
                    setIsEditingPost(true);
                    setEditTitle(selectedPost.title);
                    setEditContent(selectedPost.content);
                    setEditCategory(selectedPost.category);
                  }}
                  className="inline-flex items-center space-x-1 px-4 py-2 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-xl text-xs font-semibold border border-amber-150 transition-colors cursor-pointer"
                  title="글 수정하기"
                >
                  <span>수정</span>
                </button>
                <button
                  id="delete-post-btn"
                  onClick={() => handleDeletePost(selectedPost.id)}
                  className="inline-flex items-center space-x-1 px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl text-xs font-semibold border border-rose-150 transition-colors"
                  title="글 삭제하기"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>삭제</span>
                </button>
              </div>
            )}
          </div>

          {/* Post Detail Body */}
          <article id={`board-article-${selectedPost.id}`} className="bg-white border border-plum-100 rounded-3xl p-6 sm:p-10 shadow-xs space-y-6">
            
            {isEditingPost ? (
              <form onSubmit={handleEditPostSubmit} className="space-y-4 animate-fade-in">
                <div className="border-b border-gray-100 pb-3 flex justify-between items-center">
                  <span className="text-xs font-serif font-bold text-plum-700">✍️ 작성하신 소식 글 수정</span>
                  <button 
                    type="button" 
                    onClick={() => setIsEditingPost(false)}
                    className="text-xs text-gray-400 hover:text-gray-600"
                  >
                    취소
                  </button>
                </div>
                <div>
                  <label className="block text-xs text-gray-500 font-semibold mb-1">소식 구분</label>
                  <select 
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value as any)}
                    className="w-full bg-neutral-50 border border-gray-250 rounded-xl px-3 py-2.5 outline-none focus:bg-white focus:border-plum-400 text-xs sm:text-sm text-gray-850 shadow-3xs font-bold"
                  >
                    <option value="free">자유게시판 (일상/수다)</option>
                    <option value="family">경조사 (경사/조사)</option>
                    <option value="notice">사무국 정식공지</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-500 font-semibold mb-1">소식 제목</label>
                  <input 
                    type="text" 
                    required
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full bg-neutral-50 border border-gray-250 rounded-xl px-4 py-3 outline-none focus:bg-white focus:border-plum-400 text-sm text-gray-850 font-serif font-bold shadow-3xs"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 font-semibold mb-1">소식 내용</label>
                  <textarea 
                    required
                    rows={8}
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    className="w-full bg-neutral-50 border border-gray-250 rounded-xl p-4 outline-none focus:bg-white focus:border-plum-400 text-sm text-gray-800 font-serif leading-relaxed shadow-3xs"
                  ></textarea>
                </div>
                <div className="flex justify-end space-x-2 pt-2 border-t border-gray-100">
                  <button 
                    type="button" 
                    onClick={() => setIsEditingPost(false)}
                    className="px-5 py-2.5 rounded-xl border border-gray-200 text-gray-500 font-semibold text-xs transition-colors hover:bg-gray-50"
                  >
                    취소
                  </button>
                  <button 
                    type="submit" 
                    className="px-6 py-2.5 rounded-xl bg-plum-600 hover:bg-plum-700 text-white font-bold text-xs transition-transform shadow-md"
                  >
                    수정 완료
                  </button>
                </div>
              </form>
            ) : (
              <>
                {/* Meta */}
                <div className="flex flex-wrap items-center gap-3 border-b border-gray-100 pb-5">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold font-serif shadow-3xs border ${
                    selectedPost.category === 'notice' 
                       ? 'bg-red-50 text-red-700 border-red-150' 
                      : selectedPost.category === 'family' 
                      ? 'bg-purple-50 text-purple-700 border-purple-150' 
                      : 'bg-rose-50 text-rose-700 border-rose-150'
                  }`}>
                    {selectedPost.category === 'notice' ? '공지사항' : selectedPost.category === 'family' ? '경조사' : '자유게시판'}
                  </span>
                  
                  <div className="flex items-center space-x-2 text-xs text-gray-500 font-serif">
                    <span>글쓴이:</span>
                    <span className="font-bold text-gray-800">{selectedPost.author}</span>
                    <span className="text-gray-400">({selectedPost.gradYear} 졸업)</span>
                    <span className="h-1 w-1 rounded-full bg-gray-300"></span>
                    <span>작성일: {selectedPost.date}</span>
                  </div>
                </div>

                {/* Title */}
                <h2 className="font-serif text-xl sm:text-3xl font-bold text-plum-950 leading-tight">
                  {selectedPost.title}
                </h2>

                {/* Main Content */}
                <div className="text-gray-700 text-sm sm:text-base leading-relaxed whitespace-pre-wrap font-serif min-h-[180px] bg-neutral-50/50 p-4 sm:p-8 rounded-2xl border border-gray-100">
                  {selectedPost.content}
                </div>
              </>
            )}

            {/* Social Actions (Like, Hits) */}
            <div className="flex items-center justify-between border-t border-b border-gray-100 py-4">
              <div className="flex items-center space-x-5 text-xs sm:text-sm text-gray-500">
                <span className="flex items-center space-x-1.5 font-serif">
                  <Eye className="w-4.5 h-4.5 text-gray-400" />
                  <span>조회 {selectedPost.views}회</span>
                </span>
                <span className="flex items-center space-x-1.5 font-serif">
                  <MessageSquare className="w-4.5 h-4.5 text-gray-400" />
                  <span>댓글 {currentPostComments.length}개</span>
                </span>
              </div>

              <button 
                id={`article-like-btn-${selectedPost.id}`}
                onClick={(e) => handleLikePost(selectedPost.id, e)}
                className="flex items-center space-x-2 px-5 py-2.5 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-600 font-semibold text-xs sm:text-sm transition-colors border border-rose-150 shadow-2xs"
              >
                <Heart className="w-4 h-4 fill-current text-rose-500 animate-pulse" />
                <span>공감 {selectedPost.likes}</span>
              </button>
            </div>

            {/* Comments Section */}
            <div className="space-y-6 pt-2">
              <h3 className="font-serif text-lg font-bold text-plum-950 flex items-center space-x-2">
                <span>소통의 끈 (댓글 한 줄)</span>
                <span className="text-xs sm:text-sm font-normal text-gray-400 font-serif">({currentPostComments.length}개의 안부)</span>
              </h3>

              {/* Comment timeline */}
              <div className="space-y-4">
                {currentPostComments.length === 0 ? (
                  <div className="text-center py-8 bg-gray-50/50 rounded-2xl border border-dashed border-gray-200 text-xs sm:text-sm text-gray-400 font-serif">
                    따뜻한 첫 댓글을 달아 다정한 안부를 나누어 주세요!
                  </div>
                ) : (
                  currentPostComments.map((comm) => (
                    <div key={comm.id} className="p-4 rounded-xl bg-plum-50/20 border border-plum-100/50 space-y-2 relative group">
                      <div className="flex items-center justify-between">
                        <div className="flex items-baseline space-x-2">
                          <span className="text-sm font-bold text-plum-900">{comm.author}</span>
                          <span className="text-xs font-serif text-gray-400">({comm.gradYear} 졸)</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-[10px] text-gray-400 font-mono">{comm.date}</span>
                          {currentUser && (comm.userId === currentUser.uid || userProfile?.role === 'admin') && (
                            <button
                              onClick={() => handleDeleteComment(comm.id)}
                              className="text-gray-400 hover:text-rose-600 p-0.5 rounded transition-colors"
                              title="댓글 삭제"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="text-xs sm:text-sm text-gray-700 leading-relaxed font-serif">
                        {comm.content}
                      </p>
                    </div>
                  ))
                )}
              </div>

              {/* Add Comment and wish form */}
              {currentUser ? (
                <form onSubmit={handleAddComment} className="bg-gray-50 p-4 sm:p-6 rounded-2xl border border-gray-150 space-y-4 animate-fade-in">
                  <span className="text-xs font-bold text-plum-900 block font-serif">
                    {userProfile?.name} 동창님의 따뜻한 안부 전갈
                  </span>
                  
                  <div>
                    <textarea 
                      required
                      rows={2}
                      placeholder="자매 동창들에게 전할 행복하고 기쁜 격려 메시지를 한 줄 적어 주세요."
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      className="w-full text-xs sm:text-sm bg-white border border-gray-200 rounded-xl p-3 outline-none focus:border-plum-400 text-gray-800 shadow-3xs"
                    ></textarea>
                  </div>

                  <div className="flex justify-end">
                    <button 
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-plum-600 hover:bg-plum-700 text-white font-semibold text-xs sm:text-sm shadow-md transition-all flex items-center space-x-1"
                    >
                      <Smile className="w-4 h-4" />
                      <span>안부 댓글 등록</span>
                    </button>
                  </div>
                </form>
              ) : (
                <div className="bg-plum-50/50 border border-plum-100 p-6 rounded-2xl text-center space-y-3.5">
                  <div className="flex justify-center text-plum-600">
                    <ShieldAlert className="w-8 h-8" />
                  </div>
                  <div className="space-y-1">
                    <h5 className="text-sm font-bold text-plum-950 font-serif">댓글을 남기려면 동창 로그인이 필요합니다</h5>
                    <p className="text-xs text-gray-500">정회원으로 로그인하여 그리운 자매들과 따뜻한 우애를 모아 보세요.</p>
                  </div>
                  <button
                    onClick={onOpenAuth}
                    type="button"
                    className="inline-flex items-center space-x-1.5 px-4 py-2 bg-plum-600 hover:bg-plum-700 text-white font-bold text-xs rounded-xl transition-all shadow-xs"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>회원가입 및 로그인하기</span>
                  </button>
                </div>
              )}

            </div>

          </article>
        </div>
      ) : isWriting ? (
        /* Write New Post Form Layout */
        <div id="board-writer-view" className="bg-white border border-plum-100 rounded-3xl p-6 sm:p-10 shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-gray-100 pb-4">
            <h2 className="font-serif text-lg sm:text-2xl font-bold text-plum-950">새로운 동창 소식 서식지</h2>
            <button 
              id="draft-cancel-btn"
              onClick={() => setIsWriting(false)}
              className="text-xs text-gray-400 hover:text-plum-600 font-serif"
            >
              취소하기
            </button>
          </div>

          <form onSubmit={handleCreatePostSubmit} className="space-y-5">
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-plum-50/20 p-5 rounded-2xl border border-plum-100/50">
              
              <div>
                <label className="block text-xs text-gray-500 font-semibold mb-1">소식 구분</label>
                <select 
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as any)}
                  className="w-full bg-white border border-gray-250 rounded-xl px-3 py-2.5 outline-none focus:border-plum-400 text-xs sm:text-sm text-gray-800 shadow-3xs"
                >
                  <option value="free">자유게시판 (일상/수다)</option>
                  <option value="family">경조사 (경사/조사)</option>
                  <option value="notice">사무국 정식공지</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-gray-400 font-semibold mb-1">나눔인 성명 (고정)</label>
                <div className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2.5 text-xs sm:text-sm text-gray-800 font-bold">
                  {userProfile?.name}
                </div>
              </div>

              <div>
                <label className="block text-xs text-gray-400 font-semibold mb-1">졸업기수 (고정)</label>
                <div className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2.5 text-xs sm:text-sm text-gray-800 font-bold">
                  {userProfile?.gradYear || '회원'} 졸업
                </div>
              </div>

            </div>

            <div>
              <label className="block text-xs text-gray-500 font-semibold mb-1">소식 제목</label>
              <input 
                type="text" 
                required
                placeholder="제목을 입력해 주세요 (목련과 친구들 소식 환영)"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full bg-gray-50 border border-gray-250 rounded-xl px-4 py-3 outline-none focus:bg-white focus:border-plum-400 text-sm text-gray-850 font-serif font-bold shadow-3xs"
              />
            </div>

            <div>
              <label className="block text-xs text-gray-500 font-semibold mb-1">내용 (정겨운 사연)</label>
              <textarea 
                required
                rows={8}
                placeholder="동창 선후배님들께 담아내실 따뜻한 사연, 모임 안건, 축하 전갈, 또는 부고 내용을 자세히 기재해 주세요."
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                className="w-full bg-gray-50 border border-gray-250 rounded-xl p-4 outline-none focus:bg-white focus:border-plum-400 text-sm text-gray-800 font-serif leading-relaxed shadow-3xs"
              ></textarea>
            </div>

            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-150">
              <button 
                type="button"
                onClick={() => setIsWriting(false)}
                className="px-6 py-2.5 rounded-xl border border-gray-200 text-gray-500 text-sm font-medium hover:bg-gray-100 transition-colors"
              >
                닫기
              </button>
              <button 
                type="submit"
                className="px-7 py-2.5 rounded-xl bg-plum-600 hover:bg-plum-700 text-white font-bold text-sm shadow-md transition-all flex items-center space-x-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>나눔 소식 발행</span>
              </button>
            </div>

          </form>
        </div>
      ) : (
        /* Standard board list view */
        <div id="board-list-view" className="space-y-6">
          
          {/* Quick Stats & Controls Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-plum-100 p-4 rounded-2xl shadow-3xs">
            
            {/* Filter tags group */}
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { type: 'all', label: '전체 이야기' },
                { type: 'notice', label: '공지사항' },
                { type: 'free', label: '자유사랑방' },
                { type: 'family', label: '가족경조사' }
              ].map((pill) => (
                <button
                  key={pill.type}
                  id={`board-tab-${pill.type}`}
                  onClick={() => setFilteredType(pill.type as any)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    filteredType === pill.type 
                      ? 'bg-plum-600 text-white shadow-2xs' 
                      : 'text-gray-500 hover:text-plum-700 hover:bg-plum-50'
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>

            {/* Trigger Write New Post Button */}
            <button 
              id="write-post-trigger-btn"
              onClick={() => {
                if (!currentUser) {
                  onOpenAuth();
                } else {
                  setIsWriting(true);
                }
              }}
              className="flex items-center space-x-1.5 px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition-all self-start sm:self-auto"
            >
              <Plus className="w-4.5 h-4.5" />
              <span>새로운 동착 소식 쓰기</span>
            </button>
            
          </div>

          {/* Search bar inside Board */}
          <div className="relative w-full">
            <input 
              type="text"
              placeholder="제목, 글쓴이, 졸업기수 중 검색..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-gray-200 rounded-xl pl-11 pr-5 py-3 text-sm focus:border-plum-400 outline-none text-gray-800 shadow-2xs font-serif"
            />
            <Search className="w-5 h-5 text-gray-400 absolute left-4 top-3.5" />
          </div>

          {/* Table list elements */}
          {loadingPosts ? (
            <div className="text-center py-16 text-gray-400 font-serif text-sm">
              <Flower className="w-8 h-8 animate-spin text-plum-600 mx-auto mb-2" />
              <span>동창생들의 실시간 정겨운 소식을 받아오고 있습니다...</span>
            </div>
          ) : (
            <div className="bg-white border border-plum-100 rounded-3xl overflow-hidden shadow-xs">
              
              <div className="divide-y divide-gray-100">
                {displayedPosts.length === 0 ? (
                  <div className="text-center py-16 text-gray-400 font-serif text-sm">
                    검색 조건에 맞는 정겨운 동창 소식이 없네요.
                  </div>
                ) : (
                  displayedPosts.map((post) => {
                    const isNotice = post.category === 'notice';
                    const isFamily = post.category === 'family';
                    const isFeeNotice = post.id === 'notice-fee';
                    
                    return (
                      <div 
                        key={post.id} 
                        id={`board-row-${post.id}`}
                        onClick={() => handleSelectPost(post)}
                        className={`p-5 sm:p-6 hover:bg-plum-50/20 cursor-pointer transition-all duration-150 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                          isFeeNotice
                            ? 'bg-amber-50/30 border-l-4 border-l-brand-500 shadow-2xs'
                            : isNotice 
                            ? 'bg-red-50/15' 
                            : ''
                        }`}
                      >
                        <div className="space-y-2 flex-1">
                          
                          {/* Title and tags */}
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold font-serif shadow-3xs border ${
                              isFeeNotice
                                ? 'bg-brand-100 text-brand-850 border-brand-200 font-extrabold'
                                : isNotice 
                                ? 'bg-red-50 text-red-700 border-red-100' 
                                : isFamily 
                                ? 'bg-purple-50 text-purple-700 border-purple-100' 
                                : 'bg-rose-50 text-rose-700 border-rose-100'
                            }`}>
                              {isFeeNotice ? '📌 필독 · 회비납부안내' : isNotice ? '공지사항' : isFamily ? '경조사' : '자유게시판'}
                            </span>
                            
                            <h4 className={`text-sm sm:text-base font-bold font-serif leading-snug hover:text-plum-800 transition-colors ${
                              isFeeNotice ? 'text-brand-950 font-extrabold' : 'text-gray-850'
                            }`}>
                              {post.title}
                            </h4>
                          </div>

                          {/* Summary lines */}
                          <p className="text-xs text-gray-500 line-clamp-1 font-serif">
                            {post.content}
                          </p>

                          {/* Footer details row */}
                          <div className="flex items-center space-x-2.5 text-xs text-gray-400 font-serif">
                            <span className="font-semibold text-gray-600">{post.author}</span>
                            <span>({post.gradYear} 졸)</span>
                            <span className="h-1 w-1 bg-gray-200 rounded-full"></span>
                            <span className="flex items-center space-x-1">
                              <Calendar className="w-3.5 h-3.5" />
                              <span>{post.date}</span>
                            </span>
                          </div>

                        </div>

                        {/* Hits / Likes counter bento style */}
                        <div className="flex items-center justify-end space-x-4 self-end sm:self-auto text-xs text-gray-400 font-mono">
                          <div className="text-center bg-gray-50 px-2.5 py-1.5 rounded-xl border border-gray-100">
                            <span className="block text-gray-400 text-[9px] uppercase tracking-wider font-semibold">VIEW</span>
                            <span className="block font-bold text-gray-700">{post.views}</span>
                          </div>
                          <button 
                            id={`row-like-trigger-${post.id}`}
                            onClick={(e) => handleLikePost(post.id, e)}
                            className="text-center bg-rose-50/70 border border-rose-100 px-2.5 py-1.5 rounded-xl hover:bg-rose-100 transition-colors text-rose-600"
                          >
                            <span className="block text-[9px] uppercase tracking-wider font-semibold font-serif">LIKE</span>
                            <span className="block font-bold flex items-center justify-center space-x-0.5">
                              <Heart className="w-3 h-3 fill-current text-rose-500 inline-block" />
                              <span>{post.likes}</span>
                            </span>
                          </button>
                        </div>

                      </div>
                    );
                  })
                )}
              </div>

            </div>
          )}

        </div>
      )}

    </div>
  );
}
