import React, { useState, useEffect } from 'react';
import GyeongsanHeader from './components/GyeongsanHeader';
import IntroSection from './components/IntroSection';
import BoardSection from './components/BoardSection';
import GallerySection from './components/GallerySection';
import GuestbookSection from './components/GuestbookSection';
import AlumniFinder from './components/AlumniFinder';
import MyInfoSection from './components/MyInfoSection';
import GyeongsanFooter from './components/GyeongsanFooter';
import AuthModal from './components/AuthModal';
import { Search, X, Sparkles, Flower, Volume2, Calendar, Eye, Heart, MessageSquare } from 'lucide-react';
import { INITIAL_POSTS, INITIAL_GUESTBOOK, INITIAL_GALLERY, SCHOOL_HISTORY } from './data/mockData';
import { useAuth } from './context/AuthContext';

export default function App() {
  const { userProfile } = useAuth();
  const [currentTab, setCurrentTab] = useState('intro');

  // Enforce finder tab restriction: only admins can view it
  useEffect(() => {
    if (currentTab === 'finder' && userProfile?.role !== 'admin') {
      setCurrentTab('intro');
    }
  }, [currentTab, userProfile]);

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  
  // Custom interactive: Magnolia Falling Effect
  const [isMagnoliaFalling, setIsMagnoliaFalling] = useState(true);
  const [petals, setPetals] = useState<Array<{ id: number; left: number; delay: number; scale: number; duration: number }>>([]);

  // Generate falling petals when enabled
  useEffect(() => {
    if (isMagnoliaFalling) {
      const generatedPetals = Array.from({ length: 18 }, (_, idx) => ({
        id: idx,
        left: Math.random() * 100, // percentage of viewport width
        delay: Math.random() * 8, // seconds of delay
        scale: 0.5 + Math.random() * 0.8, // size scale
        duration: 8 + Math.random() * 10 // falling seconds
      }));
      setPetals(generatedPetals);
    } else {
      setPetals([]);
    }
  }, [isMagnoliaFalling]);

  // Handle Global Search across all models
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    const query = searchQuery.toLowerCase();
    const results: any[] = [];

    // Search in Board Posts (Notices, discussion, family news)
    const savedPosts = localStorage.getItem('gsgh_posts');
    const postsList = savedPosts ? JSON.parse(savedPosts) : INITIAL_POSTS;
    postsList.forEach((post: any) => {
      if (
        post.title.toLowerCase().includes(query) ||
        post.content.toLowerCase().includes(query) ||
        post.author.toLowerCase().includes(query) ||
        post.gradYear.toLowerCase().includes(query)
      ) {
        results.push({
          type: '소식/게시판',
          title: post.title,
          targetTab: 'board',
          desc: `${post.author} (${post.gradYear}) · ${post.date}`,
          originalItem: post
        });
      }
    });

    // Search in Guesbook Entries
    const savedGuest = localStorage.getItem('gsgh_guestbook');
    const guestList = savedGuest ? JSON.parse(savedGuest) : INITIAL_GUESTBOOK;
    guestList.forEach((guest: any) => {
      if (
        guest.author.toLowerCase().includes(query) ||
        guest.content.toLowerCase().includes(query) ||
        guest.gradYear.toLowerCase().includes(query)
      ) {
        results.push({
          type: '정겨운 방명록',
          title: `${guest.author} 동창님의 안부`,
          targetTab: 'guestbook',
          desc: `"${guest.content.substring(0, 40)}..."`,
          originalItem: guest
        });
      }
    });

    // Search in School History
    SCHOOL_HISTORY.forEach((hist: any) => {
      if (hist.year.toLowerCase().includes(query) || hist.event.toLowerCase().includes(query)) {
        results.push({
          type: '모교 발자취 연혁',
          title: hist.event,
          targetTab: 'intro',
          desc: `설립 역사 · ${hist.year}`,
          originalItem: hist
        });
      }
    });

    setSearchResults(results);
  }, [searchQuery]);

  const handleSearchResultClick = (result: any) => {
    setIsSearchOpen(false);
    setSearchQuery('');
    setCurrentTab(result.targetTab);
    
    // If it is board, we could search or display, but let's just navigate to the tab
    // To make it super slick, scroll down slightly
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  const renderActiveSection = () => {
    switch (currentTab) {
      case 'intro':
        return <IntroSection />;
      case 'board':
        return <BoardSection onOpenAuth={() => setIsAuthOpen(true)} />;
      case 'gallery':
        return <GallerySection onOpenAuth={() => setIsAuthOpen(true)} />;
      case 'guestbook':
        return <GuestbookSection onOpenAuth={() => setIsAuthOpen(true)} />;
      case 'myinfo':
        return <MyInfoSection />;
      case 'finder':
        return <AlumniFinder />;
      default:
        return <IntroSection />;
    }
  };

  return (
    <div className="min-h-screen bg-[#fafbfc] flex flex-col justify-between relative overflow-x-hidden font-sans antialiased text-gray-800">
      
      {/* Magnolia Petals Falling Layer (Exclusive Girls' High School aesthetic character!) */}
      {isMagnoliaFalling && (
        <div id="magnolia-falling-layer" className="fixed inset-0 pointer-events-none z-40 overflow-hidden">
          {petals.map((petal) => (
            <div
              key={petal.id}
              className="absolute w-5 h-6 bg-white border border-rose-50 rounded-full opacity-60 flex items-center justify-center shadow-3xs"
              style={{
                left: `${petal.left}%`,
                top: `-40px`,
                transform: `scale(${petal.scale})`,
                animation: `fallAndSway ${petal.duration}s linear infinite`,
                animationDelay: `${petal.delay}s`
              }}
            >
              {/* Petal Inner natural vein details */}
              <div className="w-[1px] h-full bg-rose-100/45 origin-bottom rotate-12"></div>
            </div>
          ))}
        </div>
      )}

      {/* Sway falling petals animation rules injected surgically */}
      <style>{`
        @keyframes fallAndSway {
          0% {
            transform: translateY(0) rotate(0deg) translateX(0);
            opacity: 0;
          }
          5% {
            opacity: 0.7;
          }
          50% {
            transform: translateY(50vh) rotate(180deg) translateX(50px);
          }
          100% {
            transform: translateY(110vh) rotate(360deg) translateX(-30px);
            opacity: 0;
          }
        }
      `}</style>

      {/* Main Top Header Navigation */}
      <GyeongsanHeader 
        currentTab={currentTab} 
        setCurrentTab={setCurrentTab} 
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenAuth={() => setIsAuthOpen(true)}
      />

      {/* Sub Utility Bar for Magnolia falling setting (Toggling and styling) */}
      <div id="school-aesthetic-toolbar" className="max-w-7xl mx-auto px-4 w-full pt-4 flex items-center justify-between">
        
        {/* Floating motto */}
        <div className="flex items-center space-x-1.5 text-[11px] text-plum-600/75 font-serif font-bold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>함께한 여고시절, 함께할 백년의 동행</span>
        </div>

        {/* Magnolia falling toggle button */}
        <button
          id="aesthetic-petal-toggle"
          onClick={() => setIsMagnoliaFalling(!isMagnoliaFalling)}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold border font-serif tracking-tight transition-all duration-200 shadow-3xs ${
            isMagnoliaFalling 
              ? 'bg-plum-500 text-white border-plum-600 hover:bg-plum-650' 
              : 'bg-white text-gray-500 border-gray-200 hover:bg-neutral-50'
          }`}
          title="꽃잎 흩날림 연출 여부"
        >
          <Flower className={`w-3.5 h-3.5 ${isMagnoliaFalling ? 'animate-spin-slow text-brand-100' : 'text-gray-400'}`} />
          <span>{isMagnoliaFalling ? '목련 꽃비 흩남림 ON' : '목련 흩날림 연출'}</span>
        </button>

      </div>

      {/* Primary Main Content View container (Extracted bento layouts) */}
      <main id="primary-app-container" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 w-full relative z-10">
        {renderActiveSection()}
      </main>

      {/* Deep Footer Area */}
      <GyeongsanFooter />

      {/* Global Authentication Dialog Overlay */}
      <AuthModal 
        isOpen={isAuthOpen} 
        onClose={() => setIsAuthOpen(false)} 
        onLoginSuccess={(loggedInEmail) => {
          const lower = loggedInEmail.toLowerCase();
          const isAdmin = lower === 'mk7777777@gsgh.hs.kr' || 
                          lower === 'alumni@gsgh.hs.kr' || 
                          lower === 'admin@test.com' || 
                          lower.includes('admin');
          if (isAdmin) {
            setCurrentTab('finder');
          }
        }}
      />

      {/* Global Search Overlay Modal */}
      {isSearchOpen && (
        <div 
          id="global-search-modal-overlay"
          className="fixed inset-0 bg-[#160c0f]/80 backdrop-blur-xs z-200 flex items-start justify-center p-4 sm:p-10 animate-fade-in"
          onClick={() => setIsSearchOpen(false)}
        >
          {/* Modal box */}
          <div 
            id="global-search-modal-panel"
            className="bg-white rounded-3xl overflow-hidden max-w-2xl w-full border border-plum-150 shadow-2xl mt-12 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header portion */}
            <div className="p-4 sm:p-6 border-b border-gray-100 flex items-center justify-between">
              <span className="text-xs font-serif font-bold text-plum-700 uppercase tracking-widest flex items-center space-x-1">
                <Search className="w-4 h-4 text-brand-500" />
                <span>총동창회 통합 정보 검색</span>
              </span>
              <button 
                id="close-search-btn"
                onClick={() => setIsSearchOpen(false)}
                className="p-1.5 text-gray-400 hover:text-plum-600 rounded-lg"
              >
                <X className="w-5.5 h-5.5" />
              </button>
            </div>

            {/* Input form */}
            <div className="p-4 sm:p-6 bg-plum-50/40 border-b border-rose-100">
              <input 
                type="text"
                autoFocus
                placeholder="찾으시는 동창 이름, 글제목, 또는 연도(예: 1982) 입력..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-base sm:text-lg bg-white border border-gray-200 rounded-2xl px-5 py-3.5 focus:border-plum-400 outline-none text-gray-800 shadow-inner font-serif"
              />
            </div>

            {/* Render results lists */}
            <div className="max-h-[350px] overflow-y-auto p-4 sm:p-6 space-y-3.5">
              {!searchQuery.trim() ? (
                <div className="text-center py-10 text-xs sm:text-sm text-gray-400 font-serif">
                  동창회 뉴스, 게시판, 방명록, 및 모교 연혁까지<br />
                  통합하여 실시간으로 검색해 안부를 연결합니다.
                </div>
              ) : searchResults.length === 0 ? (
                <div className="text-center py-10 text-xs sm:text-sm text-gray-400 font-serif">
                  '{searchQuery}'에 해당하는 정겨운 동창 정보나 소식이 발견되지 않았습니다.
                  </div>
              ) : (
                searchResults.map((res, index) => (
                  <div 
                    key={index}
                    id={`search-item-${index}`}
                    onClick={() => handleSearchResultClick(res)}
                    className="p-4 bg-white hover:bg-plum-50 border border-gray-150 hover:border-brand-300 rounded-2xl cursor-pointer transition-all duration-150 flex items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <span className="block text-[10px] font-bold font-serif text-brand-500 uppercase">{res.type}</span>
                      <h5 className="text-sm sm:text-base font-bold text-plum-950 font-serif">{res.title}</h5>
                      <p className="text-xs text-gray-500 font-serif">{res.desc}</p>
                    </div>
                    <span className="text-xs text-plum-600 font-bold font-serif shrink-0">이동 →</span>
                  </div>
                ))
              )}
            </div>

            {/* Footer tips */}
            <div className="bg-gray-50 px-6 py-4.5 text-[11px] text-gray-400 text-center font-serif border-t border-gray-100">
              홈페이지 통합 검색엔진은 전 동창 회피 자산 데이터를 수호합니다.
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
