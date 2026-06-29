import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  User, Phone, MapPin, GraduationCap, CreditCard, Sparkles, Save, 
  CheckCircle, AlertCircle, Calendar, Coins, Clock, XCircle, History, Send, Check 
} from 'lucide-react';
import { collection, query, where, orderBy, onSnapshot, addDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { FeeRequest, FeeHistoryItem } from '../types';

export default function MyInfoSection() {
  const { userProfile, updateProfile, currentUser } = useAuth();
  
  const [name, setName] = useState('');
  const [gradYear, setGradYear] = useState('');
  const [gradYearAd, setGradYearAd] = useState('');
  const [phone, setPhone] = useState('');
  const [region, setRegion] = useState('');
  const [role, setRole] = useState<'admin' | 'user' | 'guest'>('guest');
  
  // Payment states
  const [feePaid, setFeePaid] = useState(false);
  const [feeAmountOption, setFeeAmountOption] = useState('50000'); // 5만원 default
  const [customFeeAmount, setCustomFeeAmount] = useState('');
  const [feeDate, setFeeDate] = useState('');

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Fee requests for the logged-in user
  const [myRequests, setMyRequests] = useState<FeeRequest[]>([]);
  const [loadingRequests, setLoadingRequests] = useState(true);

  // Transfer report form states
  const [reportAmountOption, setReportAmountOption] = useState('20000'); // 기본 연회비 2만원
  const [reportCustomAmount, setReportCustomAmount] = useState('');
  const [reportDepositor, setReportDepositor] = useState('');
  const [reportDate, setReportDate] = useState(new Date().toISOString().split('T')[0]);
  const [isSubmittingReport, setIsSubmittingReport] = useState(false);
  const [reportError, setReportError] = useState('');
  const [reportSuccess, setReportSuccess] = useState('');

  // Sync depositor default name when name/gradYear is loaded
  useEffect(() => {
    if (name) {
      setReportDepositor(`${name}${gradYear ? ' ' + gradYear : ''}`);
    }
  }, [name, gradYear]);

  // Sync user's payment requests in real-time
  useEffect(() => {
    if (!currentUser) return;

    setLoadingRequests(true);
    const q = query(
      collection(db, 'fee_requests'),
      where('uid', '==', currentUser.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetched: FeeRequest[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        fetched.push({
          id: docSnap.id,
          uid: data.uid || '',
          userName: data.userName || '',
          userGradYear: data.userGradYear || '',
          amount: data.amount || 0,
          depositorName: data.depositorName || '',
          date: data.date || '',
          status: data.status || 'pending',
          createdAt: data.createdAt || ''
        });
      });
      setMyRequests(fetched);
      setLoadingRequests(false);
    }, (error) => {
      console.warn("Failed to fetch my fee requests:", error);
      setLoadingRequests(false);
    });

    return () => unsubscribe();
  }, [currentUser]);

  // Handle transfer request submission
  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReportError('');
    setReportSuccess('');
    setIsSubmittingReport(true);

    if (!currentUser) {
      setReportError('로그인 후 이용 가능합니다.');
      setIsSubmittingReport(false);
      return;
    }

    if (!name.trim()) {
      setReportError('위의 개인 정보에서 성함을 기재하고 "동창 정보 실시간 저장"을 완료한 뒤 신청해 주세요.');
      setIsSubmittingReport(false);
      return;
    }

    if (!reportDepositor.trim()) {
      setReportError('은행 송금 시 사용하신 실제 입금자명을 입력해 주세요.');
      setIsSubmittingReport(false);
      return;
    }

    let finalAmount = 20000;
    if (reportAmountOption === 'custom') {
      const parsed = parseInt(reportCustomAmount.replace(/[^0-9]/g, ''));
      if (isNaN(parsed) || parsed < 1000) {
        setReportError('입금하신 금액을 올바르게 기재해 주세요 (최소 1,000원 이상).');
        setIsSubmittingReport(false);
        return;
      }
      finalAmount = parsed;
    } else {
      finalAmount = parseInt(reportAmountOption);
    }

    try {
      await addDoc(collection(db, 'fee_requests'), {
        uid: currentUser.uid,
        userName: name,
        userGradYear: gradYear || '미지정',
        amount: finalAmount,
        depositorName: reportDepositor,
        date: reportDate,
        status: 'pending',
        createdAt: new Date().toISOString()
      });

      setReportSuccess(`대구은행 계좌로 송금하신 ${finalAmount.toLocaleString()}원에 대해 수납 확인 신청을 성공적으로 접수했습니다. 재무임원(최선아 동문) 확인 후 즉시 정회원으로 등업됩니다!`);
      
      // Reset custom form if any
      setReportCustomAmount('');
      
      // Auto dismiss success
      setTimeout(() => setReportSuccess(''), 7000);
    } catch (err) {
      console.error("Failed to submit fee request:", err);
      setReportError('송금 보고 제출 도중 오류가 발생했습니다: ' + (err instanceof Error ? err.message : String(err)));
    } finally {
      setIsSubmittingReport(false);
    }
  };

  // Initialize fields from profile
  useEffect(() => {
    if (userProfile) {
      setName(userProfile.name || '');
      setGradYear(userProfile.gradYear || '15회');
      setPhone(userProfile.phone || '');
      setRegion(userProfile.region || '');
      setRole(userProfile.role || 'user');
      setFeePaid(userProfile.feePaid || false);
      
      // Auto-set AD year based on grad year if possible
      const yearNum = parseInt(userProfile.gradYear?.replace(/[^0-9]/g, '') || '');
      if (!isNaN(yearNum)) {
        setGradYearAd(`${1975 + yearNum}년`);
      }

      if (userProfile.feeAmount) {
        const amtStr = String(userProfile.feeAmount);
        if (['10000', '30000', '50000', '100000'].includes(amtStr)) {
          setFeeAmountOption(amtStr);
          setCustomFeeAmount('');
        } else {
          setFeeAmountOption('custom');
          setCustomFeeAmount(amtStr);
        }
      }
      
      setFeeDate(userProfile.feeDate || new Date().toISOString().split('T')[0]);
    }
  }, [userProfile]);

  // Sync grad year automatically when gradYearAd (AD graduation year) changes
  const handleGradYearAdChange = (selectedYearStr: string) => {
    setGradYearAd(selectedYearStr);
    if (!selectedYearStr) {
      setGradYear('');
      return;
    }
    const yearNum = parseInt(selectedYearStr.replace(/[^0-9]/g, ''));
    if (!isNaN(yearNum)) {
      const computedGen = yearNum - 1975;
      if (computedGen >= 1) {
        setGradYear(`${computedGen}회`);
      }
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setIsSaving(true);

    if (!name.trim()) {
      setErrorMsg('동창님의 본명(성함)을 정확히 입력해 주세요.');
      setIsSaving(false);
      return;
    }

    if (!gradYear) {
      setErrorMsg('졸업 기수를 선택해 주세요.');
      setIsSaving(false);
      return;
    }

    if (!phone.trim()) {
      setErrorMsg('연락처(휴대폰 번호)를 기재해 주세요.');
      setIsSaving(false);
      return;
    }

    if (!region.trim()) {
      setErrorMsg('주소(거주지역)를 입력해 주세요.');
      setIsSaving(false);
      return;
    }

    let finalFeePaid = feePaid;
    let finalFeeAmount = 0;
    
    if (role !== 'admin') {
      // 일반 회원은 회비 수납 여부를 직접 변경 불가 (기존 DB 값 유지)
      finalFeePaid = userProfile?.feePaid || false;
      finalFeeAmount = userProfile?.feeAmount || 0;
    } else {
      if (feePaid) {
        if (feeAmountOption === 'custom') {
          const parsed = parseInt(customFeeAmount.replace(/[^0-9]/g, ''));
          if (isNaN(parsed) || parsed <= 0) {
            setErrorMsg('직접 입력할 납부 금액을 올바르게 기재해 주세요 (예: 50000).');
            setIsSaving(false);
            return;
          }
          finalFeeAmount = parsed;
        } else {
          finalFeeAmount = parseInt(feeAmountOption);
        }
      }
    }

    // Role mapping rule: "회원가입을 하면 준회원, 회비를 납부하면 정회원으로 설정하도록 하고 모든 내용이 DB에 저장되도록 해줘."
    // role: 'admin' is preserved. If user is admin, keep admin.
    // If user is not admin: if finalFeePaid is true -> 'user' (정회원), else 'guest' (준회원)
    let finalRole = role;
    if (role !== 'admin') {
      finalRole = finalFeePaid ? 'user' : 'guest';
    }

    try {
      await updateProfile({
        name,
        gradYear,
        phone,
        region,
        role: finalRole,
        feePaid: finalFeePaid,
        feeAmount: finalFeeAmount,
        feeDate: finalFeePaid ? (role === 'admin' ? feeDate : (userProfile?.feeDate || feeDate)) : undefined,
      });

      setSuccessMsg('동창님의 정보가 실시간 데이터베이스(DB)에 안전하게 반영되었습니다.');
      setIsSaving(false);
      
      // Auto-dismiss success message
      setTimeout(() => {
        setSuccessMsg('');
      }, 4000);
    } catch (err: any) {
      setErrorMsg('정보 변경 사항을 저장하는 도중 오류가 발생했습니다: ' + (err.message || String(err)));
      setIsSaving(false);
    }
  };

  if (!currentUser) {
    return (
      <div className="bg-white rounded-3xl p-8 border border-gray-150 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
        <h3 className="font-serif text-lg font-bold text-gray-900">로그인이 필요한 페이지입니다</h3>
        <p className="text-sm text-gray-500">동창회 My 정보 탭을 이용하시려면 먼저 우측 상단에서 로그인을 수행해 주세요.</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      
      {/* Visual Header */}
      <div className="bg-gradient-to-r from-plum-700 via-plum-800 to-plum-950 text-white rounded-3xl p-6 sm:p-8 shadow-md relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-10 -mt-10 blur-xl"></div>
        <div className="absolute bottom-0 left-1/3 w-24 h-24 bg-brand-500/10 rounded-full blur-lg"></div>
        
        <div className="relative z-10 space-y-3">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 bg-white/10 rounded-full text-xs text-plum-100 font-serif font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-brand-300 animate-pulse" />
            <span>경산여고 동창회 개인정보 센터</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-serif font-bold tracking-tight">
            {name || '동창'}님의 <span className="text-brand-300">My 정보 및 회비 관리</span>
          </h2>
          <p className="text-xs sm:text-sm text-plum-100/90 leading-relaxed max-w-xl font-serif">
            자신의 졸업 기수, 주소지 및 연락처를 변경하실 수 있으며, 회비 납부 내역 등록을 통하여 준회원(회비 미납)에서 정회원(회비 완납) 자격으로 자동 전환하실 수 있습니다.
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="bg-white rounded-3xl border border-plum-100 shadow-sm overflow-hidden divide-y divide-gray-100">
        
        {/* Section 1: Basic Profile */}
        <div className="p-6 sm:p-8 space-y-5">
          <h3 className="text-base font-serif font-bold text-plum-950 flex items-center space-x-2">
            <User className="w-5 h-5 text-plum-600" />
            <span>기본 인적사항 변경</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Name */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5">동창명(성함) <span className="text-rose-500">*</span></label>
              <div className="relative">
                <User className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                <input 
                  type="text" 
                  required
                  placeholder="예: 김동문"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-neutral-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:border-plum-400 outline-none text-gray-800 transition-all"
                />
              </div>
            </div>

            {/* Email (Read-only) */}
            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5">이메일 계정 (수정 불가)</label>
              <div className="relative">
                <input 
                  type="text" 
                  disabled
                  value={currentUser.email || ''}
                  className="w-full px-4 py-3 bg-neutral-100 border border-neutral-200 rounded-xl text-sm text-gray-400 outline-none cursor-not-allowed"
                />
              </div>
            </div>

            {/* Graduation Year Select */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5">졸업연도 선택</label>
              <div className="relative">
                <GraduationCap className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                <select 
                  value={gradYearAd}
                  onChange={(e) => handleGradYearAdChange(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-neutral-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:border-plum-400 outline-none text-gray-800 transition-all"
                >
                  <option value="">선택해 주세요</option>
                  {Array.from({ length: 51 }, (_, i) => `${1976 + i}년`).map(val => (
                    <option key={val} value={val}>{val}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Graduation Gen Select */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5">자동 계산 기수</label>
              <div className="relative">
                <GraduationCap className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                <select 
                  value={gradYear}
                  onChange={(e) => setGradYear(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-neutral-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:border-plum-400 outline-none text-gray-800 transition-all"
                >
                  <option value="">선택해 주세요</option>
                  {Array.from({ length: 51 }, (_, i) => `${i + 1}회`).map(val => (
                    <option key={val} value={val}>{val}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Phone */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5">휴대폰 번호 <span className="text-rose-500">*</span></label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                <input 
                  type="tel" 
                  required
                  placeholder="010-1234-5678"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-neutral-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:border-plum-400 outline-none text-gray-800 transition-all"
                />
              </div>
            </div>

            {/* Region / Address */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5">거주 주소지(지역) <span className="text-rose-500">*</span></label>
              <div className="relative">
                <MapPin className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                <input 
                  type="text" 
                  required
                  placeholder="예: 경산시 계양동, 대구 수성구 등"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-neutral-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:border-plum-400 outline-none text-gray-800 transition-all"
                />
              </div>
            </div>

          </div>

          <div className="p-3.5 bg-neutral-50 rounded-2xl border border-gray-200/60 flex items-start space-x-2.5 text-xs text-gray-500 font-serif leading-normal">
            <span className="font-bold text-plum-600">동창회원 등급:</span>
            <span>
              현재 동창님의 권한 등급은 <strong>{role === 'admin' ? '사무국 어드민(Admin)' : role === 'user' ? '정회원(회비 납부자)' : '준회원(회비 미납자)'}</strong> 상태입니다. 
              {role === 'guest' && ' 아래 회비 납부 내역을 체크하시면 즉시 정회원으로 자동 격상되어 사무국의 승인을 즉시 받게 됩니다.'}
              {role === 'user' && ' 동창회 정회원으로서 동창 네트워크 조회 및 모든 본인 작성 글 수정 권한이 상시 보장됩니다.'}
            </span>
          </div>
        </div>

        {/* Section 2: Fee Payment & DB Persistence */}
        <div className="p-6 sm:p-8 space-y-5 bg-plum-50/15">
          <h3 className="text-base font-serif font-bold text-plum-950 flex items-center space-x-2">
            <CreditCard className="w-5 h-5 text-plum-600" />
            <span>동창회비 납부 및 회원등급 연동</span>
          </h3>

          <div className="space-y-4">
            {role === 'admin' ? (
              <>
                {/* Fee Paid Checkbox for Admin */}
                <div className="p-4 bg-white border border-plum-100 rounded-2xl flex items-center justify-between shadow-3xs animate-fade-in">
                  <div className="space-y-0.5">
                    <span className="block text-sm font-serif font-bold text-plum-950">연회비 납부 등록 여부 (어드민 전용)</span>
                    <span className="block text-xs text-gray-400 font-serif">연도별 정회원 연회비(최소 1만원 이상) 납부 내역입니다.</span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={feePaid}
                      onChange={(e) => setFeePaid(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-350 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-plum-600"></div>
                  </label>
                </div>

                {feePaid && (
                  <div className="p-5 bg-white border border-gray-150 rounded-3xl space-y-4 animate-fade-in">
                    
                    {/* Fee Amount Option Selection */}
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 mb-2">실제 납부 수령액 선택 혹은 직접 입력</label>
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                        {[
                          { val: '10000', label: '1만원' },
                          { val: '30000', label: '3만원' },
                          { val: '50000', label: '5만원' },
                          { val: '100000', label: '10만원' },
                          { val: 'custom', label: '직접 입력' },
                        ].map((opt) => (
                          <button
                            key={opt.val}
                            type="button"
                            onClick={() => setFeeAmountOption(opt.val)}
                            className={`py-2 px-3 text-xs font-semibold rounded-xl border transition-all ${
                              feeAmountOption === opt.val
                                ? 'bg-plum-600 text-white border-plum-700 shadow-3xs'
                                : 'bg-neutral-50 text-gray-600 border-gray-200 hover:bg-neutral-100'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Custom Fee Amount Input */}
                    {feeAmountOption === 'custom' && (
                      <div className="animate-fade-in">
                        <label className="block text-xs font-semibold text-gray-500 mb-1.5">직접 입력할 납부 수령액 (원)</label>
                        <div className="relative">
                          <Coins className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                          <input
                            type="number"
                            min="1000"
                            required
                            placeholder="예: 70000 (쉼표 없이 입력)"
                            value={customFeeAmount}
                            onChange={(e) => setCustomFeeAmount(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 bg-neutral-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:border-plum-400 outline-none text-gray-800 transition-all font-mono"
                          />
                        </div>
                      </div>
                    )}

                    {/* Fee Paid Date */}
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 mb-1.5">납부 일자</label>
                      <div className="relative">
                        <Calendar className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                        <input 
                          type="date" 
                          required
                          value={feeDate}
                          onChange={(e) => setFeeDate(e.target.value)}
                          className="w-full pl-10 pr-4 py-3 bg-neutral-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:border-plum-400 outline-none text-gray-800 transition-all font-mono"
                        />
                      </div>
                    </div>

                  </div>
                )}
              </>
            ) : (
              // Non-admin Display
              <div className="space-y-4 animate-fade-in">
                {userProfile?.feePaid ? (
                  /* Fee Paid: Authorized Member */
                  <div className="p-6 bg-gradient-to-b from-emerald-50/50 to-emerald-50/20 border border-emerald-200 rounded-3xl space-y-4 text-center">
                    <div className="mx-auto w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shadow-3xs">
                      <CheckCircle className="w-6 h-6" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-base font-serif font-bold text-emerald-950">🌸 동창회비 납부 및 정회원 완료 🌸</h4>
                      <p className="text-xs text-gray-500 max-w-md mx-auto leading-relaxed">
                        송금해주신 동창회비가 대조되어 사무국의 최종 수납 승인을 받았습니다.<br />
                        자랑스러운 <strong>경산여고 정회원</strong> 자격이 활성화되었습니다.
                      </p>
                    </div>
                    
                    <div className="inline-grid grid-cols-2 gap-x-8 gap-y-1 text-left bg-white border border-emerald-100 p-4 rounded-2xl max-w-sm mx-auto text-xs text-gray-600 font-serif">
                      <span className="font-semibold text-gray-400">납부 수령액:</span>
                      <span className="font-mono font-bold text-gray-800">{(userProfile.feeAmount || 0).toLocaleString()}원</span>
                      <span className="font-semibold text-gray-400">납부 승인일:</span>
                      <span className="font-mono text-gray-800">{userProfile.feeDate || '확인 완료'}</span>
                    </div>

                    <p className="text-[11px] text-emerald-700 font-serif leading-normal max-w-md mx-auto">
                      "동창 선후배 간의 만남과 소중한 인연을 지키고, 사랑하는 후배들의 장학 사업에 큰 빛을 나누어주셔서 마음 깊이 머리 숙여 감사드립니다."
                    </p>
                  </div>
                ) : (
                  /* Fee Unpaid: Unverified Guest Member instructions */
                  <div className="p-6 bg-white border border-plum-100 rounded-3xl space-y-4">
                    <div className="flex items-center space-x-3 text-plum-950 font-serif font-bold border-b border-gray-100 pb-3.5">
                      <div className="w-8 h-8 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100">
                        <Coins className="w-4 h-4" />
                      </div>
                      <span className="text-sm">🔒 동창회비 납부 및 정회원 연동 안내</span>
                    </div>

                    <div className="space-y-2.5 text-xs text-gray-600 leading-relaxed font-serif">
                      <p>
                        동창회비는 일반 회원이 웹페이지에 직접 체크하여 등록할 수 없으며, 계좌 송금 시 <strong>동창회 사무국에서 입금 내역을 확인한 후 정회원으로 공식 승인 및 등업</strong>해 드립니다.
                      </p>
                      
                      <div className="p-4 bg-plum-50/30 rounded-2xl border border-plum-100/50 space-y-1.5 font-serif">
                        <div className="flex justify-between">
                          <span className="text-gray-400 font-semibold">정회원 연회비:</span>
                          <span className="text-plum-950 font-bold">20,000원 (최소 2만 원 이상 자유 납부)</span>
                        </div>
                        <div className="flex justify-between border-t border-dashed border-plum-100 pt-1.5 mt-1.5">
                          <span className="text-gray-400 font-semibold">수납 공식 계좌:</span>
                          <span className="text-brand-600 font-mono font-bold">대구은행 053-12-34567</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400 font-semibold">예금주:</span>
                          <span className="text-plum-950 font-bold">경산여고 총동창회 (사무국 최선아)</span>
                        </div>
                      </div>

                      <p className="text-[11px] text-gray-400 italic">
                        ※ 송금 시 반드시 동창님의 성함과 기수를 함께 적어주세요 (예: <strong>홍길동15회</strong>).
                      </p>
                      
                      <div className="p-3 bg-amber-50/50 rounded-xl border border-amber-100 text-[11px] text-amber-800 leading-normal font-serif">
                        🌸 스스로 돕고 싶은 아름다운 마음을 나눌 수 있는 <strong>상세 가이드와 따스한 감동의 글</strong>은 홈페이지 상단의 <strong>[공지사항]</strong> 탭에 <strong>"🌸 경산여고 동창회비 납부 안내"</strong>라는 제목으로 게시되어 있습니다. 꼭 읽어보시고 자랑스러운 정회원으로 우리들의 찬란한 동행에 기쁘게 참여해 주시기 바랍니다!
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Section 3: Save button with Status messages */}
        <div className="p-6 sm:p-8 space-y-4">
          
          {errorMsg && (
            <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl text-xs text-rose-600 leading-relaxed font-serif flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl text-xs text-emerald-700 leading-relaxed font-serif flex items-center space-x-2">
              <CheckCircle className="w-4 h-4 flex-shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isSaving}
            className="w-full py-4 bg-plum-600 hover:bg-plum-700 disabled:bg-plum-400 text-white rounded-2xl text-sm font-bold shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center space-x-2 cursor-pointer"
          >
            <Save className={`w-4 h-4 ${isSaving ? 'animate-spin' : ''}`} />
            <span>{isSaving ? '실시간 DB에 보관 중...' : '동창 정보 및 회비 내역 실시간 저장'}</span>
          </button>
        </div>

      </form>

      {/* 🌸 NEW SECTION: 나의 동창회비 납부 내역 및 송금 확인 신청 🌸 */}
      <div className="mt-8 bg-white border border-plum-100 rounded-3xl shadow-2xs overflow-hidden font-serif">
        {/* Header */}
        <div className="p-5 sm:p-6 bg-plum-50/20 border-b border-plum-50">
          <h3 className="text-sm sm:text-base font-bold text-plum-950 flex items-center space-x-2">
            <History className="w-5 h-5 text-plum-600" />
            <span>나의 동창회비 납부 및 입금 승인 신청 내역</span>
          </h3>
          <p className="text-xs text-gray-400 mt-1">
            대구은행 계좌 송금 내역에 근거하여 수납 대조 요청을 등록하시면, 재무국 관리자가 즉시 확인하여 "정회원" 자격을 활성화해 드립니다.
          </p>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 sm:p-8">
          
          {/* Left Side: Transfer Report Submission */}
          <div className="lg:col-span-7 space-y-5">
            <div className="border-b border-gray-100 pb-2">
              <h4 className="text-xs sm:text-sm font-bold text-plum-950 flex items-center space-x-1.5">
                <Send className="w-4 h-4 text-plum-600" />
                <span>대구은행 송금 완료 내역 보고 양식</span>
              </h4>
            </div>

            <form onSubmit={handleReportSubmit} className="space-y-4">
              
              {/* Amount option */}
              <div>
                <label className="block text-[11px] font-semibold text-gray-500 mb-2">실제 입금한 회비 액수 선택</label>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {[
                    { val: '20000', label: '2만원' },
                    { val: '30000', label: '3만원' },
                    { val: '50000', label: '5만원' },
                    { val: '100000', label: '10만원' },
                    { val: 'custom', label: '직접 입력' },
                  ].map((opt) => (
                    <button
                      key={opt.val}
                      type="button"
                      onClick={() => setReportAmountOption(opt.val)}
                      className={`py-2 px-1 text-xs font-semibold rounded-xl border transition-all cursor-pointer text-center ${
                        reportAmountOption === opt.val
                          ? 'bg-plum-600 text-white border-plum-700 shadow-3xs'
                          : 'bg-neutral-50 text-gray-600 border-gray-200 hover:bg-neutral-100/80'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom amount */}
              {reportAmountOption === 'custom' && (
                <div className="animate-fade-in">
                  <label className="block text-[11px] font-semibold text-gray-500 mb-1.5">직접 입력할 송금 수령액 (원)</label>
                  <div className="relative">
                    <Coins className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                    <input
                      type="number"
                      min="1000"
                      required
                      placeholder="예: 40000 (쉼표 없이 입력)"
                      value={reportCustomAmount}
                      onChange={(e) => setReportCustomAmount(e.target.value)}
                      className="w-full pl-9 pr-4 py-2.5 bg-neutral-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:border-plum-400 outline-none text-gray-800 transition-all font-mono"
                    />
                  </div>
                </div>
              )}

              {/* Depositor Name */}
              <div>
                <label className="block text-[11px] font-semibold text-gray-500 mb-1.5">
                  통장에 표시된 송금인 성함 (동명이인 구분용)
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    required
                    placeholder="예: 홍길동 15회"
                    value={reportDepositor}
                    onChange={(e) => setReportDepositor(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 bg-neutral-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:border-plum-400 outline-none text-gray-800 transition-all"
                  />
                </div>
                <p className="text-[10px] text-gray-400 mt-1">
                  ※ 대조 속도를 높이기 위해 계좌 송금 시 이름 뒤에 졸업 기수(예: 15회)를 적어 보낸 후, 동일하게 적어주십시오.
                </p>
              </div>

              {/* Report Date */}
              <div>
                <label className="block text-[11px] font-semibold text-gray-500 mb-1.5">실제 계좌 송금일</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <input
                    type="date"
                    required
                    value={reportDate}
                    onChange={(e) => setReportDate(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 bg-neutral-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:border-plum-400 outline-none text-gray-800 transition-all font-mono"
                  />
                </div>
              </div>

              {/* Status alerts */}
              {reportError && (
                <div className="p-3.5 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-600 flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{reportError}</span>
                </div>
              )}

              {reportSuccess && (
                <div className="p-3.5 bg-emerald-50 border border-emerald-100 rounded-xl text-xs text-emerald-700 leading-relaxed">
                  <div className="flex items-center space-x-2 mb-1">
                    <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <strong className="font-bold">송금 승인 신청 완료!</strong>
                  </div>
                  <span>{reportSuccess}</span>
                </div>
              )}

              {/* Submit button */}
              <button
                type="submit"
                disabled={isSubmittingReport}
                className="w-full py-3 bg-plum-600 hover:bg-plum-700 disabled:bg-plum-300 text-white rounded-xl text-xs sm:text-sm font-bold shadow-xs hover:shadow-md transition-all flex items-center justify-center space-x-2 cursor-pointer"
              >
                <Send className={`w-4 h-4 ${isSubmittingReport ? 'animate-spin' : ''}`} />
                <span>{isSubmittingReport ? '수납 대조 요청을 전송 중...' : '동창회비 입금 확인 신청하기'}</span>
              </button>

            </form>
          </div>

          {/* Right Side: My History List */}
          <div className="lg:col-span-5 space-y-5 border-t lg:border-t-0 lg:border-l lg:border-plum-100/60 pt-6 lg:pt-0 lg:pl-6">
            <div className="border-b border-gray-100 pb-2 flex justify-between items-center">
              <h4 className="text-xs sm:text-sm font-bold text-plum-950 flex items-center space-x-1.5">
                <Coins className="w-4 h-4 text-plum-600" />
                <span>회비 승인 신청 및 정회원 이력</span>
              </h4>
              <span className="text-[10px] bg-plum-50 border border-plum-150 text-plum-700 px-2 py-0.5 rounded-full font-bold">
                총 {myRequests.length}건
              </span>
            </div>

            {loadingRequests ? (
              <div className="py-12 flex flex-col items-center justify-center text-gray-400 space-y-2">
                <div className="w-6 h-6 border-2 border-plum-600 border-t-transparent rounded-full animate-spin"></div>
                <span className="text-xs">실시간 입금 상태 동기화 중...</span>
              </div>
            ) : myRequests.length === 0 ? (
              <div className="py-12 border-2 border-dashed border-gray-150 rounded-2xl flex flex-col items-center justify-center text-center p-4">
                <Coins className="w-8 h-8 text-gray-300 mb-2 animate-pulse" />
                <span className="text-xs font-bold text-gray-400">송금 완료 및 신청 이력이 없습니다.</span>
                <p className="text-[10px] text-gray-400 mt-1 max-w-xs leading-relaxed">
                  대구은행으로 회비 입금 후 왼쪽 양식을 통해 수납 확인을 신청해 주세요.
                </p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {myRequests.map((req) => (
                  <div 
                    key={req.id} 
                    className={`p-4 rounded-2xl border transition-all ${
                      req.status === 'approved'
                        ? 'bg-emerald-50/20 border-emerald-150 shadow-3xs'
                        : req.status === 'rejected'
                        ? 'bg-rose-50/15 border-rose-150'
                        : 'bg-amber-50/15 border-amber-150 shadow-3xs'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <div className="space-y-0.5">
                        <span className="block text-sm font-mono font-extrabold text-gray-850">
                          {req.amount.toLocaleString()}원
                        </span>
                        <div className="text-[10px] text-gray-400 space-y-0.5">
                          <span className="block">입금자: <strong className="text-gray-600">{req.depositorName}</strong></span>
                          <span className="block">송금일: <strong className="text-gray-600">{req.date}</strong></span>
                        </div>
                      </div>

                      {/* Status Badge */}
                      <div>
                        {req.status === 'approved' ? (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 bg-emerald-100/80 border border-emerald-200 text-emerald-800 text-[10px] font-bold rounded-full">
                            <Check className="w-3 h-3 text-emerald-600" />
                            <span>승인완료</span>
                          </span>
                        ) : req.status === 'rejected' ? (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 bg-rose-100/80 border border-rose-200 text-rose-800 text-[10px] font-bold rounded-full">
                            <XCircle className="w-3 h-3 text-rose-600" />
                            <span>확인불가</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 bg-amber-100/80 border border-amber-200 text-amber-800 text-[10px] font-bold rounded-full animate-pulse">
                            <Clock className="w-3 h-3 text-amber-600" />
                            <span>대기중</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>

    </div>
  );
}
