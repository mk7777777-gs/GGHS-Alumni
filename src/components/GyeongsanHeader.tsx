import React, { useState } from 'react';
import { Menu, X, Flower, Search, Sparkles, BookOpen, LogOut, User, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface HeaderProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  onOpenSearch: () => void;
  onOpenAuth: () => void;
}

export default function GyeongsanHeader({ currentTab, setCurrentTab, onOpenSearch, onOpenAuth }: HeaderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { currentUser, userProfile, signOutUser } = useAuth();

  const menuItems = [
    { id: 'intro', label: '동창회 소개' },
    { id: 'board', label: '소식과 소통' },
    { id: 'gallery', label: '추억의 앨범' },
    { id: 'guestbook', label: '정겨운 방명록' },
    ...(currentUser ? [{ id: 'myinfo', label: 'My 정보' }] : []),
    ...(userProfile?.role === 'admin' ? [{ id: 'finder', label: '사무국·회원관리 (Admin)' }] : [])
  ];

  const handleTabClick = (tabId: string) => {
    setCurrentTab(tabId);
    setIsOpen(false);
  };

  return (
    <header id="main-header" className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-plum-100 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo & School Name */}
          <div 
            id="header-logo-container" 
            className="flex items-center space-x-3 cursor-pointer group"
            onClick={() => handleTabClick('intro')}
          >
            <div className="relative flex items-center justify-center w-11 h-11 rounded-full bg-plum-50 border border-plum-200 shadow-inner group-hover:scale-105 transition-transform duration-200">
              <Flower className="w-6 h-6 text-plum-600 animate-pulse" />
              <div className="absolute -top-1 -right-1 flex items-center justify-center w-4 h-4 rounded-full bg-brand-500 text-[9px] text-white font-bold">
                M
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="font-serif text-xs tracking-widest text-plum-500 font-semibold uppercase">GSGH ALUMNI</span>
                <span className="h-2 w-2 rounded-full bg-brand-400"></span>
              </div>
              <h1 className="font-serif text-lg sm:text-xl font-bold text-plum-900 tracking-tight flex items-baseline">
                경산여고 <span className="text-xs font-normal text-plum-500 ml-1.5 hidden sm:inline">총동창회</span>
              </h1>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav id="desktop-navbar" className="hidden md:flex items-center space-x-1">
            {menuItems.map((item) => {
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-btn-${item.id}`}
                  onClick={() => handleTabClick(item.id)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 relative ${
                    isActive 
                      ? 'text-plum-800 font-semibold' 
                      : 'text-gray-600 hover:text-plum-700 hover:bg-plum-50/50'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <div className="absolute bottom-[-2px] left-3 right-3 h-[3px] bg-plum-600 rounded-full animate-fade-in" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Search Button and Contact */}
          <div className="hidden md:flex items-center space-x-3">
            <button 
              id="header-search-btn"
              onClick={onOpenSearch}
              className="p-2 text-gray-500 hover:text-plum-700 hover:bg-plum-50 rounded-lg transition-colors duration-200"
              title="기수/이름 통합 검색"
            >
              <Search className="w-5 h-5" />
            </button>
            <div className="h-6 w-px bg-gray-200"></div>

            {/* Authentication integration */}
            {currentUser ? (
              <div id="desktop-user-profile-badge" className="flex items-center space-x-3 bg-plum-50/75 border border-plum-100 rounded-xl px-3 py-1.5">
                <div className="flex flex-col text-right">
                  <span className="text-xs font-bold text-plum-950 font-serif">
                    {userProfile ? (
                      `${userProfile.name} 동문(${userProfile.gradYear || '기수 미등록'}) ${userProfile.feePaid ? '정회원' : '준회원'}`
                    ) : (
                      `${currentUser.displayName || currentUser.email?.split('@')[0]} 동문 (프로필 미설정)`
                    )}
                  </span>
                </div>
                <button 
                  id="auth-logout-btn"
                  onClick={signOutUser}
                  className="p-1 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                  title="로그아웃"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button 
                id="header-login-trigger-btn"
                onClick={onOpenAuth}
                className="flex items-center space-x-1 px-4 py-2 bg-plum-600 hover:bg-plum-700 text-white rounded-xl text-xs font-bold shadow-2xs transition-colors"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>로그인 / 회원가입</span>
              </button>
            )}

            <div className="h-6 w-px bg-gray-200"></div>
            <a 
              id="header-motto-badge"
              href="#motto" 
              onClick={() => handleTabClick('intro')}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-plum-50 border border-plum-100 text-xs font-serif text-plum-700 hover:bg-plum-100 transition-colors duration-200"
            >
              <Sparkles className="w-3.5 h-3.5 text-brand-500" />
              <span>진眞 선善 미 美</span>
            </a>
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center md:hidden space-x-2">
            <button 
              id="mobile-search-trigger-btn"
              onClick={onOpenSearch}
              className="p-2 text-gray-500 hover:text-plum-700 hover:bg-plum-50 rounded-lg"
            >
              <Search className="w-5.5 h-5.5" />
            </button>
            <button
              id="mobile-menu-toggle-btn"
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 text-gray-600 hover:text-plum-700 hover:bg-plum-50 rounded-lg focus:outline-none transition-colors"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div id="mobile-dropdown-menu" className="md:hidden bg-white/98 border-b border-plum-50 animate-fade-in shadow-md">
          <div className="px-2 pt-2 pb-4 space-y-1 sm:px-3">
            {/* Mobile User Profile Section */}
            {currentUser ? (
              <div className="mx-3 my-3 p-4 bg-plum-50/50 border border-plum-100 rounded-2xl flex items-center justify-between">
                <div className="space-y-0.5">
                  <div className="text-sm font-bold text-plum-950 font-serif">
                    {userProfile ? (
                      `${userProfile.name} 동문(${userProfile.gradYear || '기수 미등록'}) ${userProfile.feePaid ? '정회원' : '준회원'}`
                    ) : (
                      `${currentUser.displayName || currentUser.email?.split('@')[0]} 동문 (프로필 미설정)`
                    )}
                  </div>
                </div>
                <button
                  onClick={signOutUser}
                  className="flex items-center space-x-1 px-3 py-1.5 bg-rose-50 text-rose-600 rounded-xl text-xs font-bold border border-rose-100"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>로그아웃</span>
                </button>
              </div>
            ) : (
              <div className="mx-3 my-3">
                <button
                  onClick={() => {
                    setIsOpen(false);
                    onOpenAuth();
                  }}
                  className="w-full flex items-center justify-center space-x-2 py-3 bg-plum-600 hover:bg-plum-700 text-white rounded-2xl text-sm font-bold shadow-xs"
                >
                  <LogIn className="w-4 h-4" />
                  <span>로그인 및 회원가입</span>
                </button>
              </div>
            )}

            <div className="h-px bg-gray-100 my-2 mx-3"></div>

            {menuItems.map((item) => {
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`mobile-nav-btn-${item.id}`}
                  onClick={() => handleTabClick(item.id)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-base font-medium transition-all ${
                    isActive 
                      ? 'bg-plum-50 text-plum-800 font-bold border-l-4 border-plum-600' 
                      : 'text-gray-600 hover:text-plum-700 hover:bg-gray-50'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && <Flower className="w-4 h-4 text-plum-600 animate-spin-slow" />}
                </button>
              );
            })}
            <div className="pt-4 pb-2 px-4 border-t border-gray-100">
              <div className="flex items-center justify-between text-xs text-gray-500 font-serif">
                <span>경산여자고등학교 동창회</span>
                <span className="text-plum-500 font-medium">진眞 선善 미 美</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
