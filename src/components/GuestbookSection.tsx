import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  Send, 
  ShieldAlert, 
  Heart, 
  Calendar, 
  Smile, 
  Star, 
  Trash2, 
  Flower,
  LogIn 
} from 'lucide-react';
import { 
  collection, 
  doc, 
  setDoc,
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
import { GuestbookEntry } from '../types';
import { INITIAL_GUESTBOOK } from '../data/mockData';

interface GuestbookSectionProps {
  onOpenAuth: () => void;
}

export default function GuestbookSection({ onOpenAuth }: GuestbookSectionProps) {
  const { currentUser, userProfile } = useAuth();
  
  const [entries, setEntries] = useState<GuestbookEntry[]>([]);
  const [loadingEntries, setLoadingEntries] = useState(true);
  const [content, setContent] = useState('');
  const [showForm, setShowForm] = useState(false);

  // Background color preset array to cycle between beautifully
  const colorPresets = [
    'bg-rose-50/70 border-rose-150 text-rose-950',
    'bg-pink-50/70 border-pink-150 text-pink-950',
    'bg-purple-50/70 border-purple-150 text-purple-950',
    'bg-amber-50/70 border-amber-150 text-amber-950',
    'bg-emerald-50/60 border-emerald-150 text-emerald-950'
  ];

  // 1. Subscribe to Guestbook entries live
  useEffect(() => {
    const q = query(collection(db, 'guestbook'), orderBy('createdAt', 'desc'));
    
    const unsubscribe = onSnapshot(q, async (snapshot) => {
      if (snapshot.empty) {
        // Seed database if empty
        await seedMockGuestbook();
        return;
      }

      const fetched: any[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        fetched.push({
          id: docSnap.id,
          author: data.author,
          gradYear: data.gradYear,
          content: data.content,
          date: data.date,
          bgColor: data.bgColor || 'bg-rose-50/70 border-rose-150',
          likes: data.likes || 0,
          userId: data.userId
        });
      });
      setEntries(fetched);
      localStorage.setItem('local-guestbook', JSON.stringify(fetched));
      setLoadingEntries(false);
    }, (error) => {
      console.warn("Using offline localStorage fallback for guestbook reads due to DB permission error:", error);
      const local = localStorage.getItem('local-guestbook');
      if (local) {
        setEntries(JSON.parse(local));
      } else {
        setEntries(INITIAL_GUESTBOOK);
        localStorage.setItem('local-guestbook', JSON.stringify(INITIAL_GUESTBOOK));
      }
      setLoadingEntries(false);
    });

    return () => unsubscribe();
  }, []);

  // Sync / Seed initial mockup guestbook entries
  const seedMockGuestbook = async () => {
    try {
      const batch = writeBatch(db);
      INITIAL_GUESTBOOK.forEach((entry, idx) => {
        const entryRef = doc(db, 'guestbook', entry.id);
        const presetColor = colorPresets[idx % colorPresets.length];
        batch.set(entryRef, {
          id: entry.id,
          author: entry.author,
          gradYear: entry.gradYear,
          content: entry.content,
          date: entry.date,
          bgColor: entry.bgColor || presetColor,
          likes: entry.likes || 0,
          userId: 'system-seed-user-uid',
          createdAt: serverTimestamp()
        });
      });
      await batch.commit();
      console.log('Seeded original Guestbook entries successfully.');
    } catch (err) {
      console.warn('Silent fallback for guestbook seed to Firestore:', err);
    }
  };

  // 2. Add New Guestbook Entry
  const handleCreateEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !userProfile) {
      onOpenAuth();
      return;
    }

    if (!content.trim()) {
      alert('동창회 후배 자매님들을 위해 따뜻한 사랑방 안부를 작성해 주세요!');
      return;
    }

    const randomColor = colorPresets[Math.floor(Math.random() * colorPresets.length)];
    const draftId = `guest-${Date.now()}`;
    const newEntryData = {
      id: draftId,
      author: userProfile.name,       // Verified locked author name
      gradYear: userProfile.gradYear, // Verified locked graduation year
      content: content,
      date: new Date().toISOString().split('T')[0],
      bgColor: randomColor,
      likes: 0,
      userId: currentUser.uid
    };

    // Optimistically update locally
    const local = localStorage.getItem('local-guestbook');
    const existing = local ? JSON.parse(local) : entries;
    const updated = [newEntryData, ...existing];
    setEntries(updated);
    localStorage.setItem('local-guestbook', JSON.stringify(updated));

    setContent('');
    setShowForm(false);

    try {
      await setDoc(doc(db, 'guestbook', draftId), {
        ...newEntryData,
        createdAt: serverTimestamp()
      });
    } catch (err) {
      console.warn("Could not save guestbook entry to Cloud Firestore, saved locally:", err);
    }
  };

  // 3. Like/Upvote Guesbook Entry
  const handleLikeEntry = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentUser) {
      alert('방명록 공감을 표시하려면 먼저 동창회 로그인이 필요합니다!');
      onOpenAuth();
      return;
    }
    // Optimistically update locally
    const updated = entries.map(entry => {
      if (entry.id === id) {
        return { ...entry, likes: entry.likes + 1 };
      }
      return entry;
    });
    setEntries(updated);
    localStorage.setItem('local-guestbook', JSON.stringify(updated));

    try {
      const entryRef = doc(db, 'guestbook', id);
      await updateDoc(entryRef, {
        likes: increment(1)
      });
    } catch (err) {
      console.warn("Failed to sync like guestbook element to Firestore:", err);
    }
  };

  // 4. Delete Entry (Writer or admin)
  const handleDeleteEntry = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm("정말로 이 방명록 노트를 삭제하시겠습니까?")) {
      const updated = entries.filter(entry => entry.id !== id);
      setEntries(updated);
      localStorage.setItem('local-guestbook', JSON.stringify(updated));

      try {
        await deleteDoc(doc(db, 'guestbook', id));
      } catch (err) {
        console.warn("Could not sync deletion of guestbook entry to Firestore:", err);
      }
    }
  };

  return (
    <div id="guestbook-container" className="space-y-6 pb-16 animate-fade-in">
      
      {/* Billboard */}
      <div id="guestbook-billboard" className="bg-gradient-to-br from-plum-600 via-plum-700 to-plum-800 text-white rounded-3xl p-6 sm:p-10 shadow-md">
        <div className="max-w-3xl space-y-4">
          <span className="flex items-center space-x-1 px-2.5 py-1 rounded-full bg-white/10 border border-white/10 text-[10px] sm:text-xs font-serif font-bold tracking-widest text-brand-100 self-start w-fit uppercase">
            <BookOpen className="w-3.5 h-3.5 animate-pulse" />
            <span>Virtual Visitor Guestbook</span>
          </span>
          <h2 className="font-serif text-xl sm:text-3xl font-bold leading-tight">
            동창회 방명록 (소중한 흔적)
          </h2>
          <p className="text-xs sm:text-base text-plum-100 leading-relaxed font-light">
            여고 교실 뒷문을 두드리던 반가움 그대로, 머무르는 안부를 남겨주세요. 선후배 자매님들의 한마디가 우리 동창회에 피어나는 따스한 목련 꽃망울이 됩니다.
          </p>
          <div className="pt-2">
            {!showForm ? (
              <button 
                id="toggle-write-guest-btn"
                onClick={() => {
                  if (!currentUser) {
                    onOpenAuth();
                  } else {
                    setShowForm(true);
                  }
                }}
                className="px-6 py-2.5 bg-white text-plum-950 font-bold rounded-xl text-xs sm:text-sm hover:bg-brand-50 hover:shadow-lg transition-all"
              >
                한 줄 방명록 작성하기
              </button>
            ) : (
              <button 
                id="toggle-write-guest-close-btn"
                onClick={() => setShowForm(false)}
                className="px-6 py-2.5 bg-white/10 text-white border border-white/20 font-bold rounded-xl text-xs sm:text-sm hover:bg-white/15 transition-all"
              >
                작성기 숨기기
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Write form container toggling */}
      {showForm && currentUser && (
        <form 
          onSubmit={handleCreateEntry}
          id="guest-write-form"
          className="bg-white border-2 border-plum-150 p-5 sm:p-8 rounded-2xl shadow-md space-y-4 animate-fade-in"
        >
          <div className="flex items-center justify-between border-b border-gray-150 pb-3">
            <div className="flex items-center space-x-1.5">
              <Star className="w-4 h-4 text-brand-500 fill-current" />
              <h4 className="font-serif text-sm sm:text-base font-bold text-plum-900">우리들의 흔적 지어 담기</h4>
            </div>
            <span className="text-[10px] text-gray-400 font-mono">가장 고결한 순간의 안부</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-plum-50/20 p-4 rounded-xl border border-plum-100/50">
            <div>
              <label className="block text-xs text-gray-500 font-semibold mb-1">작성인 성명 (고정)</label>
              <div className="font-bold text-sm text-plum-950 py-2.5">{userProfile?.name}</div>
            </div>
            
            <div>
              <label className="block text-xs text-gray-500 font-semibold mb-1">졸업기수 (고정)</label>
              <div className="font-bold text-sm text-plum-950 py-2.5">{userProfile?.gradYear || '정회원'} 졸업기수</div>
            </div>
          </div>

          <div>
            <label className="block text-xs text-gray-500 font-semibold mb-1">전하고 싶은 안부 한마디</label>
            <textarea 
              required
              rows={4}
              placeholder="예: 경산여고 동창회 화이팅입니다! 15기 졸업생들도 다들 잘 지내고 있죠? 언제나 교훈이었던 '참되고 복되게'를 마음속에 이정표 삼아 행복하게 살아갑니다. 후배님들도 화이팅!"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 outline-none focus:bg-white focus:border-plum-400 text-sm font-serif leading-relaxed shadow-3xs text-gray-800"
            ></textarea>
          </div>

          <div className="flex justify-end space-x-2 pt-3 border-t border-gray-100">
            <button 
              type="button" 
              onClick={() => setShowForm(false)}
              className="px-5 py-2.5 border border-gray-200 hover:bg-neutral-100 rounded-xl text-xs sm:text-sm text-gray-500 font-medium"
            >
              닫기
            </button>
            <button 
              type="submit"
              className="px-6 py-2.5 bg-plum-600 hover:bg-plum-700 text-white font-bold rounded-xl text-xs sm:text-sm shadow-sm flex items-center space-x-2"
            >
              <Send className="w-3.5 h-3.5" />
              <span>안부 전송 및 등록</span>
            </button>
          </div>
        </form>
      )}

      {/* Sticky Notes style grid visitor book */}
      {loadingEntries ? (
        <div className="text-center py-16 text-gray-400 font-serif text-sm">
          <Flower className="w-8 h-8 animate-spin text-plum-600 mx-auto mb-2" />
          <span>목련 아래 자매들의 방명록을 정겹게 읽어들이고 있습니다...</span>
        </div>
      ) : (
        <div id="sticky-notes-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {entries.map((entry) => (
            <div 
              key={entry.id} 
              id={`guestbook-sticky-${entry.id}`}
              className={`p-6 rounded-2xl border flex flex-col justify-between space-y-4 hover:scale-[1.01] hover:-rotate-1/2 transition-transform duration-200 shadow-3xs ${entry.bgColor}`}
            >
              {/* Memo Body */}
              <div className="space-y-2">
                <div className="flex items-center justify-between border-b border-gray-500/10 pb-2">
                  <div className="flex items-baseline space-x-1">
                    <span className="text-sm font-bold">{entry.author}</span>
                    <span className="text-[10px] opacity-70">({entry.gradYear} 졸)</span>
                  </div>
                  <div className="flex items-center space-x-1.5 text-[9px] opacity-65 font-mono">
                    <Calendar className="w-3 h-3" />
                    <span>{entry.date}</span>
                    {currentUser && ((entry as any).userId === currentUser.uid || userProfile?.role === 'admin') && (
                      <button
                        onClick={(e) => handleDeleteEntry(entry.id, e)}
                        className="text-gray-500 hover:text-red-700 p-0.5 rounded transition-colors"
                        title="내 흔적 삭제"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
                
                <p className="text-xs sm:text-sm font-serif leading-relaxed font-light whitespace-pre-wrap">
                  "{entry.content}"
                </p>
              </div>

              {/* Sticky upvote buttons */}
              <div className="flex justify-end pt-2 border-t border-gray-500/5">
                <button 
                  id={`sticky-like-btn-${entry.id}`}
                  onClick={(e) => handleLikeEntry(entry.id, e)}
                  className="flex items-center space-x-1 text-[10px] font-semibold bg-white/70 px-2.5 py-1 rounded-full border border-gray-200 hover:bg-white transition-colors text-rose-600"
                >
                  <Heart className="w-3 h-3 text-rose-500 fill-current animate-pulse" />
                  <span>공감 {entry.likes}</span>
                </button>
              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  );
}
