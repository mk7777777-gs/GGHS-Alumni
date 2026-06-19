import React, { useState } from 'react';
import { X, Sparkles, LogIn, Mail, Lock, User, GraduationCap, Flower } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess?: (email: string) => void;
}

export default function AuthModal({ isOpen, onClose, onLoginSuccess }: AuthModalProps) {
  const { signInWithEmail, signUpWithEmail, signInWithGoogle, setupProfile, currentUser } = useAuth();
  
  const [activeTab, setActiveTab] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [gradYear, setGradYear] = useState('15회');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [needSetup, setNeedSetup] = useState(false); // If Google login is successful but profile details are missing

  if (!isOpen) return null;

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    try {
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
    if (password.length < 6) {
      setErrorMsg('비밀번호는 최소 6자 이상으로 설정해 주세요.');
      return;
    }

    try {
      await signUpWithEmail(email, password, name, gradYear);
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

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const hasProfile = await signInWithGoogle();
      if (hasProfile) {
        setSuccessMsg('구글 인증 성공! 즐거운 여고 동창회 소통을 시작합니다.');
        if (onLoginSuccess && currentUser?.email) {
          onLoginSuccess(currentUser.email);
        }
        setTimeout(() => {
          onClose();
          resetForm();
        }, 1000);
      } else {
        // Auth is good, but Firestore details (name/gradYear) are needed!
        setNeedSetup(true);
      }
    } catch (err: any) {
      setErrorMsg('구글 동창 연대 인증 중 오류가 발생하였습니다.');
    }
  };

  const handleSetupProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    if (!name.trim()) {
      setErrorMsg('동명인의 식별을 위해 본명을 꼭 적어주세요.');
      return;
    }
    try {
      await setupProfile(name, gradYear);
      setSuccessMsg('구글 첫 가입 환영합니다! 프로필 작성이 유효하게 보관되었습니다.');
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
    setGradYear('15회');
    setErrorMsg('');
    setSuccessMsg('');
    setNeedSetup(false);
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
          <h3 className="font-serif text-xl font-bold text-plum-950">참되고 복되게, 목련의 품으로</h3>
          <p className="text-xs text-gray-400 font-serif leading-normal">
            경산여자고등학교 동창들의 안전하고 공정한 연대 공간입니다.
          </p>
        </div>

        {/* If Missing Profile Details (Google Sync Form) */}
        {needSetup ? (
          <form onSubmit={handleSetupProfileSubmit} className="space-y-4 animate-fade-in">
            <div className="p-4 bg-brand-50/70 border border-brand-200 rounded-2xl text-xs text-brand-900 leading-relaxed space-y-1">
              <span className="font-serif font-bold flex items-center space-x-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>구글 인증 완료! 프로필 추가 작성</span>
              </span>
              <p>동창생 명부 식별을 위해 본명 성함과 기수를 입력하여 주시면 회원가입이 최종 완성됩니다.</p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">성명(실명)</label>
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

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">졸업기수 선택</label>
                <div className="relative">
                  <GraduationCap className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                  <select 
                    value={gradYear}
                    onChange={(e) => setGradYear(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-neutral-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:border-plum-400 outline-none shadow-3xs text-gray-800"
                  >
                    {Array.from({ length: 45 }, (_, i) => `${i + 1}회`).map(val => (
                      <option key={val} value={val}>{val}</option>
                    ))}
                  </select>
                </div>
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
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-500 mb-1">성명(실명)</label>
                    <div className="relative">
                      <User className="absolute left-3 top-3 w-3.5 h-3.5 text-gray-400" />
                      <input 
                        type="text" 
                        required
                        placeholder="김목련"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full pl-8 pr-2 py-2 bg-neutral-50 border border-gray-200 rounded-xl text-xs focus:bg-white focus:border-plum-400 outline-none text-gray-800"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-500 mb-1">졸업기수</label>
                    <div className="relative">
                      <GraduationCap className="absolute left-3 top-3 w-3.5 h-3.5 text-gray-400" />
                      <select 
                        value={gradYear}
                        onChange={(e) => setGradYear(e.target.value)}
                        className="w-full pl-8 pr-2 py-2 bg-neutral-50 border border-gray-200 rounded-xl text-xs focus:bg-white focus:border-plum-400 outline-none text-gray-800"
                      >
                        {Array.from({ length: 45 }, (_, i) => `${i + 1}회`).map(val => (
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
                    type="password" 
                    required
                    placeholder="최소 6자 이상"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-neutral-50 border border-gray-200 rounded-xl text-xs sm:text-sm focus:bg-white focus:border-plum-400 outline-none shadow-3xs text-gray-800"
                  />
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
                className="w-full py-3 bg-plum-600 hover:bg-plum-700 text-white rounded-xl text-xs sm:text-sm font-bold shadow-md transition-colors flex items-center justify-center space-x-1"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{activeTab === 'signin' ? '로그인 대문 입장' : '회원가입 완료 서명'}</span>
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
              className="w-full py-3 border border-gray-250 hover:bg-neutral-50 rounded-xl text-xs sm:text-sm text-gray-700 font-bold transition-colors flex items-center justify-center space-x-2 shadow-3xs"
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
              <span>Google 계정으로 동창회 로그인</span>
            </button>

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
