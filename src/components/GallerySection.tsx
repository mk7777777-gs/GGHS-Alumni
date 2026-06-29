import React, { useState, useEffect } from 'react';
import { Camera, Heart, Eye, Download, X, EyeOff, Film, Sparkles, Plus, Image as ImageIcon, Check } from 'lucide-react';
import { GalleryItem } from '../types';
import { INITIAL_GALLERY } from '../data/mockData';
import { useAuth } from '../context/AuthContext';

interface GallerySectionProps {
  onOpenAuth?: () => void;
}

export default function GallerySection({ onOpenAuth }: GallerySectionProps) {
  const { currentUser, userProfile } = useAuth();
  const isAdmin = userProfile?.role === 'admin';

  const [items, setItems] = useState<GalleryItem[]>([]);
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [selectedPhoto, setSelectedPhoto] = useState<GalleryItem | null>(null);

  // Upload Form States
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('동창모임');
  const [newDesc, setNewDesc] = useState('');
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]);
  const [newImageUrl, setNewImageUrl] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('gsgh_gallery');
    if (saved) {
      try {
        setItems(JSON.parse(saved));
      } catch (e) {
        setItems(INITIAL_GALLERY);
      }
    } else {
      setItems(INITIAL_GALLERY);
      localStorage.setItem('gsgh_gallery', JSON.stringify(INITIAL_GALLERY));
    }
  }, []);

  const handleLikeItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentUser) {
      alert('공감(Like)을 표시하려면 먼저 동창회 로그인이 필요합니다!');
      onOpenAuth?.();
      return;
    }
    const updated = items.map(item => {
      if (item.id === id) {
        return { ...item, likes: item.likes + 1 };
      }
      return item;
    });
    setItems(updated);
    localStorage.setItem('gsgh_gallery', JSON.stringify(updated));
    if (selectedPhoto && selectedPhoto.id === id) {
      setSelectedPhoto({ ...selectedPhoto, likes: selectedPhoto.likes + 1 });
    }
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newImageUrl.trim()) {
      alert('사진 제목과 이미지 주소를 모두 입력해 주세요.');
      return;
    }

    const newItem: GalleryItem = {
      id: 'gallery-' + Date.now(),
      title: newTitle.trim(),
      category: newCategory,
      description: newDesc.trim() || '경산여고 동문들과 함께 나누는 따뜻한 소식과 추억입니다.',
      imageUrl: newImageUrl.trim(),
      date: newDate,
      likes: 0
    };

    const updated = [newItem, ...items];
    setItems(updated);
    localStorage.setItem('gsgh_gallery', JSON.stringify(updated));

    // Reset Form
    setNewTitle('');
    setNewDesc('');
    setNewImageUrl('');
    setShowUploadForm(false);
  };

  const filters = ['all', '학창시절', '동창모임', '체육대회', '목련제'];

  const filteredItems = items.filter(item => {
    return activeFilter === 'all' || item.category === activeFilter;
  });

  return (
    <div id="gallery-container" className="space-y-6 pb-16 animate-fade-in">
      
      {/* Visual Header */}
      <div id="gallery-billboard" className="bg-gradient-to-br from-white to-brand-50/20 border border-plum-150 p-6 sm:p-10 rounded-3xl shadow-3xs flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <Camera className="w-5 h-5 text-brand-600 animate-pulse" />
            <span className="text-[10px] sm:text-xs font-serif font-bold text-brand-600 tracking-wider">GSGH HARVEST OF PHOTO ALBUMS</span>
          </div>
          <h2 className="font-serif text-lg sm:text-2xl font-bold text-plum-950">
            추억의 사진첩 (Memory Album)
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 font-serif leading-relaxed">
            단발머리 여고 졸업 앨범부터 오늘날의 다사다난한 기수 모임까지, 찬란한 우리의 목련 축제를 감상하세요.
          </p>
        </div>

        {/* Filter tags panel */}
        <div className="flex flex-wrap items-center gap-1.5 self-start sm:self-auto bg-gray-50 p-1.5 rounded-2xl border border-gray-150">
          {filters.map((fGroup) => (
            <button
              key={fGroup}
              id={`gallery-filter-${fGroup}`}
              onClick={() => setActiveFilter(fGroup)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeFilter === fGroup 
                  ? 'bg-plum-600 text-white shadow-2xs' 
                  : 'text-gray-500 hover:text-plum-700 hover:bg-white'
              }`}
            >
              {fGroup === 'all' ? '전체 보기' : fGroup}
            </button>
          ))}
        </div>
      </div>

      {/* Admin Photo Upload Section Panel */}
      {isAdmin && (
        <div className="bg-plum-50/40 border border-plum-200/60 p-5 rounded-3xl space-y-4 shadow-3xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Camera className="w-5 h-5 text-plum-700" />
              <div>
                <h3 className="text-sm font-bold text-plum-950 font-serif">사무국 사진첩 관리 통합센터</h3>
                <p className="text-[11px] text-gray-500 font-serif">경산여고 동문들이 열람하고 공감할 수 있는 아름다운 소통 일지 사진을 직접 기록합니다.</p>
              </div>
            </div>
            <button
              onClick={() => setShowUploadForm(!showUploadForm)}
              className="px-4 py-2 bg-plum-600 hover:bg-plum-700 text-white rounded-xl text-xs font-bold shadow-3xs transition-transform hover:scale-[1.02] cursor-pointer flex items-center space-x-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{showUploadForm ? '업로드 양식 닫기' : '새 장 추억 등록하기'}</span>
            </button>
          </div>

          {/* Upload Form Body */}
          {showUploadForm && (
            <form onSubmit={handleUploadSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-5 pt-3 border-t border-plum-150 animate-fade-in text-xs sm:text-sm">
              {/* Left Form Elements */}
              <div className="space-y-3.5 md:col-span-7">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 mb-1">사진 제목</label>
                    <input
                      type="text"
                      required
                      placeholder="예: 1982년 가을 목련축제 무대사진"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:border-plum-400 outline-none text-gray-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 mb-1">촬영 분류</label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:border-plum-400 outline-none text-gray-800"
                    >
                      <option value="학창시절">학창시절</option>
                      <option value="동창모임">동창모임</option>
                      <option value="체육대회">체육대회</option>
                      <option value="목련제">목련제</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-gray-600 mb-1">상세 추억 이야기 (사진 설명)</label>
                  <textarea
                    rows={3}
                    placeholder="사진에 얽힌 다정다감한 사연이나 학창 시절 동창들의 실명을 서술해 주세요."
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:border-plum-400 outline-none text-gray-800 resize-none leading-relaxed"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 mb-1">촬영 및 게시 일자</label>
                    <input
                      type="date"
                      required
                      value={newDate}
                      onChange={(e) => setNewDate(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:border-plum-400 outline-none text-gray-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 mb-1">직접 입력 이미지 URL 주소</label>
                    <input
                      type="url"
                      required
                      placeholder="https://images.unsplash.com/..."
                      value={newImageUrl}
                      onChange={(e) => setNewImageUrl(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:border-plum-400 outline-none text-gray-800"
                    />
                  </div>
                </div>

                {/* Preset Nostalgic Images Selector */}
                <div>
                  <label className="block text-[11px] font-semibold text-gray-500 mb-1.5 font-serif">
                    🌸 클릭선택: 경산여고 추억을 재해석할 수 있는 엄선된 배경 프리셋 이미지
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { name: '설레는 교정', url: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=800&auto=format&fit=crop&q=60' },
                      { name: '추억의 교실', url: 'https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?w=800&auto=format&fit=crop&q=60' },
                      { name: '체육대회 잔디', url: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800&auto=format&fit=crop&q=60' },
                      { name: '하얀 목련 꽃', url: 'https://images.unsplash.com/photo-1525310072745-f49212b5ac6d?w=800&auto=format&fit=crop&q=60' },
                      { name: '졸업식 학사모', url: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&auto=format&fit=crop&q=60' }
                    ].map((imgPreset) => (
                      <button
                        key={imgPreset.name}
                        type="button"
                        onClick={() => setNewImageUrl(imgPreset.url)}
                        className={`text-[10px] px-2.5 py-1.5 rounded-lg border font-semibold flex items-center gap-1 cursor-pointer transition-all ${
                          newImageUrl === imgPreset.url
                            ? 'bg-plum-100 text-plum-950 border-plum-300'
                            : 'bg-white text-gray-600 border-gray-200 hover:border-plum-300 hover:bg-plum-50/20'
                        }`}
                      >
                        {newImageUrl === imgPreset.url && <Check className="w-3 h-3 text-plum-700" />}
                        <span>{imgPreset.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Preview Card Block */}
              <div className="md:col-span-5 flex flex-col justify-between border-t md:border-t-0 md:border-l border-plum-150 pt-4 md:pt-0 md:pl-5 space-y-4">
                <div className="space-y-2">
                  <span className="block text-[11px] font-semibold text-gray-500 font-serif">실시간 앨범 업로드 미리보기</span>
                  <div className="border border-plum-150 rounded-2xl overflow-hidden bg-white aspect-[4/3] relative flex items-center justify-center text-center p-4">
                    {newImageUrl ? (
                      <img
                        src={newImageUrl}
                        alt="Preview"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1594122422055-10d0bbbcbc35?w=800';
                        }}
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center space-y-1.5 text-gray-400">
                        <ImageIcon className="w-8 h-8 text-plum-300 animate-bounce" />
                        <span className="text-[10.5px] font-serif leading-none">프리셋에서 선택하거나 직접 입력</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex space-x-2 pt-2 md:pt-0">
                  <button
                    type="submit"
                    className="flex-1 py-3 bg-plum-600 hover:bg-plum-700 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center justify-center space-x-1 cursor-pointer"
                  >
                    <span>추억 앨범 정식 등록</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNewTitle('');
                      setNewDesc('');
                      setNewImageUrl('');
                      setShowUploadForm(false);
                    }}
                    className="px-4 py-3 bg-white border border-gray-200 hover:bg-gray-50 text-gray-600 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                  >
                    초기화
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Grid Pictures Container */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredItems.map((item) => (
          <div 
            key={item.id} 
            id={`gallery-card-${item.id}`}
            onClick={() => setSelectedPhoto(item)}
            className="group bg-white border border-gray-150 rounded-2xl overflow-hidden cursor-pointer shadow-3xs hover:shadow-md hover:border-plum-200 transition-all duration-300 flex flex-col justify-between"
          >
            {/* Upper Picture Frame */}
            <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
              <img 
                src={item.imageUrl} 
                alt={item.title} 
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-xs px-2.5 py-1 rounded-full text-[10px] font-bold text-plum-800 border border-plum-100 font-serif shadow-3xs">
                {item.category}
              </div>
              
              {/* Fade Action Screen (Desktop only) */}
              <div className="absolute inset-0 bg-plum-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <span className="px-4 py-2 rounded-xl bg-white/95 backdrop-blur-xs text-xs font-bold text-plum-950 shadow-md">
                  자세히 감상하기
                </span>
              </div>
            </div>

            {/* Bottom Content Detail */}
            <div className="p-4 sm:p-5 space-y-3">
              <span className="text-[10px] font-mono text-gray-400 block">{item.date}</span>
              <h4 className="font-serif text-sm sm:text-base font-bold text-plum-950 line-clamp-1 group-hover:text-plum-700 transition-colors">
                {item.title}
              </h4>
              <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed font-serif">
                {item.description}
              </p>
              
              <div className="flex items-center justify-between pt-3 border-t border-gray-100 mt-2">
                {isAdmin ? (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (window.confirm("정말로 이 추억 사진을 앨범에서 삭제하시겠습니까?")) {
                        const updated = items.filter(img => img.id !== item.id);
                        setItems(updated);
                        localStorage.setItem('gsgh_gallery', JSON.stringify(updated));
                      }
                    }}
                    className="flex items-center space-x-1 px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg text-xs font-semibold border border-rose-150 hover:border-rose-200 transition-colors cursor-pointer"
                  >
                    삭제
                  </button>
                ) : <div />}
                <button 
                  id={`gallery-like-btn-${item.id}`}
                  onClick={(e) => handleLikeItem(item.id, e)}
                  className="flex items-center space-x-1 px-3 py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg text-xs font-semibold select-none transition-colors border border-rose-100"
                >
                  <Heart className="w-3.5 h-3.5 fill-current text-rose-500" />
                  <span>공감 {item.likes}</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Lightbox Photo Zoom Modal */}
      {selectedPhoto && (
        <div 
          id="photo-modal-overlay" 
          className="fixed inset-0 z-100 bg-neutral-900/95 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-fade-in"
          onClick={() => setSelectedPhoto(null)}
        >
          {/* Zoom Modal Container */}
          <div 
            id="photo-modal-panel"
            className="bg-white rounded-3xl overflow-hidden max-w-3xl w-full border border-plum-100/30 text-gray-800 shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Title Row */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div className="flex items-center space-x-2">
                <Film className="w-4 h-4 text-brand-500" />
                <span className="text-xs font-serif text-brand-600 font-semibold uppercase">{selectedPhoto.category} 사진첩</span>
              </div>
              <button 
                id="close-modal-btn"
                onClick={() => setSelectedPhoto(null)}
                className="p-1 text-gray-400 hover:text-plum-600 hover:bg-neutral-50 rounded-lg transition-colors"
              >
                <X className="w-5.5 h-5.5" />
              </button>
            </div>

            {/* Display Big Photo */}
            <div className="relative aspect-[16/10] bg-black">
              <img 
                src={selectedPhoto.imageUrl} 
                alt={selectedPhoto.title} 
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>

            {/* Story Area */}
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-gray-400">{selectedPhoto.date} 촬영 소식</span>
                
                <div className="flex items-center space-x-2">
                  {isAdmin && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (window.confirm("정말로 이 추억 사진을 앨범에서 삭제하시겠습니까?")) {
                          const updated = items.filter(img => img.id !== selectedPhoto.id);
                          setItems(updated);
                          localStorage.setItem('gsgh_gallery', JSON.stringify(updated));
                          setSelectedPhoto(null);
                        }
                      }}
                      className="flex items-center space-x-1.5 px-4 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl text-xs font-semibold transition-colors border border-rose-150"
                    >
                      삭제
                    </button>
                  )}
                  {/* Modal Internal Like Button */}
                  <button 
                    id={`modal-like-btn-${selectedPhoto.id}`}
                    onClick={(e) => handleLikeItem(selectedPhoto.id, e)}
                    className="flex items-center space-x-1.5 px-4 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl text-xs font-semibold transition-colors border border-rose-150"
                  >
                    <Heart className="w-4 h-4 fill-current text-rose-500" />
                    <span>공감하기 {selectedPhoto.likes}</span>
                  </button>
                </div>
              </div>

              <h4 className="font-serif text-lg sm:text-xl font-bold text-plum-950">
                {selectedPhoto.title}
              </h4>
              
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed font-serif whitespace-pre-wrap bg-neutral-50 p-4 rounded-xl border border-gray-150">
                {selectedPhoto.description}
              </p>
            </div>
            
          </div>
        </div>
      )}

    </div>
  );
}
