import React from 'react';
import { Flower, Phone, Mail, MapPin, ArrowUpRight, GraduationCap, Globe } from 'lucide-react';
import { GENERAL_STAFF_PHONE, ALUMNI_EMAIL, SCHOOL_ADDRESS } from '../data/mockData';

export default function GyeongsanFooter() {

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer id="main-footer" className="bg-neutral-900 border-t-4 border-plum-700 text-neutral-400 py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Upper footer columns */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Logo Column */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-plum-900/40 rounded-full border border-plum-800 text-rose-400">
                <Flower className="w-5 h-5 animate-pulse" />
              </div>
              <h2 className="font-serif text-lg font-bold text-white tracking-widest uppercase">
                慶山女子高等學校 同窓會
              </h2>
            </div>
            
            <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed max-w-sm font-serif">
              '참되고 착하고 아름답게.'<br />
              전통의 명문 사학 경산여고 졸업생 여러분의 소중하고 고귀한 보금자리입니다. 선후배 자매들이 한결같은 백목련과 은행나무의 향기로 동행합니다.
            </p>
            
            <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-plum-950 text-brand-300 border border-plum-900 text-xs font-serif font-semibold">
              <span>교훈: 진·선·미 (眞·善·美)</span>
            </div>
          </div>

          {/* Quick contact Column */}
          <div className="space-y-4">
            <h4 className="text-white text-xs sm:text-sm font-serif font-bold tracking-wider uppercase">
              동창회 종합 연대실
            </h4>
            
            <ul id="footer-contact-details" className="space-y-3.5 text-xs font-serif">
              <li className="flex items-center space-x-2">
                <Phone className="w-4 h-4 text-plum-400 shrink-0" />
                <span>총무처: {GENERAL_STAFF_PHONE}</span>
              </li>
              <li className="flex items-center space-x-2">
                <Mail className="w-4 h-4 text-plum-400 shrink-0" />
                <span>정보국: {ALUMNI_EMAIL}</span>
              </li>
              <li className="flex items-start space-x-2">
                <MapPin className="w-4 h-4 text-plum-400 shrink-0 mt-0.5" />
                <span>회관: {SCHOOL_ADDRESS}</span>
              </li>
            </ul>
          </div>

          {/* Links Column */}
          <div className="space-y-4">
            <h4 className="text-white text-xs sm:text-sm font-serif font-bold tracking-wider uppercase">
              자매기관 연계센터
            </h4>
            
            <div className="space-y-2 text-xs font-serif">
              <a 
                id="link-official-gsgh-school"
                href="https://school.gyo6.net/gsgh" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center justify-between p-2.5 rounded-xl bg-neutral-950/80 border border-neutral-800 hover:border-plum-700 hover:bg-neutral-950 text-neutral-300 transition-colors"
              >
                <div className="flex items-center space-x-2">
                  <Globe className="w-4 h-4 text-brand-400" />
                  <span>모교 공식 홈페이지</span>
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 text-neutral-500" />
              </a>

              <button 
                id="footer-scroll-top-btn"
                onClick={scrollToTop}
                className="w-full text-left p-2.5 rounded-xl bg-neutral-950/80 border border-neutral-800 hover:border-plum-700 hover:bg-neutral-950 text-neutral-300 transition-colors flex items-center justify-between"
              >
                <div className="flex items-center space-x-2">
                  <GraduationCap className="w-4 h-4 text-brand-400" />
                  <span>맨 위로 화면 스크롤</span>
                </div>
                <span className="text-[10px] text-neutral-600 font-serif">TOP ↑</span>
              </button>
            </div>
          </div>

        </div>

        {/* Lower footer row */}
        <div className="border-t border-neutral-800 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-serif">
          <div>
            &copy; 1972 - 2026 경산여자고등학교 총동창회. All Rights Reserved.
          </div>
          <div className="flex items-center space-x-4 text-neutral-500">
            <span>회칙 및 약관</span>
            <span>·</span>
            <span>개인정보 보존방침</span>
            <span>·</span>
            <span className="text-brand-300 font-semibold font-sans">GSGH Alumni Web v24.1</span>
          </div>
        </div>

      </div>
    </footer>
  );
}
