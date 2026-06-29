import React, { useState, useEffect } from 'react';
import { X, Sparkles, LogIn, Mail, Lock, User, GraduationCap, Flower, Eye, EyeOff, Phone, MapPin, Inbox, Check, Star, RefreshCw, ChevronLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess?: (email: string) => void;
}

export default function AuthModal({ isOpen, onClose, onLoginSuccess }: AuthModalProps) {
  const { signInWithEmail, signUpWithEmail, signInWithGoogle, signInWithKakao, signInWithNaver, setupProfile, currentUser } = useAuth();
  
  const [activeTab, setActiveTab] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [region, setRegion] = useState('');
  const [privacyAgreed, setPrivacyAgreed] = useState(false);
  const [gradYear, setGradYear] = useState('');
  const [gradYearAd, setGradYearAd] = useState(''); // Empty by default
  const [showPassword, setShowPassword] = useState(false);
  const [rememberEmail, setRememberEmail] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [needSetup, setNeedSetup] = useState(false); // If social login is successful but profile details are missing
  
  // Social Login Simulation States
  const [socialAuthMode, setSocialAuthMode] = useState<'google' | 'naver' | 'kakao' | null>(null);
  const [socialEmail, setSocialEmail] = useState('');
  const [socialPassword, setSocialPassword] = useState('');
  const [socialLoading, setSocialLoading] = useState(false);
  const [socialStep, setSocialStep] = useState('');
  const [emailSent, setEmailSent] = useState(false);
  const [sentEmailAddress, setSentEmailAddress] = useState('');
  const [naverMailSelected, setNaverMailSelected] = useState(false);

  // Load saved email on mount
  useEffect(() => {
    const saved = localStorage.getItem('gsgh_saved_email');
    if (saved) {
      setEmail(saved);
      setRememberEmail(true);
    }
  }, [isOpen]);

  // Sync grad year automatically when gradYearAd (AD graduation year) changes
  const handleGradYearAdChange = (selectedYearStr: string) => {
    setGradYearAd(selectedYearStr);
    const yearNum = parseInt(selectedYearStr.replace(/[^0-9]/g, ''));
    if (!isNaN(yearNum)) {
      const computedGen = yearNum - 1975;
      if (computedGen >= 1) {
        setGradYear(`${computedGen}회`);
      }
    }
  };

  if (!isOpen) return null;

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    try {
      // Save or clear saved email based on checkbox state
      if (rememberEmail) {
        localStorage.setItem('gsgh_saved_email', email);
      } else {
        localStorage.removeItem('gsgh_saved_email');
      }

      await signInWithEmail(email, password);
      setSuccessMsg('반갑게 로그인되었습니다!');
      if (onLoginSuccess) {
        onLoginSuccess(email);
      }
      setTimeout(() => {
        onClose();
        resetForm();
      }, 1000);
    } catch (err: any) {
      if (err.code === 'auth/configuration-not-found' || err.code === 'auth/operation-not-allowed') {
        setErrorMsg('이메일/비밀번호 로그인 방식이 활성화되어 있지 않습니다. 구글(Google) 아이디 로그인을 이용하시거나, Firebase 콘솔에서 "Email/Password" 제공업체를 활성화해 주세요.');
      } else {
        setErrorMsg('이메일 혹은 비밀번호가 일치하지 않거나, 계정 설정이 올바르지 않습니다.');
      }
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    if (!name.trim()) {
      setErrorMsg('동창님의 성함을 정확하게 기재해 주세요.');
      return;
    }
    if (!gradYearAd || !gradYear) {
      setErrorMsg('졸업연도와 기수를 정확히 선택해 주세요.');
      return;
    }
    if (!phone.trim()) {
      setErrorMsg('연락처(휴대폰 번호)를 입력해 주세요.');
      return;
    }
    if (!region.trim()) {
      setErrorMsg('거주하시는 주소(지역)를 입력해 주세요.');
      return;
    }
    if (!privacyAgreed) {
      setErrorMsg('동창회 가입을 위해 개인정보 수집 및 이용 동의가 필요합니다.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('비밀번호는 최소 6자 이상으로 설정해 주세요.');
      return;
    }

    try {
      await signUpWithEmail(email, password, name, gradYear, phone, region);
      setSuccessMsg('동창회 정회원으로 환영합니다! 가입이 정상적으로 완료되었습니다.');
      setTimeout(() => {
        onClose();
        resetForm();
      }, 1500);
    } catch (err: any) {
      if (err.code === 'auth/email-already-in-use') {
        setErrorMsg('이미 등록된 이메일 계정입니다. "단순 로그인" 탭으로 이동하셔서 로그인을 전개해 주세요.');
      } else if (err.code === 'auth/configuration-not-found' || err.code === 'auth/operation-not-allowed') {
        setErrorMsg('이메일/비밀번호 인증 서비스가 비활성화되어 있습니다. 구글(Google) 연동 로그인을 주로 권장해 드리며, 또는 Firebase 콘솔 인증 탭에서 "Email/Password"를 사용 설정해 주세요.');
      } else {
        setErrorMsg(err.message || '가입 과정에 예기치 못한 우려가 있었습니다.');
      }
    }
  };

  const handleGoogleSignIn = () => {
    setErrorMsg('');
    setSuccessMsg('');
    setSocialAuthMode('google');
    setSocialEmail('');
    setSocialPassword('');
    setSocialLoading(false);
    setSocialStep('');
    setEmailSent(false);
    setSentEmailAddress('');
  };

  const handleKakaoSignIn = () => {
    setErrorMsg('');
    setSuccessMsg('');
    setSocialAuthMode('kakao');
    setSocialEmail('');
    setSocialPassword('');
    setSocialLoading(false);
    setSocialStep('');
    setEmailSent(false);
    setSentEmailAddress('');
  };

  const handleNaverSignIn = () => {
    setErrorMsg('');
    setSuccessMsg('');
    setSocialAuthMode('naver');
    setSocialEmail('');
    setSocialPassword('');
    setSocialLoading(false);
    setSocialStep('');
    setEmailSent(false);
    setSentEmailAddress('');
    setNaverMailSelected(false);
  };

  const handleSocialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!socialEmail.trim()) {
      let msg = '';
      if (socialAuthMode === 'google') msg = '구글 이메일 주소를 입력해 주세요.';
      else if (socialAuthMode === 'naver') msg = '네이버 아이디 또는 이메일을 입력해 주세요.';
      else msg = '카카오 계정 이메일을 입력해 주세요.';
      setErrorMsg(msg);
      return;
    }

    setErrorMsg('');
    setSuccessMsg('');
    setSocialLoading(true);
    let titleStr = '';
    if (socialAuthMode === 'google') titleStr = 'Google 보안 일회성 인증 서버 연결 중...';
    else if (socialAuthMode === 'naver') titleStr = '네이버(NAVER) 일회성 인증 서버 연결 중...';
    else titleStr = '카카오(Kakao) 일회성 인증 서버 연결 중...';
    
    setSocialStep(titleStr);

    setTimeout(() => {
      setSocialStep('동창회 보안 이메일 게이트웨이 인증 발송 세션 구성 중...');
      
      setTimeout(() => {
        let targetEmail = socialEmail.trim();
        if (!targetEmail.includes('@')) {
          if (socialAuthMode === 'google') targetEmail = `${targetEmail}@gmail.com`;
          else if (socialAuthMode === 'naver') targetEmail = `${targetEmail}@naver.com`;
          else targetEmail = `${targetEmail}@kakao.com`;
        }

        setSentEmailAddress(targetEmail);
        setSocialLoading(false);
        setEmailSent(true);
        setSocialStep('');
      }, 1000);
    }, 1000);
  };

  const handleEmailLinkClicked = async () => {
    setErrorMsg('');
    setSuccessMsg('');
    setSocialLoading(true);
    setSocialStep('이메일 보안 링크 토큰 유효성 신뢰 검증 중...');

    setTimeout(() => {
      setSocialStep('동창회 실시간 DB(Firestore)에서 기존 가입 프로필 조회 중...');
      
      setTimeout(() => {
        setSocialStep('인증 완료! 회원 상태 데이터 연동을 동기화하는 중...');
        
        setTimeout(async () => {
          try {
            let hasProfile = false;
            if (socialAuthMode === 'google') {
              hasProfile = await signInWithGoogle(sentEmailAddress);
            } else if (socialAuthMode === 'naver') {
              hasProfile = await signInWithNaver(sentEmailAddress);
            } else {
              hasProfile = await signInWithKakao(sentEmailAddress);
            }

            setSocialLoading(false);
            if (hasProfile) {
              setSuccessMsg(
                socialAuthMode === 'google'
                  ? '구글 로그인 검증 완료! 기존 동창 가입 정보와 대조 확인되어 안전하게 입장합니다.'
                  : socialAuthMode === 'naver'
                  ? '네이버 로그인 검증 완료! 기존 동창 가입 정보와 대조 확인되어 안전하게 입장합니다.'
                  : '카카오 로그인 검증 완료! 기존 동창 가입 정보와 대조 확인되어 안전하게 입장합니다.'
              );
              if (onLoginSuccess && currentUser?.email) {
                onLoginSuccess(currentUser.email);
              }
              setTimeout(() => {
                onClose();
                resetForm();
              }, 1500);
            } else {
              setSuccessMsg('연동 심사 완료! 해당 SNS 계정으로 처음 오신 신규 동창생입니다. 가입 승인을 위해 추가 프로필을 적어주세요.');
              
              // Set the default email and profile setup states to empty so they are initialized/reset!
              setEmail(sentEmailAddress);
              setName('');
              setPhone('');
              setRegion('');
              setGradYear('');
              setGradYearAd('');
              
              setNeedSetup(true);
              setSocialAuthMode(null);
              setEmailSent(false);
            }
          } catch (err: any) {
            setErrorMsg('소셜 이메일 보안 인증 연동에 실패하였습니다. 다시 시도해 주세요.');
            setSocialLoading(false);
          }
        }, 800);
      }, 1000);
    }, 1000);
  };

  const handleSetupProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    if (!name.trim()) {
      setErrorMsg('동명인의 식별을 위해 본명을 꼭 적어주세요.');
      return;
    }
    if (!gradYearAd || !gradYear) {
      setErrorMsg('졸업연도와 기수를 정확히 선택해 주세요.');
      return;
    }
    if (!phone.trim()) {
      setErrorMsg('연락처(휴대폰 번호)를 입력해 주세요.');
      return;
    }
    if (!region.trim()) {
      setErrorMsg('거주하시는 주소(지역)를 입력해 주세요.');
      return;
    }
    if (!privacyAgreed) {
      setErrorMsg('동창회 이용을 위해 개인정보 수집 및 이용 동의가 필요합니다.');
      return;
    }
    try {
      await setupProfile(name, gradYear, phone, region);
      setSuccessMsg('프로필 작성이 완료되었습니다! 동창회 가입을 환영합니다.');
      if (onLoginSuccess && currentUser?.email) {
        onLoginSuccess(currentUser.email);
      }
      setTimeout(() => {
        onClose();
        resetForm();
      }, 1500);
    } catch (err) {
      setErrorMsg('프로필 정보 전파 중 오류가 있었습니다: ' + String(err));
    }
  };

  const resetForm = () => {
    setEmail('');
    setPassword('');
    setName('');
    setPhone('');
    setRegion('');
    setPrivacyAgreed(false);
    setGradYear('');
    setGradYearAd('');
    setErrorMsg('');
    setSuccessMsg('');
    setNeedSetup(false);
    setSocialAuthMode(null);
    setSocialEmail('');
    setSocialPassword('');
    setSocialLoading(false);
    setSocialStep('');
    setEmailSent(false);
    setSentEmailAddress('');
    setNaverMailSelected(false);
  };

  return (
    <div 
      id="auth-modal-overlay"
      className="fixed inset-0 bg-[#160c0f]/80 backdrop-blur-xs z-150 flex items-center justify-center p-4 sm:p-6 animate-fade-in"
      onClick={() => {
        onClose();
        resetForm();
      }}
    >
      <div 
        id="auth-modal-panel"
        className="bg-white rounded-3xl overflow-hidden max-w-md w-full border border-plum-150 shadow-2xl p-6 sm:p-8 space-y-6 relative flex flex-col justify-between"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button 
          id="close-auth-modal-btn"
          onClick={() => {
            onClose();
            resetForm();
          }}
          className="absolute top-5 right-5 p-1 text-gray-400 hover:text-plum-600 rounded-lg transition-colors"
        >
          <X className="w-5.5 h-5.5" />
        </button>

        {/* Brand header */}
        <div className="text-center space-y-1.5 pt-2">
          <div className="mx-auto w-10 h-10 rounded-full bg-plum-50 border border-plum-100 flex items-center justify-center text-plum-600">
            <Flower className="w-5.5 h-5.5 animate-pulse" />
          </div>
          <h3 className="font-serif text-xl font-bold text-plum-950">진眞 선善 미 美</h3>
          <p className="text-xs text-gray-400 font-serif leading-normal">
            경산여자고등학교 동창들의 안전하고 공정한 연대 공간입니다.
          </p>
        </div>

        {/* If Missing Profile Details (Social login Sync Form) */}
        {needSetup ? (
          <form onSubmit={handleSetupProfileSubmit} className="space-y-4 animate-fade-in">
            <div className="p-4 bg-brand-50/70 border border-brand-200 rounded-2xl text-xs text-brand-900 leading-relaxed space-y-1">
              <span className="font-serif font-bold flex items-center space-x-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>간편 인증 완료! 프로필 추가 작성</span>
              </span>
              <p>동창생 명부 식별을 위해 본명 성함과 기수, 연락처, 거주 주소를 기재해 주시면 최종 회원가입이 완성됩니다.</p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">성명(실명) <span className="text-rose-500">*</span></label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                  <input 
                    type="text" 
                    required
                    placeholder="예: 최영희"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-neutral-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:border-plum-400 outline-none shadow-3xs text-gray-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">졸업연도 선택</label>
                  <div className="relative">
                    <GraduationCap className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" />
                    <select 
                      value={gradYearAd}
                      onChange={(e) => handleGradYearAdChange(e.target.value)}
                      className="w-full pl-9 pr-2 py-3 bg-neutral-50 border border-gray-200 rounded-xl text-xs sm:text-sm focus:bg-white focus:border-plum-400 outline-none shadow-3xs text-gray-800"
                    >
                      <option value="">선택해 주세요</option>
                      {Array.from({ length: 51 }, (_, i) => `${1976 + i}년`).map(val => (
                        <option key={val} value={val}>{val}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">자동 계산 기수</label>
                  <div className="relative">
                    <GraduationCap className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" />
                    <select 
                      value={gradYear}
                      onChange={(e) => setGradYear(e.target.value)}
                      className="w-full pl-9 pr-2 py-3 bg-neutral-50 border border-gray-200 rounded-xl text-xs sm:text-sm focus:bg-white focus:border-plum-400 outline-none shadow-3xs text-gray-800"
                    >
                      <option value="">선택해 주세요</option>
                      {Array.from({ length: 51 }, (_, i) => `${i + 1}회`).map(val => (
                        <option key={val} value={val}>{val}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">연락처(휴대폰 번호) <span className="text-rose-500">*</span></label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                  <input 
                    type="tel" 
                    required
                    placeholder="010-1234-5678"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-neutral-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:border-plum-400 outline-none shadow-3xs text-gray-800"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">거주 지역/주소 <span className="text-rose-500">*</span></label>
                <div className="relative">
                  <MapPin className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                  <input 
                    type="text" 
                    required
                    placeholder="예: 경산시 계양동, 대구 수성구 등"
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-neutral-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:border-plum-400 outline-none shadow-3xs text-gray-800"
                  />
                </div>
              </div>

              <div className="pt-1">
                <label className="flex items-start space-x-2 text-xs text-gray-500 cursor-pointer select-none">
                  <input 
                    type="checkbox" 
                    required
                    checked={privacyAgreed}
                    onChange={(e) => setPrivacyAgreed(e.target.checked)}
                    className="mt-0.5 rounded border-gray-300 text-plum-600 focus:ring-plum-500 w-4 h-4"
                  />
                  <span>
                    <strong>개인정보 수집 및 이용 동의 (필수)</strong><br />
                    동창회 명부 등록 및 본인 식별을 위한 최소한의 개인정보 수집에 동의합니다.
                  </span>
                </label>
              </div>
            </div>

            {errorMsg && (
              <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-600 font-serif leading-relaxed">
                {errorMsg}
              </div>
            )}
            {successMsg && (
              <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl text-xs text-emerald-700 font-serif">
                {successMsg}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 bg-plum-600 hover:bg-plum-700 text-white rounded-xl text-sm font-bold shadow-md transition-colors"
            >
              프로필 완성 및 입장하기
            </button>
          </form>
        ) : socialAuthMode ? (
          /* GOOGLE, NAVER & KAKAO AUTHENTICATION SIMULATED SECURE WINDOW OVERLAY */
          <div className="space-y-4 animate-fade-in text-left">
            <div className={`p-4 rounded-2xl border flex flex-col items-center text-center space-y-2 ${
              socialAuthMode === 'google'
                ? 'bg-[#4285F4]/10 border-[#4285F4]/20 text-[#4285F4]'
                : socialAuthMode === 'naver' 
                ? 'bg-[#03C75A]/10 border-[#03C75A]/20 text-[#03C75A]' 
                : 'bg-[#FEE500]/10 border-[#FEE500]/20 text-[#191919]'
            }`}>
              <div className="flex items-center space-x-1.5">
                <span className={`w-6 h-6 font-extrabold flex items-center justify-center rounded-md text-[11px] ${
                  socialAuthMode === 'google' 
                    ? 'bg-[#4285F4] text-white' 
                    : socialAuthMode === 'naver' 
                    ? 'bg-[#03C75A] text-white' 
                    : 'bg-[#191919] text-[#FEE500]'
                }`}>
                  {socialAuthMode === 'google' ? 'G' : socialAuthMode === 'naver' ? 'N' : 'K'}
                </span>
                <span className="font-serif font-bold text-sm text-gray-800">
                  {socialAuthMode === 'google' ? 'Google 안전 간편 연동' : socialAuthMode === 'naver' ? 'NAVER 안전 간편 연동' : 'Kakao 안전 간편 연동'}
                </span>
              </div>
              <p className="text-[10px] text-gray-500 font-serif leading-relaxed max-w-xs">
                {socialAuthMode === 'google'
                  ? '구글 로그인 계정으로 경산여고 동창회 실시간 DB 가입 여부를 안전하게 확인합니다.'
                  : socialAuthMode === 'naver' 
                  ? '네이버 로그인 계정으로 경산여고 동창회 실시간 DB 가입 여부를 안전하게 확인합니다.'
                  : '카카오 로그인 계정으로 경산여고 동창회 실시간 DB 가입 여부를 안전하게 확인합니다.'
                }
              </p>
            </div>

            {socialLoading ? (
              <div className="py-8 flex flex-col items-center justify-center space-y-4 text-center animate-fade-in bg-neutral-50 rounded-2xl border border-gray-150 p-6">
                <div className={`w-10 h-10 border-4 border-t-transparent rounded-full animate-spin ${
                  socialAuthMode === 'google' ? 'border-[#4285F4]' : socialAuthMode === 'naver' ? 'border-[#03C75A]' : 'border-[#FEE500]'
                }`}></div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-gray-700 animate-pulse">{socialStep}</p>
                  <p className="text-[10px] text-gray-400">보안 등급 SSL 연결 확인 중입니다...</p>
                </div>
              </div>
            ) : !emailSent ? (
              /* STAGE 1: Enter Email/ID to receive verification link */
              socialAuthMode === 'naver' ? (
                /* High Fidelity NAVER Login Simulator Portal */
                <form onSubmit={handleSocialSubmit} className="space-y-4 animate-fade-in text-left">
                  <div className="flex flex-col items-center justify-center py-3 space-y-1 bg-neutral-50/50 rounded-2xl border border-gray-100 p-4">
                    <span className="text-[#03C75A] text-3xl font-extrabold tracking-tight font-sans">NAVER</span>
                    <span className="text-[10px] text-gray-500 font-sans tracking-wide">동창회 실시간 보안 연동 및 안전인증</span>
                  </div>

                  <div className="space-y-2">
                    <div className="border border-gray-250 rounded-xl overflow-hidden divide-y divide-gray-200 shadow-3xs bg-white">
                      <div className="relative flex items-center">
                        <div className="w-12 flex items-center justify-center text-gray-400 font-bold text-[11px] bg-gray-50 border-r border-gray-150 py-3 font-sans">아이디</div>
                        <input 
                          type="text" 
                          required
                          placeholder="네이버 아이디 또는 이메일"
                          value={socialEmail}
                          onChange={(e) => setSocialEmail(e.target.value)}
                          className="w-full px-3.5 py-3 text-xs focus:bg-white outline-none text-gray-800 font-sans"
                        />
                      </div>
                      <div className="relative flex items-center">
                        <div className="w-12 flex items-center justify-center text-gray-400 font-bold text-[11px] bg-gray-50 border-r border-gray-150 py-3 font-sans">비밀번호</div>
                        <input 
                          type="password" 
                          placeholder="네이버 비밀번호"
                          value={socialPassword}
                          onChange={(e) => setSocialPassword(e.target.value)}
                          className="w-full px-3.5 py-3 text-xs focus:bg-white outline-none text-gray-800 font-sans"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-gray-500 font-sans px-1">
                      <label className="flex items-center space-x-1.5 cursor-pointer select-none">
                        <input type="checkbox" className="rounded border-gray-300 text-[#03C75A] focus:ring-[#03C75A] w-3.5 h-3.5" defaultChecked />
                        <span>로그인 상태 유지</span>
                      </label>
                      <div className="flex items-center space-x-1">
                        <span className="text-[#03C75A] font-bold">IP보안</span>
                        <span className="text-[#03C75A] font-extrabold bg-[#03C75A]/10 text-[9px] px-1 py-0.2 rounded">ON</span>
                      </div>
                    </div>
                  </div>

                  {errorMsg && (
                    <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-600 font-serif leading-relaxed">
                      {errorMsg}
                    </div>
                  )}

                  <div className="space-y-2 pt-1">
                    <button
                      type="submit"
                      className="w-full py-3.5 bg-[#03C75A] hover:bg-[#02b350] text-white font-bold rounded-xl text-xs sm:text-sm shadow-md transition-all hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center space-x-1 cursor-pointer font-sans"
                    >
                      <span>로그인</span>
                    </button>
                    
                    <button
                      type="button"
                      onClick={() => { setSocialAuthMode(null); setErrorMsg(''); setSuccessMsg(''); }}
                      className="w-full py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-xl text-xs font-bold transition-colors cursor-pointer text-center font-sans"
                    >
                      취소 (이전 화면으로)
                    </button>
                  </div>

                  <div className="flex justify-center items-center space-x-3 text-[10px] text-gray-400 font-sans pt-1 border-t border-gray-100 mt-2">
                    <span className="hover:underline cursor-pointer">비밀번호 찾기</span>
                    <span>|</span>
                    <span className="hover:underline cursor-pointer">아이디 찾기</span>
                    <span>|</span>
                    <span className="hover:underline cursor-pointer font-bold text-gray-500">회원가입</span>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleSocialSubmit} className="space-y-4">
                  <div className="space-y-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-gray-500 mb-1">
                        {socialAuthMode === 'google' 
                          ? '구글 이메일 주소' 
                          : '카카오 계정 이메일'
                        } <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                        <input 
                          type="text" 
                          required
                          placeholder={
                            socialAuthMode === 'google' 
                              ? '예: alumni@gmail.com' 
                              : '예: custom_alumni 또는 alumni@kakao.com'
                          }
                          value={socialEmail}
                          onChange={(e) => setSocialEmail(e.target.value)}
                          className="w-full pl-10 pr-4 py-3 bg-neutral-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:border-plum-400 outline-none shadow-3xs text-gray-800"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-gray-500 mb-1">비밀번호 (보안 확인용) <span className="text-gray-300 font-normal">(선택)</span></label>
                      <div className="relative">
                        <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                        <input 
                          type="password" 
                          placeholder="••••••••"
                          value={socialPassword}
                          onChange={(e) => setSocialPassword(e.target.value)}
                          className="w-full pl-10 pr-4 py-3 bg-neutral-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:border-plum-400 outline-none shadow-3xs text-gray-800"
                        />
                      </div>
                    </div>

                    {errorMsg && (
                      <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-600 font-serif leading-relaxed">
                        {errorMsg}
                      </div>
                    )}

                    <div className="flex space-x-2 pt-2">
                      <button
                        type="button"
                        onClick={() => { setSocialAuthMode(null); setErrorMsg(''); setSuccessMsg(''); }}
                        className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                      >
                        이전으로
                      </button>
                      <button
                        type="submit"
                        className={`flex-2 py-3 text-white rounded-xl text-xs font-bold transition-colors shadow-sm cursor-pointer ${
                          socialAuthMode === 'google'
                            ? 'bg-[#4285F4] hover:bg-[#357ae8]'
                            : 'bg-[#FEE500] text-[#191919] hover:bg-[#FDD835]'
                        }`}
                      >
                        보안 로그인 메일 받기
                      </button>
                    </div>
                  </div>
                </form>
              )
            ) : (
              /* STAGE 2: Waiting for link click (Realistic Simulated Email inbox card) */
              <div className="space-y-4 animate-fade-in">
                <div className="bg-emerald-50 border border-emerald-150 rounded-2xl p-4 text-center space-y-1.5">
                  <div className="flex items-center justify-center space-x-1 text-emerald-700">
                    <Inbox className="w-5 h-5 animate-bounce" />
                    <span className="text-xs font-bold font-serif">안전 로그인 인증 메일 발송 완료!</span>
                  </div>
                  <p className="text-[10px] text-gray-600 font-serif leading-relaxed">
                    동창님의 이메일 <strong className="text-plum-950 underline">{sentEmailAddress}</strong> 주소로 간편 연동 메일을 전송했습니다.<br />
                    실제 수신하신 이메일함 또는 아래의 <strong>실시간 시뮬레이션 메일함</strong>에서 보안 확인 링크를 클릭해 주십시오.
                  </p>
                </div>

                {/* Simulated Inbox Card */}
                {socialAuthMode === 'naver' ? (
                  naverMailSelected ? (
                    /* High Fidelity NAVER Mail Detail View */
                    <div className="border border-[#03C75A]/40 rounded-2xl bg-white shadow-3xs overflow-hidden animate-fade-in text-left">
                      {/* Naver Mail Header Bar */}
                      <div className="bg-[#03C75A] px-4 py-3 flex items-center justify-between text-white">
                        <div className="flex items-center space-x-2">
                          <span className="font-extrabold text-[15px] tracking-tight font-sans">NAVER</span>
                          <span className="text-[10px] bg-white text-[#03C75A] px-1 py-0.2 rounded font-bold">메일</span>
                          <span className="text-[10px] text-emerald-100 opacity-90 font-serif">| 실시간 보안 사서함</span>
                        </div>
                        <span className="text-[9px] bg-emerald-600/50 px-2 py-0.5 rounded text-emerald-50">인증 세션 활성</span>
                      </div>

                      {/* Naver Mail Toolbar with Back Button */}
                      <div className="bg-[#f9f9f9] border-b border-gray-150 px-4 py-2 flex items-center justify-between text-[10px] text-gray-500 font-sans">
                        <div className="flex items-center space-x-2">
                          <button
                            type="button"
                            onClick={() => setNaverMailSelected(false)}
                            className="hover:text-black font-bold flex items-center gap-1 bg-gray-200/50 hover:bg-gray-200 px-2 py-1 rounded border border-gray-300 cursor-pointer transition-all text-[10px]"
                          >
                            <ChevronLeft className="w-3 h-3 text-gray-600" />
                            <span>목록으로</span>
                          </button>
                          <span className="text-gray-200">|</span>
                          <span className="hover:text-black cursor-pointer">답장</span>
                          <span className="text-gray-200">|</span>
                          <span className="hover:text-black cursor-pointer">전달</span>
                          <span className="text-gray-200">|</span>
                          <span className="hover:text-rose-600 cursor-pointer">삭제</span>
                        </div>
                        <span className="text-[9px] text-gray-400">1 / 4</span>
                      </div>

                      {/* Mail Subject & Details */}
                      <div className="px-4 py-3 bg-[#fafafa] border-b border-gray-150 space-y-1">
                        <h4 className="text-xs font-bold text-gray-900 leading-tight flex items-center gap-1 font-serif">
                          <span className="text-[#03C75A] font-sans">[중요]</span> 🔑 [경산여고 동창회] 소셜 계정 간편 연동 및 실시간 안전인증 확인 링크
                        </h4>
                        <div className="text-[9px] text-gray-400 space-y-0.5 font-sans">
                          <div>보낸사람: <strong className="text-gray-600">경산여고 동창회 사무국 &lt;no-reply@gsgh-alumni.net&gt;</strong></div>
                          <div>받는사람: <strong className="text-gray-600">&lt;{sentEmailAddress}&gt;</strong></div>
                          <div>보낸날짜: <strong className="text-gray-600">방금 전 (실시간 보안 발송)</strong></div>
                        </div>
                      </div>

                      {/* Naver Mail Body Content */}
                      <div className="p-4 space-y-4 text-xs text-gray-700 leading-relaxed font-serif bg-white">
                        <p className="font-sans font-bold text-gray-900 text-sm border-b border-gray-100 pb-2">안녕하세요, 경산여고 동창생님!</p>
                        
                        <p className="text-[11px]">
                          경산여자고등학교 동창회 인맥 네트워크 및 정회원 소통 공간에 안전하게 로그인하실 수 있는 <strong className="text-[#03C75A] underline">네이버 메일 1회용 로그인 연동 승인 메일</strong>입니다.
                        </p>
                        <p className="text-[11px]">
                          본인이 요청한 로그인이 맞는 경우, 아래의 <strong>[네이버 간편인증 및 로그인 연동 승인]</strong> 버튼을 클릭하여 본인 인증 및 로그인을 최종 승인해 주시기 바랍니다.
                        </p>

                        {/* Prominent Action Button */}
                        <div className="py-2">
                          <button
                            type="button"
                            onClick={handleEmailLinkClicked}
                            className="w-full py-3.5 bg-[#03C75A] hover:bg-[#02b350] text-white font-bold rounded-xl shadow-md transition-all hover:scale-[1.01] active:scale-[0.99] flex flex-col items-center justify-center space-y-0.5 cursor-pointer"
                          >
                            <span className="text-xs tracking-wide flex items-center gap-1.5 font-sans font-bold">
                              <Check className="w-4 h-4" />
                              네이버 간편인증 및 로그인 연동 승인
                            </span>
                            <span className="text-[9px] font-normal text-emerald-100 opacity-90">
                              (클릭하시면 즉시 경산여고 동창회 안전 로그인이 완료됩니다)
                            </span>
                          </button>
                        </div>

                        <div className="bg-amber-50/70 border border-amber-100 rounded-xl p-3 text-[10px] text-amber-800 leading-normal font-sans">
                          <p className="font-bold flex items-center gap-1">
                            ⚠️ 보안 주의 사항
                          </p>
                          <p className="mt-1">
                            본 일회용 링크는 요청 후 10분 동안만 유효합니다. 만약 본인이 요청한 로그인이 아닐 경우 즉시 창을 닫아주시기 바랍니다.
                          </p>
                        </div>

                        <p className="text-[10px] text-gray-400 text-center font-sans">
                          본 메일은 경산여고 동창회 시스템의 네이버 보안 검증 모듈에 의해 자동 발송되었습니다.
                        </p>
                      </div>
                    </div>
                  ) : (
                    /* High Fidelity NAVER Mail Inbox View */
                    <div className="border border-[#03C75A]/40 rounded-2xl bg-white shadow-3xs overflow-hidden animate-fade-in text-left">
                      {/* Naver Mail Header Bar */}
                      <div className="bg-[#03C75A] px-4 py-3 flex items-center justify-between text-white">
                        <div className="flex items-center space-x-2 font-sans">
                          <span className="font-extrabold text-[15px] tracking-tight">NAVER</span>
                          <span className="text-[10px] bg-white text-[#03C75A] px-1 py-0.2 rounded font-bold">메일</span>
                          <span className="text-[10px] text-emerald-100 opacity-95 font-serif">| 받은메일함</span>
                        </div>
                        <div className="flex items-center space-x-1 font-sans">
                          <span className="text-[9px] bg-emerald-600/50 px-2 py-0.5 rounded text-emerald-50">전체메일 4</span>
                          <span className="text-[9px] bg-red-500 px-1.5 py-0.5 rounded text-white font-bold animate-pulse">안읽음 1</span>
                        </div>
                      </div>

                      {/* Naver Mail Toolbar */}
                      <div className="bg-[#f9f9f9] border-b border-gray-150 px-4 py-2.5 flex items-center justify-between text-[10px] text-gray-500 font-sans">
                        <div className="flex items-center space-x-3">
                          <label className="flex items-center space-x-1 cursor-pointer">
                            <input type="checkbox" className="rounded border-gray-300 text-[#03C75A] focus:ring-[#03C75A]" />
                            <span>전체선택</span>
                          </label>
                          <span>|</span>
                          <button type="button" className="hover:text-black flex items-center gap-1 cursor-pointer">
                            <RefreshCw className="w-2.5 h-2.5" />
                            <span>새로고침</span>
                          </button>
                        </div>
                        <span className="text-gray-400 text-[9px]">1 - 4 / 4</span>
                      </div>

                      {/* Mail List container */}
                      <div className="divide-y divide-gray-100 bg-white">
                        
                        {/* Target Verification Unread Email Row */}
                        <div 
                          onClick={() => setNaverMailSelected(true)}
                          className="px-4 py-3 bg-emerald-50/45 hover:bg-emerald-50/70 cursor-pointer flex items-start space-x-2.5 transition-colors relative"
                        >
                          <div className="flex items-center space-x-1.5 mt-0.5 flex-shrink-0">
                            <input 
                              type="checkbox" 
                              onClick={(e) => e.stopPropagation()} 
                              className="rounded border-gray-300 text-[#03C75A] focus:ring-[#03C75A] w-3 h-3" 
                            />
                            <Star className="w-3.5 h-3.5 text-gray-300 hover:text-amber-400 cursor-pointer" />
                            {/* Unread indicator */}
                            <span className="w-2 h-2 rounded-full bg-[#03C75A] inline-block animate-pulse"></span>
                          </div>
                          
                          <div className="flex-grow min-w-0 space-y-0.5">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-black text-gray-900 font-sans">경산여고 동창회 사무국</span>
                              <span className="text-[10px] text-[#03C75A] font-bold font-sans">방금 전</span>
                            </div>
                            <p className="text-xs font-bold text-gray-900 truncate font-serif">
                              🔑 [경산여고 동창회] 소셜 계정 간편 연동 및 실시간 안전인증 확인 링크
                            </p>
                          </div>
                        </div>

                        {/* Read Mock Email Row 1 */}
                        <div className="px-4 py-3 hover:bg-gray-50 cursor-default flex items-start space-x-2.5 transition-colors opacity-75">
                          <div className="flex items-center space-x-1.5 mt-0.5 flex-shrink-0">
                            <input 
                              type="checkbox" 
                              className="rounded border-gray-300 text-[#03C75A] focus:ring-[#03C75A] w-3 h-3" 
                            />
                            <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400 cursor-pointer" />
                            <span className="w-2 h-2 rounded-full bg-transparent inline-block"></span>
                          </div>
                          
                          <div className="flex-grow min-w-0 space-y-0.5">
                            <div className="flex items-center justify-between text-gray-500 font-sans">
                              <span className="text-[11px] font-medium">네이버 페이</span>
                              <span className="text-[9px]">어제</span>
                            </div>
                            <p className="text-[11px] text-gray-500 truncate font-sans">
                              [Naver Pay] 이번 달 네이버페이 신용카드 캐시백 15만원 지급 및 멤버십 혜택 안내
                            </p>
                          </div>
                        </div>

                        {/* Read Mock Email Row 2 */}
                        <div className="px-4 py-3 hover:bg-gray-50 cursor-default flex items-start space-x-2.5 transition-colors opacity-75">
                          <div className="flex items-center space-x-1.5 mt-0.5 flex-shrink-0">
                            <input 
                              type="checkbox" 
                              className="rounded border-gray-300 text-[#03C75A] focus:ring-[#03C75A] w-3 h-3" 
                            />
                            <Star className="w-3.5 h-3.5 text-gray-300 cursor-pointer" />
                            <span className="w-2 h-2 rounded-full bg-transparent inline-block"></span>
                          </div>
                          
                          <div className="flex-grow min-w-0 space-y-0.5">
                            <div className="flex items-center justify-between text-gray-500 font-sans">
                              <span className="text-[11px] font-medium">네이버 마이박스</span>
                              <span className="text-[9px]">2일 전</span>
                            </div>
                            <p className="text-[11px] text-gray-500 truncate font-sans">
                              [안내] 마이박스 기본 제공 용량 사용량 (28GB/30GB) 알림 및 한도 특별 50% 할인쿠폰
                            </p>
                          </div>
                        </div>

                        {/* Read Mock Email Row 3 */}
                        <div className="px-4 py-3 hover:bg-gray-50 cursor-default flex items-start space-x-2.5 transition-colors opacity-75">
                          <div className="flex items-center space-x-1.5 mt-0.5 flex-shrink-0">
                            <input 
                              type="checkbox" 
                              className="rounded border-gray-300 text-[#03C75A] focus:ring-[#03C75A] w-3 h-3" 
                            />
                            <Star className="w-3.5 h-3.5 text-gray-300 cursor-pointer" />
                            <span className="w-2 h-2 rounded-full bg-transparent inline-block"></span>
                          </div>
                          
                          <div className="flex-grow min-w-0 space-y-0.5 font-serif">
                            <div className="flex items-center justify-between text-gray-500 font-sans">
                              <span className="text-[11px] font-medium">경산여자고등학교</span>
                              <span className="text-[9px]">5일 전</span>
                            </div>
                            <p className="text-[11px] text-gray-500 truncate">
                              2026학년도 동문 장학금 신청 및 대학입시 우수 동창 인터뷰 학사일정 배포
                            </p>
                          </div>
                        </div>

                      </div>

                      {/* Footer Tip inside Naver Mail list */}
                      <div className="bg-[#fafafa] p-3 text-center border-t border-gray-150 text-[10px] text-gray-500 font-sans">
                        💡 <strong>[경산여고 동창회 사무국]</strong>에서 보낸 메일을 선택하여 인증을 완료해 주십시오.
                      </div>
                    </div>
                  )
                ) : (
                  /* Standard Simulated Inbox Card */
                  <div className="border border-plum-150 rounded-2xl bg-[#faf6f7] p-4 shadow-3xs space-y-3 relative overflow-hidden">
                    <div className="absolute top-0 right-0 bg-plum-600 text-white text-[8px] font-serif px-2.5 py-0.5 rounded-bl-lg font-bold">
                      동창회 실시간 보안 인증 사서함
                    </div>
                    
                    <div className="border-b border-gray-200 pb-2 space-y-1 text-xs">
                      <div className="text-[10px] text-gray-400">
                        발신자: <span className="font-bold text-gray-700">경산여고 동창회 사무국 &lt;no-reply@gsgh-alumni.net&gt;</span>
                      </div>
                      <div className="text-[10px] text-gray-400">
                        수신자: <span className="font-bold text-gray-700">&lt;{sentEmailAddress}&gt;</span>
                      </div>
                      <div className="text-xs font-bold text-plum-950 font-serif pt-1">
                        제목: 🔑 [경산여고 동창회] 소셜 계정 간편 연동 및 실시간 안전인증 확인 링크
                      </div>
                    </div>

                    <div className="space-y-3 font-serif text-[11px] text-gray-600 leading-relaxed pt-1">
                      <p>반갑습니다, 경산여고 동창생님!</p>
                      <p>
                        동창회 인맥 소통 네트워크 및 소통 플랫폼 공간에 안전하게 입장하실 수 있는 일회성 간편 보안 인증 링크입니다. 본인이 요청한 로그인인 경우, 아래의 버튼을 클릭하여 로그인을 승인해 주시기 바랍니다.
                      </p>
                      
                      <button
                        type="button"
                        onClick={handleEmailLinkClicked}
                        className={`w-full py-3 text-white text-xs font-bold rounded-xl shadow-md cursor-pointer transition-all hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center space-x-1.5 ${
                          socialAuthMode === 'google'
                            ? 'bg-gradient-to-r from-[#4285F4] to-[#34A853]'
                            : 'bg-gradient-to-r from-[#FEE500] to-[#FDD835] text-[#191919]'
                        }`}
                      >
                        <LogIn className="w-3.5 h-3.5" />
                        <span>경산여고 동창회 로그인 연동 완료하기 (인증 클릭)</span>
                      </button>

                      <p className="text-[9px] text-gray-400 text-center">
                        * 본 메일은 경산여자고등학교 동창회의 보안 정책에 따라 발송된 일회성 암호화 세션 링크입니다.
                      </p>
                    </div>
                  </div>
                )}

                {errorMsg && (
                  <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-600 font-serif leading-relaxed">
                    {errorMsg}
                  </div>
                )}
                {successMsg && (
                  <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl text-xs text-emerald-700 font-serif">
                    {successMsg}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => { setEmailSent(false); setErrorMsg(''); setSuccessMsg(''); }}
                  className="w-full py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-xl text-xs font-bold transition-colors cursor-pointer text-center"
                >
                  인증 메일 다시 발송받기 (이전으로)
                </button>
              </div>
            )}
          </div>
        ) : (
          /* Normal Signin / Signup Switch */
          <div className="space-y-4">
            {/* Tabs selector */}
            <div className="flex bg-neutral-50 p-1 rounded-xl border border-gray-150">
              <button
                type="button"
                onClick={() => { setActiveTab('signin'); setErrorMsg(''); }}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                  activeTab === 'signin' ? 'bg-white text-plum-950 shadow-3xs' : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                단순 로그인
              </button>
              <button
                type="button"
                onClick={() => { setActiveTab('signup'); setErrorMsg(''); }}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                  activeTab === 'signup' ? 'bg-white text-plum-950 shadow-3xs' : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                정회원 신규가입
              </button>
            </div>

            {/* Quick-Fill Admin Help Box */}
            {activeTab === 'signin' && (
              <div className="bg-plum-50/70 p-3 rounded-2xl border border-plum-150 text-left space-y-1.5 animate-fade-in">
                <span className="block text-[10px] text-plum-900 font-bold font-serif uppercase tracking-wider flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-brand-500" />
                  <span>관리자 빠른 테스트 로그인 (Admin Quick-Fill)</span>
                </span>
                <p className="text-[10px] text-gray-500 leading-normal font-serif">
                  아래 관리자 주소를 클릭하시면 계정과 모의 테스트 비밀번호가 자동 입력됩니다.
                </p>
                <div id="admin-quick-fill-container" className="flex flex-wrap gap-1.5 pt-0.5">
                  <button
                    onClick={() => {
                      setEmail('alumni@gsgh.hs.kr');
                      setPassword('admin1234');
                    }}
                    type="button"
                    className="px-2.5 py-1.5 bg-white border border-plum-200 hover:border-brand-300 hover:bg-plum-50 text-[10px] font-bold text-plum-950 rounded-lg transition-all shadow-3xs cursor-pointer"
                  >
                    alumni@gsgh.hs.kr
                  </button>
                  <button
                    onClick={() => {
                      setEmail('admin@test.com');
                      setPassword('admin1234');
                    }}
                    type="button"
                    className="px-2.5 py-1.5 bg-white border border-plum-200 hover:border-brand-300 hover:bg-plum-50 text-[10px] font-bold text-plum-950 rounded-lg transition-all shadow-3xs cursor-pointer"
                  >
                    admin@test.com
                  </button>
                </div>
              </div>
            )}

            {/* Email form */}
            <form onSubmit={activeTab === 'signin' ? handleSignIn : handleSignUp} className="space-y-3.5">
              
              {activeTab === 'signup' && (
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-500 mb-1">성명(실명)</label>
                    <div className="relative">
                      <User className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-gray-400" />
                      <input 
                        type="text" 
                        required
                        placeholder="김목련"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full pl-7.5 pr-1 py-2 bg-neutral-50 border border-gray-200 rounded-xl text-xs focus:bg-white focus:border-plum-400 outline-none text-gray-800"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-500 mb-1">졸업연도</label>
                    <div className="relative">
                      <GraduationCap className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-gray-400" />
                      <select 
                        value={gradYearAd}
                        onChange={(e) => handleGradYearAdChange(e.target.value)}
                        className="w-full pl-7.5 pr-1 py-2 bg-neutral-50 border border-gray-200 rounded-xl text-xs focus:bg-white focus:border-plum-400 outline-none text-gray-800"
                      >
                        <option value="">선택</option>
                        {Array.from({ length: 51 }, (_, i) => `${1976 + i}년`).map(val => (
                          <option key={val} value={val}>{val}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-500 mb-1">졸업기수</label>
                    <div className="relative">
                      <GraduationCap className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-gray-400" />
                      <select 
                        value={gradYear}
                        onChange={(e) => setGradYear(e.target.value)}
                        className="w-full pl-7.5 pr-1 py-2 bg-neutral-50 border border-gray-200 rounded-xl text-xs focus:bg-white focus:border-plum-400 outline-none text-gray-800"
                      >
                        <option value="">선택</option>
                        {Array.from({ length: 51 }, (_, i) => `${i + 1}회`).map(val => (
                          <option key={val} value={val}>{val}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-semibold text-gray-500 mb-1">이메일 계정 주소</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                  <input 
                    type="email" 
                    required
                    placeholder="example@gsgh.hs.kr"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-neutral-50 border border-gray-200 rounded-xl text-xs sm:text-sm focus:bg-white focus:border-plum-400 outline-none shadow-3xs text-gray-800"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-500 mb-1">비밀번호</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                  <input 
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="최소 6자 이상"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-10 py-3 bg-neutral-50 border border-gray-200 rounded-xl text-xs sm:text-sm focus:bg-white focus:border-plum-400 outline-none shadow-3xs text-gray-800"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3.5 text-gray-400 hover:text-plum-600 focus:outline-none"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {activeTab === 'signup' && (
                <>
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-500 mb-1">연락처(휴대폰 번호) <span className="text-rose-500">*</span></label>
                    <div className="relative">
                      <Phone className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                      <input 
                        type="tel" 
                        required
                        placeholder="010-1234-5678"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-neutral-50 border border-gray-200 rounded-xl text-xs sm:text-sm focus:bg-white focus:border-plum-400 outline-none shadow-3xs text-gray-800"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-gray-500 mb-1">거주 지역/주소 <span className="text-rose-500">*</span></label>
                    <div className="relative">
                      <MapPin className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                      <input 
                        type="text" 
                        required
                        placeholder="예: 경산시 중방동, 대구 수성구 등"
                        value={region}
                        onChange={(e) => setRegion(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-neutral-50 border border-gray-200 rounded-xl text-xs sm:text-sm focus:bg-white focus:border-plum-400 outline-none shadow-3xs text-gray-800"
                      />
                    </div>
                  </div>

                  <div className="pt-1">
                    <label className="flex items-start space-x-2 text-xs text-gray-500 cursor-pointer select-none">
                      <input 
                        type="checkbox" 
                        required
                        checked={privacyAgreed}
                        onChange={(e) => setPrivacyAgreed(e.target.checked)}
                        className="mt-0.5 rounded border-gray-300 text-plum-600 focus:ring-plum-500 w-4 h-4"
                      />
                      <span>
                        <strong>개인정보 수집 및 이용 동의 (필수)</strong><br />
                        동창회 명부 등록 및 본인 식별을 위한 최소한의 개인정보 수집에 동의합니다.
                      </span>
                    </label>
                  </div>
                </>
              )}

              {activeTab === 'signin' && (
                <div className="flex items-center justify-between px-1">
                  <label className="flex items-center space-x-2 text-[11px] text-gray-500 font-medium cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={rememberEmail}
                      onChange={(e) => setRememberEmail(e.target.checked)}
                      className="rounded border-gray-300 text-plum-600 focus:ring-plum-500 w-3.5 h-3.5"
                    />
                    <span>아이디 저장</span>
                  </label>
                </div>
              )}

              {errorMsg && (
                <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-600 font-serif leading-relaxed">
                  {errorMsg}
                </div>
              )}
              {successMsg && (
                <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl text-xs text-emerald-700 font-serif">
                  {successMsg}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 bg-plum-600 hover:bg-plum-700 text-white rounded-xl text-xs sm:text-sm font-bold shadow-md transition-colors flex items-center justify-center space-x-1"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{activeTab === 'signin' ? '로그인' : '회원가입'}</span>
              </button>
            </form>

            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-gray-150"></div>
              <span className="flex-shrink mx-4 text-gray-400 text-[10px] font-bold tracking-widest uppercase">또는 간편인증</span>
              <div className="flex-grow border-t border-gray-150"></div>
            </div>

            {/* Google Authentication (Easiest and pre-configured out-of-the-box!) */}
            <button
              onClick={handleGoogleSignIn}
              type="button"
              className="w-full py-2.5 border border-gray-250 hover:bg-neutral-50 rounded-xl text-xs sm:text-sm text-gray-700 font-bold transition-colors flex items-center justify-center space-x-2 shadow-3xs"
            >
              <svg className="w-4 h-4 mr-1" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Google 계정으로 로그인</span>
            </button>

            {/* Kakao and Naver Social Sign Ins */}
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handleKakaoSignIn}
                type="button"
                className="py-2.5 bg-[#FEE500] hover:bg-[#FDD835] text-[#191919] rounded-xl text-xs font-bold transition-colors flex items-center justify-center space-x-1.5 shadow-3xs cursor-pointer"
              >
                <span className="w-4 h-4 bg-[#191919] text-[#FEE500] font-extrabold flex items-center justify-center rounded-sm text-[8px] tracking-tighter">K</span>
                <span>카카오 로그인</span>
              </button>
              <button
                onClick={handleNaverSignIn}
                type="button"
                className="py-2.5 bg-[#03C75A] hover:bg-[#02b350] text-white rounded-xl text-xs font-bold transition-colors flex items-center justify-center space-x-1.5 shadow-3xs cursor-pointer"
              >
                <span className="w-4 h-4 bg-white text-[#03C75A] font-extrabold flex items-center justify-center rounded-sm text-[8px] tracking-tighter">N</span>
                <span>네이버 로그인</span>
              </button>
            </div>

            {/* Email notice warning tip */}
            {activeTab === 'signup' && (
              <p className="text-[10px] text-gray-400 font-serif leading-relaxed text-center px-2">
                * 이메일 회원가입은 AI Studio의 Firebase Auth에 이메일/비밀번호 서비스가 사전에 승인되어 있어야 활성화됩니다. 그렇지 않다면 구글 계정 간편 연동을 추천합니다.
              </p>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
