import React, { useState, useEffect } from 'react';
import { Play, Pause, Bookmark, Music, Shield, ArrowRight, Sparkles, Volume2, TreePine, Award } from 'lucide-react';
import { ALUMNI_OFFICERS, SCHOOL_HISTORY } from '../data/mockData';

export default function IntroSection() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [songProgress, setSongProgress] = useState(0);
  const [activeVerse, setActiveVerse] = useState(0);

  // School song lyrics divided into verses
  const songVerses = [
    {
      title: '1절 가사',
      lines: [
        '성암산 높은 봉기 이어받은 우리학원',
        '영남벌 너른 뜰에 거울이 되라고',
        '우러러 보이는 경산여고'
      ]
    },
    {
      title: '후렴구',
      lines: [
        '참되고 착하고 아름답게 자라나는 우리들',
        '영원히 빛나라 경산여고',
        '영원히 빛나라 경산여고'
      ]
    },
    {
      title: '2절 가사',
      lines: [
        '남천내 구비돌아 새 전설 맺는 곳',
        '배움의 맑은 슬기 새 역사 이룩하려',
        '우러러 보이는 경산여고'
      ]
    }
  ];

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setSongProgress((prev) => {
          if (prev >= 100) {
            setIsPlaying(false);
            setActiveVerse(0);
            return 0;
          }
          const next = prev + 1.2;
          
          // Map progress to active verses of lyrics
          if (next < 35) {
            setActiveVerse(0);
          } else if (next < 70) {
            setActiveVerse(1);
          } else {
            setActiveVerse(2);
          }
          return next;
        });
      }, 250);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  const handleTogglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const handleResetSong = () => {
    setIsPlaying(false);
    setSongProgress(0);
    setActiveVerse(0);
  };

  return (
    <div id="intro-container" className="space-y-12 pb-16 animate-fade-in">
      
      {/* Hero Welcome banner */}
      <section id="intro-hero" className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-plum-900 via-plum-850 to-plum-950 text-white shadow-xl">
        <div className="absolute inset-0 opacity-15 mix-blend-overlay">
          <img 
            src="https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&q=80&w=1200" 
            alt="Gyeongsan school days" 
            className="w-full h-full object-cover scale-105"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="relative z-10 px-6 py-12 sm:px-12 sm:py-20 flex flex-col items-center text-center max-w-4xl mx-auto space-y-6">
          <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-white/10 text-brand-200 border border-white/10 backdrop-blur-md text-xs sm:text-sm font-medium tracking-wide">
            <Sparkles className="w-4 h-4 text-brand-300 animate-spin-slow" />
            <span>개교 54주년 · 그 찬란한 동행의 시작</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-5xl font-bold leading-tight tracking-tight text-brand-50">
            찬란하고 아름다웠던 우리의 봄날,<br />
            <span className="text-brand-200">경산여자고등학교 동창회</span>
          </h2>
          <p className="text-sm sm:text-base text-plum-100 max-w-2xl font-light leading-relaxed">
            맑고 순결한 <strong className="text-white font-serif">목련(Magnolia)</strong>의 기상을 품은 자랑스러운 경산여고 졸업생들의 따뜻한 온라인 안식처입니다. 동창회원 자매님들과 함께 흘러가는 역사 속 향기를 새깁니다.
          </p>
          <div className="h-0.5 w-16 bg-brand-300 mt-2"></div>
        </div>
      </section>

      {/* President Welcome & Greeting Letter */}
      <section id="president-greeting" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-8 bg-white border border-plum-100 rounded-2xl p-6 sm:p-10 shadow-xs flex flex-col justify-between">
          <div className="space-y-6">
            <div className="flex items-center space-x-3 border-b border-plum-50 pb-4">
              <Bookmark className="w-6 h-6 text-plum-600" />
              <h3 className="font-serif text-xl sm:text-2xl font-bold text-plum-900">제18대 총동창회장 인사말</h3>
            </div>
            
            <div className="font-serif space-y-4 text-sm sm:text-base text-gray-700 leading-relaxed">
              <p className="text-plum-800 font-semibold text-lg">
                "함께한 여고시절, 함께할 백년의 고귀한 동행!"
              </p>
              <p>
                자랑스럽고 사랑하는 경산여고 동창회원 여러분, 안녕하십니까.
              </p>
              <p>
                싱그러운 은행나무 그늘 아래서 우정과 꿈을 꽃피우던 학창 시절이 어느덧 흘러 저마다의 삶의 자리에서 향기로운 열매를 맺고 있는 동문 자매님들을 이렇게 온라인 공간에서 마주하게 되어 가슴이 벅차오릅니다.
              </p>
              <p>
                우리 경산여고는 1972년 설립 인가 이래 반세기가 넘는 역사 속에서 2만 2천여 명의 훌륭한 여성 인재를 배출하며 명문 사학의 기치를 굳건히 지켜왔습니다. 이 모든 영광은 모교를 위해 늘 아낌없는 성원과 사랑을 보내주신 동창회원 여러분의 헌신과 기도가 있었기에 가능했습니다.
              </p>
              <p>
                새롭게 단장한 동창회 홈페이지는 그리웠던 은사님과 단짝의 안부를 묻고, 기수 간의 따스한 연대를 강화하며, 자라나는 후배들에게 튼튼한 버팀목이 되는 소중한 가교가 될 것입니다. 자주 들려서 소소한 가을 햇살 같은 안부를 나누어 주시길 부탁드립니다.
              </p>
              <p className="pt-2 text-right font-semibold text-plum-900">
                경산여자고등학교 총동창회장 김 미 경 올림
              </p>
            </div>
          </div>
        </div>

        {/* President Profile Card / Quick Stats */}
        <div className="lg:col-span-4 flex flex-col space-y-6 justify-between">
          <div id="president-profile-card" className="bg-plum-50 border border-plum-100 rounded-2xl p-6 text-center space-y-4 shadow-2xs flex flex-col items-center justify-center flex-1">
            <div className="relative w-24 h-24 rounded-full overflow-hidden border-4 border-white shadow-md bg-white">
              <img 
                src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=300" 
                alt="Alumni President" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <h4 className="font-serif text-lg font-bold text-plum-900">김미경</h4>
              <p className="text-xs text-brand-600 font-medium font-serif mt-1">제8회 졸업생 · 제18대 총동창회 회장</p>
            </div>
            <p className="text-xs text-gray-500 leading-relaxed px-2 font-serif bg-white/60 p-2 rounded-xl">
              "모교 교정에 서면 가늘게 흔들리던 백목련 꽃잎과 굳건한 은행나무가 그지없이 소박했던 그 시절 친구들을 늘 떠올리게 만듭니다."
            </p>
          </div>

          {/* Quick Stats Bento Box */}
          <div className="bg-white border border-plum-100 rounded-2xl p-6 shadow-2xs grid grid-cols-2 gap-4">
            <div className="text-center p-3 rounded-xl bg-rose-50/50">
              <span className="text-xs text-gray-500 block font-serif">창립 연도</span>
              <span className="text-xl sm:text-2xl font-bold text-plum-800 font-serif">1972년</span>
            </div>
            <div className="text-center p-3 rounded-xl bg-rose-50/50">
              <span className="text-xs text-gray-500 block font-serif">총 졸업생 수</span>
              <span className="text-xl sm:text-2xl font-bold text-plum-800 font-serif">2.2만 여명</span>
            </div>
            <div className="text-center p-3 rounded-xl bg-rose-50/50">
              <span className="text-xs text-gray-500 block font-serif">기수 소모임</span>
              <span className="text-xl sm:text-2xl font-bold text-plum-800 font-serif">50여 개</span>
            </div>
            <div className="text-center p-3 rounded-xl bg-rose-50/50">
              <span className="text-xs text-gray-500 block font-serif">장학 장학생</span>
              <span className="text-xl sm:text-2xl font-bold text-plum-800 font-serif">연 20명+</span>
            </div>
          </div>
        </div>
      </section>

      {/* School Motto & Beautiful Symbols */}
      <section id="school-motto-and-symbols" className="space-y-6">
        <h3 className="font-serif text-xl sm:text-2xl font-bold text-plum-950 flex items-center space-x-2 border-b border-plum-100 pb-3">
          <Shield className="w-5 h-5 text-plum-600" />
          <span>교훈과 상징 (Our Core Spirit)</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Motto Card */}
          <div id="card-motto" className="bg-gradient-to-br from-white to-brand-50/50 border border-plum-100 rounded-2xl p-6 shadow-2xs flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 mb-4">
                <Award className="w-5 h-5" />
              </div>
              <span className="text-xs font-serif text-brand-600 font-bold tracking-widest block mb-1">SCHOOL MOTTO</span>
              <h4 className="text-xl sm:text-2xl font-serif font-bold text-plum-900 border-b border-rose-100 pb-2">교훈: 진·선·미 (眞·善·美)</h4>
              <ul className="text-xs sm:text-sm text-gray-750 font-serif leading-relaxed mt-3 space-y-1">
                <li>• <strong>참된 사람이 되자 (眞)</strong></li>
                <li>• <strong>착한 사람이 되자 (善)</strong></li>
                <li>• <strong>아름다운 사람이 되자 (美)</strong></li>
              </ul>
              <p className="text-xs text-gray-500 font-serif mt-2 leading-relaxed">
                정직하고 올곧은 성품과 성실하며 어진 마음, 그리고 조화로운 아름다움을 가꾸어 갑니다.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-rose-100/50 flex justify-end">
              <span className="text-[10px] text-gray-400 font-mono">EST. 1972</span>
            </div>
          </div>

          {/* Flower: Magnolia */}
          <div id="card-flower" className="bg-gradient-to-br from-white to-plum-50/50 border border-plum-100 rounded-2xl p-6 shadow-2xs flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-full bg-plum-100 flex items-center justify-center text-plum-700 mb-4">
                <Sparkles className="w-5 h-5" />
              </div>
              <span className="text-xs font-serif text-plum-600 font-bold tracking-widest block mb-1">SCHOOL FLOWER</span>
              <h4 className="text-xl sm:text-2xl font-serif font-bold text-plum-900 border-b border-plum-100 pb-2">교화: 백목련 (Magnolia)</h4>
              <p className="text-xs sm:text-sm text-gray-650 font-serif leading-relaxed mt-3">
                어미가 자식을 생각하는 마음을 닮아 한설의 고난을 인내하고, 발육이 늦은 꽃잎을 위해 꽃송이는 모두 한 방향으로 틀어져 자라는 어미의 고귀하고 순결한 마음을 배웁니다.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-plum-100/30 flex justify-end">
              <span className="text-[10px] text-brand-500 font-serif font-semibold">인내와 고귀·순결한 마음</span>
            </div>
          </div>

          {/* Tree: Ginkgo */}
          <div id="card-tree" className="bg-gradient-to-br from-white to-emerald-50/20 border border-plum-100 rounded-2xl p-6 shadow-2xs flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-700 mb-4">
                <TreePine className="w-5 h-5" />
              </div>
              <span className="text-xs font-serif text-emerald-700 font-bold tracking-widest block mb-1">SCHOOL TREE</span>
              <h4 className="text-xl sm:text-2xl font-serif font-bold text-plum-900 border-b border-emerald-100 pb-2">교목: 은행나무 (Ginko)</h4>
              <p className="text-xs sm:text-sm text-gray-650 font-serif leading-relaxed mt-3">
                외부환경에 흔들리지 않고 스스로 유지하는 힘이 강하여 난세에도 나라를 위해 자신의 지조를 굽히지 않은 올곧은 선비의 기품으로 널리 인간에게 이로운 홍익인간의 정신을 배웁니다.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-emerald-100/30 flex justify-end">
              <span className="text-[10px] text-emerald-600 font-serif font-semibold">흔들리지 않는 홍익인간 선비 기품</span>
            </div>
          </div>

        </div>
      </section>

      {/* Dynamic/Interactive School Song Lylics and Equalizer Player */}
      <section id="school-song-player" className="bg-white border border-plum-100 rounded-3xl p-6 sm:p-10 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-plum-100 pb-6 mb-8">
          <div className="flex items-center space-x-3.5">
            <div className="p-3 bg-brand-50 rounded-2xl border border-brand-100 text-brand-600 animate-bounce-slow">
              <Music className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] sm:text-xs font-serif text-brand-600 font-bold tracking-wider uppercase block">MEMORIAL SCHOOL ANTHEM</span>
              <h3 className="font-serif text-lg sm:text-2xl font-bold text-plum-900 flex items-center space-x-2">
                <span>경산여자고등학교 교가 감상</span>
                <span className="text-xs font-normal text-gray-400 font-serif hidden sm:inline">(작사/작곡: 모교 건학 위원회)</span>
              </h3>
            </div>
          </div>
          
          {/* Equalizer Visualizer and Control Button */}
          <div className="flex items-center space-x-4 self-start md:self-auto bg-plum-50 px-4 py-2 rounded-2xl border border-plum-100">
            {/* Real equalizing animation columns */}
            <div className="flex items-end space-x-0.5 h-6 w-12">
              <div className={`w-1 rounded-t-full bg-brand-500 transition-all ${isPlaying ? 'h-5 animate-pulse' : 'h-1.5'}`}></div>
              <div className={`w-1 rounded-t-full bg-brand-400 transition-all ${isPlaying ? 'h-3 animate-pulse delay-75' : 'h-1'}`}></div>
              <div className={`w-1 rounded-t-full bg-plum-500 transition-all ${isPlaying ? 'h-6 animate-pulse delay-100' : 'h-2'}`}></div>
              <div className={`w-1 rounded-t-full bg-plum-400 transition-all ${isPlaying ? 'h-4 animate-pulse delay-150' : 'h-2.5'}`}></div>
              <div className={`w-1 rounded-t-full bg-brand-300 transition-all ${isPlaying ? 'h-5 animate-pulse delay-200' : 'h-1'}`}></div>
            </div>
            
            <button 
              id="lyrics-play-toggle-btn"
              onClick={handleTogglePlay}
              className={`flex items-center space-x-1.5 px-4 py-1.5 rounded-xl font-medium text-xs shadow-md transition-all duration-200 ${
                isPlaying 
                  ? 'bg-plum-700 text-white hover:bg-plum-800' 
                  : 'bg-brand-500 text-white hover:bg-brand-600'
              }`}
            >
              {isPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5 fill-current" />
                  <span>정지</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>반주 ON</span>
                </>
              )}
            </button>

            {isPlaying && (
              <button 
                id="lyrics-play-reset-btn"
                onClick={handleResetSong}
                className="text-[10px] text-plum-600 underline font-serif hover:text-plum-800"
              >
                처음으로
              </button>
            )}
          </div>
        </div>

        {/* Scrolling progressive bar */}
        <div id="player-progress-bar-container" className="relative w-full h-1.5 bg-gray-100 rounded-full overflow-hidden mb-8">
          <div 
            className="absolute top-0 left-0 h-full bg-gradient-to-r from-brand-400 to-plum-600 transition-all duration-300"
            style={{ width: `${songProgress}%` }}
          ></div>
        </div>

        {/* Highlighted Scrolling Song Lyrics Blocks */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {songVerses.map((verse, index) => {
            const isCurrent = activeVerse === index && isPlaying;
            return (
              <div 
                key={index} 
                id={`lyrics-verse-block-${index}`}
                className={`p-6 rounded-2xl border transition-all duration-300 ${
                  isCurrent 
                    ? 'bg-plum-50 border-brand-300 scale-[1.02] shadow-sm' 
                    : 'bg-gray-50 border-gray-100'
                }`}
              >
                <div className="flex items-center justify-between mb-4 border-b border-gray-200/50 pb-2">
                  <h4 className={`text-xs font-serif font-bold ${isCurrent ? 'text-brand-600' : 'text-gray-500'}`}>{verse.title}</h4>
                  {isCurrent && (
                    <span className="flex items-center space-x-1 text-[10px] text-brand-600 bg-brand-100 border border-brand-200 px-2 py-0.5 rounded-full font-serif">
                      <Volume2 className="w-3 h-3 animate-bounce" />
                      <span>재생구간</span>
                    </span>
                  )}
                </div>
                <div className="space-y-3">
                  {verse.lines.map((line, lIdx) => (
                    <p 
                      key={lIdx} 
                      className={`font-serif text-sm sm:text-base tracking-wide transition-all ${
                        isCurrent 
                          ? 'text-plum-900 font-semibold' 
                          : 'text-gray-600 font-normal'
                      }`}
                    >
                      {line}
                    </p>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Alumni Executives Introduction */}
      <section id="alumni-officers" className="space-y-6">
        <h3 className="font-serif text-xl sm:text-2xl font-bold text-plum-950 flex items-center space-x-2 border-b border-plum-100 pb-3">
          <Shield className="w-5 h-5 text-plum-600" />
          <span>동창회 회장단 및 임원진</span>
        </h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {ALUMNI_OFFICERS.map((officer) => (
            <div 
              key={officer.id} 
              id={`officer-card-${officer.id}`}
              className="bg-white border border-gray-150 p-5 rounded-2xl shadow-3xs hover:border-plum-200 transition-colors flex flex-col justify-between"
            >
              <div className="space-y-2">
                <span className="inline-block px-2.5 py-1 rounded-full bg-plum-50 text-[10px] text-plum-700 border border-plum-100/50 font-bold">
                  {officer.role}
                </span>
                <div className="flex items-baseline space-x-1.5 pt-1">
                  <h4 className="text-base font-bold text-plum-950">{officer.name}</h4>
                  <span className="text-xs font-serif text-gray-500">({officer.gradYear} 졸)</span>
                </div>
                <p className="text-xs text-gray-600 leading-relaxed font-serif pt-1">
                  {officer.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Beautiful History Timeline */}
      <section id="school-history" className="space-y-6">
        <h3 className="font-serif text-xl sm:text-2xl font-bold text-plum-950 flex items-center space-x-2 border-b border-plum-100 pb-3">
          <Bookmark className="w-5 h-5 text-plum-600" />
          <span>모교 발자취 (GSGH Chronology)</span>
        </h3>

        <div className="relative border-l-2 border-plum-200 ml-4 sm:ml-6 pl-6 sm:pl-10 space-y-8 py-4">
          {SCHOOL_HISTORY.map((item, idx) => (
            <div key={item.id} id={`history-timeline-node-${item.id}`} className="relative group">
              {/* Bullet Node */}
              <div className="absolute -left-[35px] sm:-left-[49px] top-1.5 flex items-center justify-center w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-white border-2 border-brand-400 group-hover:bg-brand-500 group-hover:border-brand-500 transition-colors shadow-2xs z-10">
                <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-brand-500 group-hover:bg-white transition-colors"></div>
              </div>
              
              <div className="bg-white border border-gray-150 rounded-2xl p-5 shadow-3xs group-hover:border-plum-200 group-hover:bg-plum-50/10 transition-all duration-200">
                <span className="font-serif text-xs font-bold text-brand-600 block mb-1">{item.year}</span>
                <p className="text-sm font-medium text-plum-950 font-serif leading-relaxed">
                  {item.event}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}
