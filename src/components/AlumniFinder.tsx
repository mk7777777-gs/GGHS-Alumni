import React, { useState, useEffect } from 'react';
import { 
  Search, GraduationCap, MapPin, Award, Users, CheckCircle, 
  Calendar, Sparkles, Send, Coins, Smartphone, Plus, Trash2, 
  Edit2, Shield, Check, Clock, AlertCircle, RefreshCw, BarChart2,
  DollarSign, Mail, Phone, Filter, XCircle
} from 'lucide-react';
import { 
  collection, doc, setDoc, getDoc, deleteDoc, updateDoc, query, 
  orderBy, onSnapshot, writeBatch, serverTimestamp 
} from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { UserProfile, FeeRequest, FeeHistoryItem } from '../types';

interface NetworkCohort {
  generation: string;
  gradYear: string;
  themeSong: string;
  majorHistory: string;
}

interface SmsLog {
  id: string;
  target: string;
  content: string;
  sentCount: number;
  date: string;
}

const MOCK_ALUMNI_SEEDS = [
  { uid: 's1', name: '김미경', gradYear: '8회', email: 'mikyung8@daum.net', phone: '010-3841-8821', region: '경산', role: 'admin', feePaid: true, feeAmount: 100000, feeDate: '2026-03-01' },
  { uid: 's2', name: '박정희', gradYear: '12회', email: 'jh_park12@naver.com', phone: '010-4752-9912', region: '대구', role: 'user', feePaid: true, feeAmount: 50000, feeDate: '2026-04-10' },
  { uid: 's3', name: '이연주', gradYear: '19회', email: 'yeonju19@hanmail.net', phone: '010-5521-1919', region: '경산', role: 'user', feePaid: true, feeAmount: 50000, feeDate: '2026-05-15' },
  { uid: 's4', name: '최선아', gradYear: '21회', email: 'sunny_choi@gmail.com', phone: '010-8841-2121', region: '대구', role: 'user', feePaid: true, feeAmount: 50000, feeDate: '2026-05-20' },
  { uid: 's5', name: '한선영', gradYear: '15회', email: 'sy_han15@naver.com', phone: '010-3334-1515', region: '서울/경기', role: 'user', feePaid: false, feeAmount: 0 },
  { uid: 's6', name: '이미연', gradYear: '14회', email: 'miyeoni_14@daum.net', phone: '010-9081-1414', region: '경산', role: 'user', feePaid: true, feeAmount: 20000, feeDate: '2026-06-12' },
  { uid: 's7', name: '신혜정', gradYear: '15회', email: 'hj_shin15@gmail.com', phone: '010-7711-1551', region: '대구', role: 'user', feePaid: true, feeAmount: 20000, feeDate: '2026-06-16' },
  { uid: 's8', name: '한혜숙', gradYear: '7회', email: 'hyesook7@hanmail.net', phone: '010-2214-0707', region: '부산/경남', role: 'user', feePaid: true, feeAmount: 50000, feeDate: '2026-06-14' },
  { uid: 's9', name: '권유리', gradYear: '28회', email: 'yuri_kwon28@naver.com', phone: '010-8112-2828', region: '서울/경기', role: 'user', feePaid: false, feeAmount: 0 },
  { uid: 's10', name: '임수진', gradYear: '4회', email: 'sujin_lim4@daum.net', phone: '010-5541-0404', region: '해외', role: 'user', feePaid: false, feeAmount: 0 },
  { uid: 's11', name: '김영란', gradYear: '3회', email: 'youngran3@naver.com', phone: '010-9811-0303', region: '경산', role: 'user', feePaid: true, feeAmount: 20000, feeDate: '2026-05-02' },
  { uid: 's12', name: '송명희', gradYear: '8회', email: 'mh_song8@gmail.com', phone: '010-4412-0808', region: '경산', role: 'user', feePaid: true, feeAmount: 20000, feeDate: '2026-05-18' },
  { uid: 's13', name: '오미령', gradYear: '11회', email: 'miryung11@naver.com', phone: '010-7798-1111', region: '경산', role: 'user', feePaid: false, feeAmount: 0 },
  { uid: 's14', name: '정주희', gradYear: '15회', email: 'juhee15@daum.net', phone: '010-3341-1522', region: '대구', role: 'user', feePaid: true, feeAmount: 20000, feeDate: '2026-06-01' },
  { uid: 's15', name: '박은지', gradYear: '12회', email: 'eunji12@naver.com', phone: '010-1234-5678', region: '경산', role: 'user', feePaid: true, feeAmount: 50000, feeDate: '2026-05-10' },
  { uid: 's16', name: '이지훈', gradYear: '22회', email: 'jh_lee22@naver.com', phone: '010-2234-5678', region: '대구', role: 'user', feePaid: false, feeAmount: 0 },
  { uid: 's17', name: '최윤서', gradYear: '31회', email: 'ys_choi31@gmail.com', phone: '010-3134-5678', region: '서울/경기', role: 'user', feePaid: true, feeAmount: 20000, feeDate: '2026-06-15' },
  { uid: 's18', name: '윤지유', gradYear: '25회', email: 'jiyu_yoon25@naver.com', phone: '010-2534-5678', region: '경산', role: 'user', feePaid: false, feeAmount: 0 },
  { uid: 's19', name: '정다은', gradYear: '20회', email: 'daeun20@hanmail.net', phone: '010-2034-5678', region: '부산/경남', role: 'user', feePaid: true, feeAmount: 25000, feeDate: '2026-04-18' },
  { uid: 's20', name: '서현우', gradYear: '12회', email: 'hw_seo12@naver.com', phone: '010-1284-5678', region: '경산', role: 'user', feePaid: true, feeAmount: 20000, feeDate: '2026-05-12' },
];

export default function AlumniFinder() {
  const { currentUser, userProfile } = useAuth();
  
  // Tab States: 'search' | 'stats' | 'fees' | 'sms'
  const [activeTab, setActiveTab] = useState<'search' | 'stats' | 'fees' | 'sms'>('search');
  
  // Simulated / Sandbox developer override for testing administrative privileges
  const [sandboxAdmin, setSandboxAdmin] = useState(false);
  const isAdmin = userProfile?.role === 'admin' || sandboxAdmin;

  // Alumni Directory Data
  const [alumni, setAlumni] = useState<UserProfile[]>([]);
  const [loadingAlumni, setLoadingAlumni] = useState(true);

  // Search/Filters State
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCohort, setFilterCohort] = useState('all');
  const [filterRegion, setFilterRegion] = useState('all');

  // New Alumni Modal Form States
  const [showAddModal, setShowAddModal] = useState(false);
  const [addName, setAddName] = useState('');
  const [addCohort, setAddCohort] = useState('15회');
  const [addEmail, setAddEmail] = useState('');
  const [addPhone, setAddPhone] = useState('');
  const [addRegion, setAddRegion] = useState('경산');
  const [addFeePaid, setAddFeePaid] = useState(false);
  const [addFeeAmt, setAddFeeAmt] = useState(20000);

  // Edit target
  const [editingAlumnus, setEditingAlumnus] = useState<UserProfile | null>(null);

  // Cohort Calculator States
  const [userBirthYear, setUserBirthYear] = useState('');
  const [calcResult, setCalcResult] = useState<NetworkCohort | null>(null);
  
  // SMS Broadcasting Simulation States
  const [smsTargetType, setSmsTargetType] = useState<'all' | 'cohort' | 'region'>('all');
  const [smsCohort, setSmsCohort] = useState('15회');
  const [smsRegion, setSmsRegion] = useState('경산');
  const [smsTemplate, setSmsTemplate] = useState('none');
  const [smsContent, setSmsContent] = useState('');
  const [isSendingSms, setIsSendingSms] = useState(false);
  const [smsLogs, setSmsLogs] = useState<SmsLog[]>([]);

  // Public matchmaker friend search
  const [mateName, setMateName] = useState('');
  const [mateCohort, setMateCohort] = useState('15회');
  const [mateContact, setMateContact] = useState('');
  const [mateMessage, setMateMessage] = useState('');
  const [linkingRequests, setLinkingRequests] = useState<Array<{name: string, cohort: string, msg: string, date: string}>>([
    { name: '오미령', cohort: '11회', msg: '11기 3반 단짝이었던 김영주를 찾습니다. 경산시장 꽃집에 산다는 얘길 들었는데 보고 싶다 친구야!', date: '2026-06-18' },
    { name: '한선숙', cohort: '7회', msg: '7기 계양회 기수 소모임 활성화를 지휘할 임원 연락 부탁드립니다.', date: '2026-06-16' }
  ]);

  // Real-time fee requests for Admin Dashboard
  const [feeRequests, setFeeRequests] = useState<FeeRequest[]>([]);
  const [loadingRequests, setLoadingRequests] = useState(true);

  // Outstanding Alumni Records
  const famousAlumni = [
    { name: '박은지', role: '예술/서양화가', cohort: '12회', achievement: '대한민국 미술관 중견 초대전 최우수상, 고향 경산 풍경을 모티브로 다수 수채색 입상' },
    { name: '최현정', role: '의학/소아과 전문의', cohort: '18회', achievement: '경산 지역 아동 영양 보건 자문위원 및 다목적 인성 아동의료 봉사단장 활동' },
    { name: '김정임', role: '학술/대학교수', cohort: '5회', achievement: '국문학 박사, 향토 시문학 보존회 회장으로 경산여고 옛 동인 목련문학 동호회 복원' },
    { name: '이소형', role: '체육/국가대표 육상 수석코치', cohort: '22회', achievement: '전국체전 육상 필드 3관왕 (경산여고는 역사적으로 우수한 육상 체육 인재의 요람입니다!)' }
  ];

  // Load static or Firestore Database
  useEffect(() => {
    setLoadingAlumni(true);
    const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (snapshot.empty) {
        // Automatically save mock values to Firestore
        seedAlumniSnapshot();
        return;
      }
      
      const fetched: UserProfile[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        fetched.push({
          uid: docSnap.id,
          name: data.name || '',
          gradYear: data.gradYear || '15회',
          email: data.email || '',
          phone: data.phone || '',
          region: data.region || '경산',
          role: data.role || 'user',
          feePaid: data.feePaid || false,
          feeAmount: data.feeAmount || 0,
          feeDate: data.feeDate || '',
          createdAt: data.createdAt || ''
        });
      });
      setAlumni(fetched);
      localStorage.setItem('local-alumni', JSON.stringify(fetched));
      setLoadingAlumni(false);
    }, (error) => {
      console.warn("Using offline localStorage fallback for alumni read due to permissions:", error);
      const local = localStorage.getItem('local-alumni');
      if (local) {
        setAlumni(JSON.parse(local));
      } else {
        setAlumni(MOCK_ALUMNI_SEEDS);
        localStorage.setItem('local-alumni', JSON.stringify(MOCK_ALUMNI_SEEDS));
      }
      setLoadingAlumni(false);
    });

    // Load SMS History Logs
    const cachedSms = localStorage.getItem('local-sms-logs');
    if (cachedSms) {
      setSmsLogs(JSON.parse(cachedSms));
    } else {
      const initSms: SmsLog[] = [
        { id: 'l1', target: '전체 동문(20명)', content: '[경산여고 총동창회] 2026년 가을 정기총회 동문 대축제가 10월 17일 모교 대강당에서 열립니다. 은빛 시절 그리운 친구들을 만나 따뜻한 남매지 산책을 함께해요!', sentCount: 20, date: '2026-06-18' },
        { id: 'l2', target: '마포구/대구 지역', content: '[경산여고 동창회 회비 안내] 총동창회 운영을 위한 2026년도 정기 회비(2만원) 수납 중입니다. 투명한 장학/행사 지원을 위해 동문들의 따뜻한 참여 바랍니다.', sentCount: 7, date: '2026-06-15' }
      ];
      setSmsLogs(initSms);
      localStorage.setItem('local-sms-logs', JSON.stringify(initSms));
    }

    return () => unsubscribe();
  }, []);

  // Real-time sync for ALL fee requests (admin panel)
  useEffect(() => {
    setLoadingRequests(true);
    const qRequests = query(collection(db, 'fee_requests'), orderBy('createdAt', 'desc'));
    const unsubscribeRequests = onSnapshot(qRequests, (snapshot) => {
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
      setFeeRequests(fetched);
      setLoadingRequests(false);
    }, (error) => {
      console.warn("Error syncing fee requests:", error);
      setLoadingRequests(false);
    });
    return () => unsubscribeRequests();
  }, []);

  const seedAlumniSnapshot = async () => {
    try {
      const batch = writeBatch(db);
      for (const item of MOCK_ALUMNI_SEEDS) {
        const ref = doc(db, 'users', item.uid);
        batch.set(ref, {
          ...item,
          createdAt: new Date().toISOString()
        });
      }
      await batch.commit();
      console.log('Seeded database alumni directory entries successfully.');
    } catch (err) {
      console.warn('Seeding aborted - keeping local storage session:', err);
      setAlumni(MOCK_ALUMNI_SEEDS);
      localStorage.setItem('local-alumni', JSON.stringify(MOCK_ALUMNI_SEEDS));
      setLoadingAlumni(false);
    }
  };

  // Directory filter logic
  const filteredAlumni = alumni.filter(item => {
    const matchesCohort = filterCohort === 'all' || item.gradYear === filterCohort;
    const matchesRegion = filterRegion === 'all' || item.region === filterRegion;
    const normQuery = searchQuery.toLowerCase();
    const matchesSearch = !normQuery.trim() || 
      item.name.toLowerCase().includes(normQuery) ||
      (item.phone && item.phone.includes(normQuery)) ||
      (item.email && item.email.toLowerCase().includes(normQuery)) ||
      item.gradYear.toLowerCase().includes(normQuery) ||
      (item.region && item.region.toLowerCase().includes(normQuery));

    return matchesCohort && matchesRegion && matchesSearch;
  });

  // Handle Calculate Cohort
  const handleCalculateCohort = (e: React.FormEvent) => {
    e.preventDefault();
    const yearVal = parseInt(userBirthYear);
    if (isNaN(yearVal) || yearVal < 1950 || yearVal > 2012) {
      alert('출생 연도를 1950년에서 2012년 사이로 바르게 입력해 주세요.');
      return;
    }

    const computedGradYear = yearVal + 19;
    const computedGen = computedGradYear - 1975;

    if (computedGen < 1) {
      alert('모교가 설립(1972년)되기 이전의 연도입니다.');
      return;
    }

    let historyWord = '학창 시절에 모교 강당 목련관 및 교내 야간 자습실이 체계적으로 준공되던 시기입니다.';
    if (computedGen >= 1 && computedGen <= 10) {
      historyWord = '개교 초기 시절로, 남매지 맑은 수면을 보며 참되고 복되게 단발머리 정취를 쌓으며 개척 정신을 발휘하던 시기입니다.';
    } else if (computedGen > 10 && computedGen <= 20) {
      historyWord = '모교 신관 개축과 도서관 증설이 추진되었고, 전국 가을 백합단 예술제가 목련제로 한층 명칭이 성대하게 격상된 찬란한 세대입니다.';
    } else if (computedGen > 20 && computedGen <= 35) {
      historyWord = '현대식 잔디 정비, 무선 정보실 준공 및 기숙사 신축의 요람 아래 수능 한마음 연대를 이루며 다채로운 전문 고교 역량이 성숙한 시절입니다.';
    } else {
      historyWord = '정문 리모델링 및 새로운 기숙복합 가람관 구축에 발맞춰 글로벌 여성 주역 인재들이 힘차게 비상해 간 첨단 자율학교 시절입니다.';
    }

    setCalcResult({
      generation: `${computedGen}회`,
      gradYear: `${computedGradYear}년도`,
      themeSong: `동문 자매 은빛 시절 `,
      majorHistory: historyWord
    });
  };

  // Add friend seeking request
  const handleAddLinking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mateName.trim() || !mateContact.trim() || !mateMessage.trim()) {
      alert('친구 찾기 양식을 정성껏 작성해 주세요.');
      return;
    }

    const newReq = {
      name: mateName,
      cohort: mateCohort,
      msg: mateMessage,
      date: new Date().toISOString().split('T')[0]
    };

    setLinkingRequests([newReq, ...linkingRequests]);
    setMateName('');
    setMateContact('');
    setMateMessage('');
    alert('소중한 친구 찾기 전갈이 동창 매칭 보드에 성공적으로 등록되었습니다.');
  };

  // Template pre-fill SMS text
  useEffect(() => {
    switch (smsTemplate) {
      case 'general_meeting':
        setSmsContent(`[경산여고 총동창회] \n자랑스러운 동문 여러분, 안녕하십니까. 2026학년도 동창회 가을 정기총회가 10/17(토) 교내 체육당 대강당에서 성대하게 개최됩니다. 뜻깊은 배움터를 마련하고 시상을 여는 자리에 많은 동창 자매분들이 참석하여 얼굴을 보태어 주시기를 원합니다.\n- 사무국 올림`);
        break;
      case 'membership_fee':
        setSmsContent(`[경산여고 동창회 소식] \n동문 자매님들의 소중한 연회비는 모교 후배 장학금 기획전과 향토 예술목련 동인 후원에 명확하게 사용되고 있습니다. 2026년도 정기 회비(연 20,000원) 납부에 동참하셔서 따뜻한 맹세를 다시 이어 주세요. 계좌: 대구은행 053-12-34567\n- 재무국장 배상`);
        break;
      case 'new_year':
        setSmsContent(`[경산여고 총동동창회] \n새해에도 참되고 복된 자매님들의 가정이 은비처럼 빛나기를 기도합니다. 올 한 해도 남매지의 고결한 정취를 품고 사회 각계각층을 밝히는 최고의 동문 은빛 소망이 가득하시길 소망합니다.`);
        break;
      default:
        break;
    }
  }, [smsTemplate]);

  // Submit SMS broadcast simulation
  const handleBroadCastSmsSimulate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!smsContent.trim()) {
      alert('문자 발송 내용을 입력해 주세요!');
      return;
    }

    // Determine target subset and recipients counts
    let matchSmsTargets = alumni;
    let targetLabel = '전체 동문';
    if (smsTargetType === 'cohort') {
      matchSmsTargets = alumni.filter(a => a.gradYear === smsCohort);
      targetLabel = `${smsCohort} 기수 동문`;
    } else if (smsTargetType === 'region') {
      matchSmsTargets = alumni.filter(a => a.region === smsRegion);
      targetLabel = `${smsRegion} 지역 동문`;
    }

    if (matchSmsTargets.length === 0) {
      alert('선택하신 발송 조건에 매칭되는 연락 번호가 없습니다.');
      return;
    }

    setIsSendingSms(true);
    setTimeout(() => {
      const newLog: SmsLog = {
        id: `log-${Date.now()}`,
        target: `${targetLabel}(${matchSmsTargets.length}명)`,
        content: smsContent,
        sentCount: matchSmsTargets.length,
        date: new Date().toISOString().split('T')[0]
      };

      const updatedLogs = [newLog, ...smsLogs];
      setSmsLogs(updatedLogs);
      localStorage.setItem('local-sms-logs', JSON.stringify(updatedLogs));

      setIsSendingSms(false);
      setSmsContent('');
      setSmsTemplate('none');
      alert(`공지 문자 발송 성공!\n발송처: 경산여고 총동동창회 다중 채널망\n수신처: ${targetLabel} ${matchSmsTargets.length}명 발송 완료되었습니다.`);
    }, 1500);
  };

  // Add new alumnus directory item (Admin only)
  const handleAddAlumnusSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addName.trim() || !addPhone.trim()) {
      alert('성명과 연락처를 빠짐없이 기입해 주세요.');
      return;
    }

    const draftId = `user-${Date.now()}`;
    const newAlumnus: UserProfile = {
      uid: draftId,
      name: addName,
      gradYear: addCohort,
      email: addEmail.trim() || `${draftId}@gsgh.hs.kr`,
      phone: addPhone,
      region: addRegion,
      feePaid: addFeePaid,
      role: 'user',
      feeAmount: addFeePaid ? Number(addFeeAmt) : 0,
      feeDate: addFeePaid ? new Date().toISOString().split('T')[0] : '',
      createdAt: new Date().toISOString()
    };

    const updated = [newAlumnus, ...alumni];
    setAlumni(updated);
    localStorage.setItem('local-alumni', JSON.stringify(updated));

    setShowAddModal(false);
    setAddName('');
    setAddEmail('');
    setAddPhone('');
    setAddFeePaid(false);

    try {
      await setDoc(doc(db, 'users', draftId), newAlumnus);
      alert('새로운 동창회원 프로필이 데이터베이스에 등재되었습니다.');
    } catch (err) {
      console.warn('Saved locally due to Firestore synchronization issue:', err);
    }
  };

  // Toggle Fee Paid state directly
  const handleToggleFeeStatus = async (item: UserProfile) => {
    if (!isAdmin) {
      alert('회비 관리 및 보증 처리는 동창회 관리자 권한이 요구됩니다.');
      return;
    }

    const targetPaid = !item.feePaid;
    let targetAmt = 0;
    let targetDate = '';

    if (targetPaid) {
      const input = window.prompt("수령한 실제 납부 회비 금액을 입력해 주세요.\n(예: 10000, 20000, 30000, 50000, 100000 등 숫자로만 기재 가능)\n\n기본값: 20000", "20000");
      if (input === null) return; // cancel toggle if prompt cancelled
      const parsed = parseInt(input.replace(/[^0-9]/g, ''));
      if (!isNaN(parsed) && parsed > 0) {
        targetAmt = parsed;
      } else {
        targetAmt = 20000;
      }
      targetDate = new Date().toISOString().split('T')[0];
    }

    const updated = alumni.map(a => {
      if (a.uid === item.uid) {
        return { ...a, feePaid: targetPaid, feeAmount: targetAmt, feeDate: targetDate };
      }
      return a;
    });
    setAlumni(updated);
    localStorage.setItem('local-alumni', JSON.stringify(updated));

    try {
      await updateDoc(doc(db, 'users', item.uid), {
        feePaid: targetPaid,
        feeAmount: targetAmt,
        feeDate: targetDate
      });
    } catch (err) {
      console.warn("Updated locally, server sync failed:", err);
    }
  };

  // Approve fee payment request
  const handleApproveFeeRequest = async (request: FeeRequest) => {
    if (!isAdmin) {
      alert('동창회비 수납 및 보증 처리는 동창회 관리자 권한이 요구됩니다.');
      return;
    }

    try {
      // 1. Update the fee request status to 'approved'
      await updateDoc(doc(db, 'fee_requests', request.id), {
        status: 'approved'
      });

      // 2. Fetch the corresponding user document to see if feeHistory array exists
      const userRef = doc(db, 'users', request.uid);
      const userSnap = await getDoc(userRef);
      let feeHistory: FeeHistoryItem[] = [];
      let currentRole = 'guest';

      if (userSnap.exists()) {
        const userData = userSnap.data();
        feeHistory = userData.feeHistory || [];
        currentRole = userData.role || 'guest';
      }

      // 3. Add a new history item
      const newHistoryItem: FeeHistoryItem = {
        date: request.date,
        amount: request.amount,
        status: 'approved',
        depositorName: request.depositorName
      };

      // Ensure role is upgraded to 'user' if currently 'guest'
      const updatedRole = currentRole === 'guest' ? 'user' : currentRole;

      // 4. Update user's profile
      await updateDoc(userRef, {
        feePaid: true,
        feeAmount: request.amount,
        feeDate: request.date,
        role: updatedRole,
        feeHistory: [...feeHistory, newHistoryItem]
      });

      alert(`[수납 공식 승인 완료]\n${request.userName} 동문(${request.userGradYear})의 ${request.amount.toLocaleString()}원 송금 확인 요청이 정상 승인되었습니다.\n해당 동문은 정회원으로 등업되었습니다!`);
    } catch (error) {
      console.error("Failed to approve request:", error);
      alert("송금 확인 처리 중 오류가 발생했습니다: " + (error instanceof Error ? error.message : String(error)));
    }
  };

  // Reject fee payment request
  const handleRejectFeeRequest = async (request: FeeRequest) => {
    if (!isAdmin) {
      alert('동창회비 수납 및 보증 처리는 동창회 관리자 권한이 요구됩니다.');
      return;
    }

    const confirmReject = window.confirm(`${request.userName} 동문(${request.userGradYear})의 송금 확인 요청을 반려하시겠습니까?\n실제 입금이 확인되지 않는 등의 경우에 반려를 수행해 주세요.`);
    if (!confirmReject) return;

    try {
      await updateDoc(doc(db, 'fee_requests', request.id), {
        status: 'rejected'
      });
      alert('송금 확인 요청이 성공적으로 반려 처리되었습니다.');
    } catch (error) {
      console.error("Failed to reject request:", error);
      alert("반려 처리 중 오류가 발생했습니다: " + (error instanceof Error ? error.message : String(error)));
    }
  };

  // Modify entire Alumnus info in state
  const handleUpdateAlumnusSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAlumnus) return;

    const updatedAlumni = alumni.map(a => a.uid === editingAlumnus.uid ? editingAlumnus : a);
    setAlumni(updatedAlumni);
    localStorage.setItem('local-alumni', JSON.stringify(updatedAlumni));

    const finalEdit = { ...editingAlumnus };
    setEditingAlumnus(null);

    try {
      await setDoc(doc(db, 'users', finalEdit.uid), finalEdit);
      alert('회원 정보 수정 사항이 동창회 데이터베이스에 갱신되었습니다.');
    } catch (err) {
      console.warn('Sync delayed, kept locally:', err);
    }
  };

  // Delete Alumnus item (Admin only)
  const handleDeleteAlumnus = async (uid: string) => {
    if (!window.confirm('선택하신 동창 회원 프로필을 주소록 및 통계에서 영구적으로 삭제하시겠습니까?')) {
      return;
    }

    const updated = alumni.filter(a => a.uid !== uid);
    setAlumni(updated);
    localStorage.setItem('local-alumni', JSON.stringify(updated));

    try {
      await deleteDoc(doc(db, 'users', uid));
    } catch (err) {
      console.warn('Sync delayed, deleted locally:', err);
    }
  };

  // Calculate stats parameters
  const totalAlumniCount = alumni.length;
  const paidAlumniList = alumni.filter(a => a.feePaid);
  const totalCollectedFees = paidAlumniList.reduce((sum, current) => sum + (current.feeAmount || 0), 0);
  const collectionRate = totalAlumniCount > 0 ? Math.round((paidAlumniList.length / totalAlumniCount) * 100) : 0;

  // Regional breakdown statistics
  const regionsList = ['경산', '대구', '서울/경기', '부산/경남', '해외', '기타'];
  const regionStats = regionsList.map(regName => {
    const matching = alumni.filter(a => a.region === regName).length;
    return { name: regName, value: matching };
  });

  // Year/Cohort statistics
  const cohortsSample = ['4회', '7회', '8회', '11회', '12회', '14회', '15회', '19회', '20회', '21회', '22회', '25회', '28회', '31회'];
  const cohortStats = cohortsSample.map(cohName => {
    const matching = alumni.filter(a => a.gradYear === cohName).length;
    return { name: cohName, value: matching };
  });

  // Calculate max SVG statistic height
  const maxCohortCount = Math.max(...cohortStats.map(c => c.value), 1);

  return (
    <div id="alumni-directory-portal" className="space-y-6 pb-20 animate-fade-in">
      
      {/* Top Banner & Sandbox Admin Controller */}
      <div className="bg-gradient-to-r from-plum-600 via-rose-650 to-plum-700 rounded-3xl p-6 sm:p-8 text-white shadow-md flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative overflow-hidden">
        
        {/* Magnolia subtle decorative overlay */}
        <div className="absolute right-[-20px] top-[-20px] opacity-10 pointer-events-none">
          <GraduationCap className="w-56 h-56" />
        </div>

        <div className="space-y-1.5 relative z-10">
          <div className="flex items-center space-x-2">
            <span className="bg-white/10 text-brand-100 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-white/20 uppercase tracking-widest font-mono">
              GSGH Alumni Workspace
            </span>
            {isAdmin && (
              <span className="bg-emerald-500/90 text-white text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-400 flex items-center space-x-1">
                <Shield className="w-3 h-3" />
                <span>총동창회 관리자 승인 완료</span>
              </span>
            )}
          </div>
          <h2 className="text-xl sm:text-2xl font-serif font-bold">동창 통합 네트워크 및 사무국 관리센터</h2>
          <p className="text-xs text-white/80 font-serif">
            기수별·지역별 정화 주소록, 투명한 연회비 수납 분석, 그리고 선후배 동지들께 문자를 단숨에 송출하는 다목적 시스템입니다.
          </p>
        </div>

        {/* Dynamic Sandbox Selector */}
        <div className="relative z-10 shrink-0 bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/10 flex items-center gap-3">
          <div className="text-left font-serif space-y-0.5">
            <span className="block text-[10px] text-brand-200 font-bold uppercase tracking-wider">Demo Sandbox Access</span>
            <span className="block text-xs font-semibold text-white">동창회 사무국 체험 모드</span>
          </div>
          <button
            onClick={() => {
              setSandboxAdmin(!sandboxAdmin);
              alert(!sandboxAdmin ? '테스트용 관리자 권한이 한시적으로 활성화되었습니다! \n회비 처리 및 문자 발송 기능의 모든 CRUD 제어가 허용됩니다.' : '관리자 권한이 원래대로 반환되었습니다.');
            }}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all duration-300 shadow-3xs flex items-center space-x-1 ${
              sandboxAdmin 
                ? 'bg-emerald-500 text-white hover:bg-emerald-600' 
                : 'bg-white/20 text-white hover:bg-white/30 border border-white/10'
            }`}
          >
            <span>{sandboxAdmin ? '관리자 권한 ON' : '권한 켜기'}</span>
          </button>
        </div>
      </div>

      {/* Tabs navigation panel */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-gray-200 pb-1.5 font-serif">
        <button
          onClick={() => setActiveTab('search')}
          className={`px-4.5 py-3 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center space-x-1.5 cursor-pointer ${
            activeTab === 'search'
              ? 'bg-plum-600 text-white shadow-xs'
              : 'text-gray-500 hover:text-plum-700 hover:bg-plum-50/50'
          }`}
        >
          <Search className="w-4 h-4" />
          <span>동창 주소록 & 기수 매칭</span>
        </button>
        <button
          onClick={() => setActiveTab('stats')}
          className={`px-4.5 py-3 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center space-x-1.5 cursor-pointer ${
            activeTab === 'stats'
              ? 'bg-plum-600 text-white shadow-xs'
              : 'text-gray-500 hover:text-plum-700 hover:bg-plum-50/50'
          }`}
        >
          <BarChart2 className="w-4 h-4" />
          <span>기수별·지역별 통계 분석</span>
        </button>
        <button
          onClick={() => setActiveTab('fees')}
          className={`px-4.5 py-3 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center space-x-1.5 cursor-pointer relative ${
            activeTab === 'fees'
              ? 'bg-plum-600 text-white shadow-xs'
              : 'text-gray-500 hover:text-plum-700 hover:bg-plum-50/50'
          }`}
        >
          <Coins className="w-4 h-4" />
          <span>재무 회비 납부 관리단</span>
          {!isAdmin && (
            <span className="absolute -top-1 -right-1 text-[8px] bg-amber-500 text-white rounded-full px-1 py-0.5 font-mono">LOCK</span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('sms')}
          className={`px-4.5 py-3 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center space-x-1.5 cursor-pointer relative ${
            activeTab === 'sms'
              ? 'bg-plum-600 text-white shadow-xs'
              : 'text-gray-500 hover:text-plum-700 hover:bg-plum-50/50'
          }`}
        >
          <Smartphone className="w-4 h-4" />
          <span>공지 문자 발송 실물 SIM</span>
          {!isAdmin && (
            <span className="absolute -top-1 -right-1 text-[8px] bg-amber-500 text-white rounded-full px-1 py-0.5 font-mono">LOCK</span>
          )}
        </button>
      </div>

      {/* RENDER ACTIVE TAB */}

      {/* TAB A: SEARCH DIRECTORY & COHORT CHECKER */}
      {activeTab === 'search' && (
        <div className="space-y-6">
          
          {/* Interactive filter & CRUD panel */}
          <div className="bg-white border border-plum-100 rounded-3xl p-5 sm:p-6 shadow-3xs flex flex-col sm:flex-row gap-4 justify-between items-stretch sm:items-center">
            
            {/* Filter controls */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center space-x-1 border border-gray-200 bg-neutral-50 px-3 py-2 rounded-xl text-xs">
                <Filter className="w-3.5 h-3.5 text-gray-400" />
                <span className="text-gray-400 font-serif">기수:</span>
                <select 
                  value={filterCohort}
                  onChange={(e) => setFilterCohort(e.target.value)}
                  className="bg-transparent font-bold outline-none text-gray-700 font-serif"
                >
                  <option value="all">전체 기수</option>
                  {Array.from({ length: 45 }, (_, i) => `${i + 1}회`).map(coh => (
                    <option key={coh} value={coh}>{coh}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center space-x-1 border border-gray-200 bg-neutral-50 px-3 py-2 rounded-xl text-xs">
                <MapPin className="w-3.5 h-3.5 text-gray-400" />
                <span className="text-gray-400 font-serif">지역:</span>
                <select 
                  value={filterRegion}
                  onChange={(e) => setFilterRegion(e.target.value)}
                  className="bg-transparent font-bold outline-none text-gray-700 font-serif"
                >
                  <option value="all">전체 지역</option>
                  {regionsList.map(reg => (
                    <option key={reg} value={reg}>{reg}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Keyword search input */}
            <div className="flex-1 max-w-sm relative">
              <input 
                type="text"
                placeholder="성명, 기수, 연락처, 이메일로 직접 검색..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs sm:text-sm bg-neutral-50/70 border border-gray-250 rounded-xl pl-9 pr-4 py-2 outline-none focus:border-plum-400 focus:bg-white text-gray-800 shadow-3xs font-serif"
              />
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
            </div>

            {/* Admin Add member action */}
            {isAdmin && (
              <button
                onClick={() => setShowAddModal(true)}
                className="px-5 py-2 bg-plum-600 hover:bg-plum-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center justify-center space-x-1 shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>주소록 주동 등재</span>
              </button>
            )}

          </div>

          {/* Directory Listings Table Grid */}
          <div className="bg-white border border-plum-100 rounded-3xl shadow-3xs overflow-hidden">
            <div className="p-5 border-b border-gray-100 bg-plum-50/10 flex justify-between items-center flex-wrap gap-2">
              <h3 className="font-serif text-sm sm:text-base font-bold text-plum-950 flex items-center space-x-1.5">
                <Users className="w-4.5 h-4.5 text-plum-600" />
                <span>동창 주소록 검색 결과 ({filteredAlumni.length}명 매칭)</span>
              </h3>
              <span className="text-[10px] text-theme-dark/45 font-mono">가나다순 데이터 정화 완결</span>
            </div>

            {loadingAlumni ? (
              <div className="text-center py-16 text-gray-400 font-serif space-y-2">
                <RefreshCw className="w-8 h-8 animate-spin mx-auto text-plum-300" />
                <p className="text-xs">전 정회원 주소 데이터베이스 연동 중...</p>
              </div>
            ) : filteredAlumni.length === 0 ? (
              <div className="text-center py-16 text-gray-400 font-serif space-y-3">
                <AlertCircle className="w-10 h-10 mx-auto text-gray-300" />
                <p className="text-xs sm:text-sm">매칭되는 정회원 주소 내역을 발견하지 못했습니다.</p>
                <button 
                  onClick={() => { setSearchQuery(''); setFilterCohort('all'); setFilterRegion('all'); }}
                  className="text-xs text-plum-600 underline font-bold"
                >
                  필터 초기화
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto w-full">
                <table className="w-full text-left font-serif text-xs md:text-sm text-gray-700 border-collapse">
                  <thead>
                    <tr className="bg-plum-50/30 text-plum-950 border-b border-plum-100/50 text-[11px] uppercase tracking-wider font-bold">
                      <th className="py-3 px-5">성명</th>
                      <th className="py-3 px-4">졸업 기수</th>
                      <th className="py-3 px-4">거주 지역</th>
                      <th className="py-3 px-4">연락 전화번호</th>
                      <th className="py-3 px-4">이메일 계정</th>
                      <th className="py-3 px-4 text-center">회비 납부</th>
                      {isAdmin && <th className="py-3 px-4 text-center">관리자 작업</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredAlumni.map((member) => (
                      <tr 
                        key={member.uid}
                        className="hover:bg-plum-50/20 transition-all font-serif"
                      >
                        {/* Name & details info */}
                        <td className="py-3 px-5 font-bold text-plum-950">
                          <div className="flex items-center space-x-2">
                            <span>{member.name}</span>
                            {member.role === 'admin' ? (
                              <span className="text-[9px] bg-purple-100 text-purple-700 border border-purple-200 font-semibold px-1.5 py-0.5 rounded">임원</span>
                            ) : member.feePaid ? (
                              <span className="text-[9px] bg-emerald-100 text-emerald-700 border border-emerald-200 font-semibold px-1.5 py-0.5 rounded">정회원</span>
                            ) : (
                              <span className="text-[9px] bg-amber-100 text-amber-700 border border-amber-200 font-semibold px-1.5 py-0.5 rounded">준회원</span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4 font-mono text-gray-800 font-bold">{member.gradYear}</td>
                        <td className="py-3 px-4">
                          <span className="inline-flex items-center space-x-1">
                            <MapPin className="w-3.5 h-3.5 text-gray-300 shrink-0" />
                            <span>{member.region || '경산'}</span>
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono text-gray-600">{member.phone || '010-xxxx-xxxx'}</td>
                        <td className="py-3 px-4 text-xs font-mono text-gray-500 select-all">{member.email}</td>
                        
                        {/* Fee state inline toggler */}
                        <td className="py-3 px-4 text-center">
                          <button
                            onClick={() => handleToggleFeeStatus(member)}
                            className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-bold border transition-all ${
                              member.feePaid 
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                                : 'bg-rose-50 text-rose-600 border-rose-150'
                            }`}
                            title={member.feePaid ? `${member.feeAmount?.toLocaleString()}원 수납됨` : '회비 미수납'}
                          >
                            <span>{member.feePaid ? '납부 완료' : '미납부'}</span>
                          </button>
                        </td>

                        {/* Admin Action columns */}
                        {isAdmin && (
                          <td className="py-3 px-4 text-center">
                            <div className="flex items-center justify-center space-x-1.5">
                              <button
                                onClick={() => setEditingAlumnus(member)}
                                className="p-1 hover:bg-amber-50 rounded text-amber-600 border border-transparent hover:border-amber-100 transition-colors"
                                title="회원 정보 주동 수정"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteAlumnus(member.uid)}
                                className="p-1 hover:bg-rose-50 rounded text-rose-500 border border-transparent hover:border-rose-100 transition-colors"
                                title="프로필 영구 제명"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        )}

                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* CHECKER TOOL & FRIEND MATCHMAKER OR HONORS WALL GRID */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            
            {/* Birth checker */}
            <div className="lg:col-span-4 bg-white border border-plum-100 rounded-3xl p-6 sm:p-8 flex flex-col justify-between shadow-3xs">
              <div className="space-y-4">
                <span className="flex items-center space-x-1 px-2.5 py-1 rounded-full bg-brand-50 border border-brand-100 text-[10px] font-bold text-brand-600 font-serif w-fit">
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>ALUMNI GENERATION CHECKER</span>
                </span>
                <h3 className="font-serif text-lg font-bold text-plum-950">내 졸업 기수 매칭 계산기</h3>
                <p className="text-xs text-gray-500 leading-relaxed font-serif">
                  출생 연도를 입력하시면, 모교 졸업 기수 및 학창 시절의 낭만이 담긴 연대기를 즉각 매칭해 드립니다.
                </p>
                <form onSubmit={handleCalculateCohort} className="flex gap-2">
                  <input 
                    type="number"
                    min="1950"
                    max="2012"
                    required
                    placeholder="예: 1980"
                    value={userBirthYear}
                    onChange={(e) => setUserBirthYear(e.target.value)}
                    className="flex-1 bg-neutral-50/70 border border-gray-250 rounded-xl px-3 py-2 text-xs focus:border-plum-400 outline-none text-gray-800 font-serif font-bold shadow-3xs"
                  />
                  <button 
                    type="submit"
                    className="px-4 py-2 bg-plum-600 hover:bg-plum-700 text-white font-bold rounded-xl text-xs shadow-2xs transition-all shrink-0"
                  >
                    확인
                  </button>
                </form>
              </div>

              {calcResult ? (
                <div className="mt-5 p-4.5 rounded-2xl bg-gradient-to-br from-brand-50 to-plum-50 border border-brand-200 animate-fade-in space-y-1.5 text-left font-serif">
                  <div className="flex justify-between items-baseline">
                    <h4 className="text-xl font-serif font-bold text-plum-900">{calcResult.generation} 졸업</h4>
                    <span className="text-[9px] text-gray-400 font-mono">GSGH {calcResult.gradYear}</span>
                  </div>
                  <p className="text-xs text-gray-600 leading-relaxed pt-1.5 border-t border-brand-100/30">
                    {calcResult.majorHistory}
                  </p>
                </div>
              ) : (
                <div className="mt-5 p-5 rounded-2xl border border-dashed border-gray-200 bg-gray-50/50 text-center text-xs text-gray-400 font-serif">
                  기수를 찾아 그리운 동창 선후배들과 교전해 보세요.
                </div>
              )}
            </div>

            {/* Friend seeking Matchmaking Board */}
            <div className="lg:col-span-8 bg-white border border-plum-100 rounded-3xl p-6 sm:p-8 shadow-3xs space-y-5">
              <h3 className="font-serif text-lg font-bold text-plum-950 flex items-center space-x-1 border-b border-gray-100 pb-2">
                <Users className="w-5 h-5 text-plum-600" />
                <span>소식 끊긴 단짝 동기/친구 찾기 보드</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Requests items list */}
                <div className="space-y-3.5 max-h-[220px] overflow-y-auto pr-1">
                  {linkingRequests.map((req, idx) => (
                    <div 
                      key={idx}
                      className="p-3.5 rounded-2xl bg-amber-50/20 border border-amber-100 flex flex-col justify-between h-fit gap-2"
                    >
                      <div className="space-y-1.5">
                        <div className="flex justify-between items-center text-xs font-serif font-bold">
                          <span className="text-plum-950">{req.name} 동문</span>
                          <span className="text-brand-600 font-mono">({req.cohort} 졸)</span>
                        </div>
                        <p className="text-xs text-gray-650 leading-relaxed font-serif">
                          "{req.msg}"
                        </p>
                      </div>
                      <span className="text-[9px] text-gray-400 font-mono text-right">{req.date}</span>
                    </div>
                  ))}
                </div>

                {/* Matchmaking sub form */}
                <form onSubmit={handleAddLinking} className="bg-plum-50/10 border border-plum-100/50 p-4 rounded-2xl space-y-3 font-serif">
                  <span className="block text-xs font-serif font-bold text-plum-950 mb-1">✍️ 친구 찾기 의뢰 개설</span>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <input 
                      type="text"
                      required
                      placeholder="자신의 이름"
                      value={mateName}
                      onChange={(e) => setMateName(e.target.value)}
                      className="text-xs bg-white border border-gray-200 rounded-xl px-2.5 py-2 outline-none focus:border-plum-400 shadow-3xs font-serif"
                    />
                    <select
                      value={mateCohort}
                      onChange={(e) => setMateCohort(e.target.value)}
                      className="text-xs bg-white border border-gray-200 rounded-xl px-2.5 py-1.5 outline-none focus:border-plum-400 text-gray-805 shadow-3xs font-serif font-bold"
                    >
                      {Array.from({ length: 45 }, (_, i) => `${i + 1}회`).map(val => (
                        <option key={val} value={val}>{val}</option>
                      ))}
                    </select>
                  </div>

                  <input 
                    type="text"
                    required
                    placeholder="응답 받을 이메일 또는 번호 명시"
                    value={mateContact}
                    onChange={(e) => setMateContact(e.target.value)}
                    className="w-full text-xs bg-white border border-gray-200 rounded-xl px-2.5 py-2 outline-none focus:border-plum-400 shadow-3xs font-serif font-mono"
                  />

                  <textarea 
                    required
                    rows={2}
                    placeholder="친구가 기억할 세 단어나 사연 한 토막 (예: 무용반 은아)"
                    value={mateMessage}
                    onChange={(e) => setMateMessage(e.target.value)}
                    className="w-full text-xs bg-white border border-gray-200 rounded-xl p-2 md:p-2.5 outline-none focus:border-plum-400 shadow-3xs font-serif leading-relaxed"
                  ></textarea>

                  <button 
                    type="submit"
                    className="w-full py-2 bg-plum-600 hover:bg-plum-700 text-white font-bold rounded-xl text-xs shadow-2xs transition-colors flex items-center justify-center space-x-1"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>친구 찾기 의뢰 등록</span>
                  </button>
                </form>

              </div>
            </div>

          </div>

        </div>
      )}

      {/* TAB B: STATISTICS ANALYSIS */}
      {activeTab === 'stats' && (
        <div className="space-y-6">

          {/* Bento aggregate stats summary panel */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-serif">
            
            <div className="bg-white border border-plum-150 rounded-3xl p-6 shadow-3xs space-y-2.5 relative overflow-hidden flex flex-col justify-between">
              <div className="absolute right-[-10px] bottom-[-10px] text-plum-100 opacity-20 pointer-events-none">
                <Users className="w-24 h-24" />
              </div>
              <span className="text-[10px] font-bold text-plum-500 uppercase tracking-wider block font-serif">Alumni Membership Size</span>
              <div>
                <h4 className="text-3xl sm:text-4xl font-bold text-plum-950 font-mono tracking-tight">{totalAlumniCount}명</h4>
                <p className="text-xs text-gray-400 font-serif pt-1">동창회 시스템 등록 완료 정회원</p>
              </div>
            </div>

            <div className="bg-white border border-plum-150 rounded-3xl p-6 shadow-3xs space-y-2.5 relative overflow-hidden flex flex-col justify-between">
              <div className="absolute right-[-10px] bottom-[-10px] text-emerald-100 opacity-20 pointer-events-none">
                <Coins className="w-24 h-24" />
              </div>
              <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider block font-serif">Total Receipts Ledger</span>
              <div>
                <h4 className="text-3xl sm:text-4xl font-bold text-emerald-700 font-mono tracking-tight">{totalCollectedFees.toLocaleString()}원</h4>
                <p className="text-xs text-gray-500 font-serif pt-1">
                  당해년도 결산 총 회비 모금 연회비 성금액
                </p>
              </div>
            </div>

            <div className="bg-white border border-plum-150 rounded-3xl p-6 shadow-3xs space-y-2.5 relative overflow-hidden flex flex-col justify-between">
              <div className="absolute right-[-10px] bottom-[-10px] text-brand-100 opacity-20 pointer-events-none">
                <CheckCircle className="w-24 h-24" />
              </div>
              <span className="text-[10px] font-bold text-brand-600 uppercase tracking-wider block font-serif">Collection Pay Rate</span>
              <div>
                <h4 className="text-3xl sm:text-4xl font-bold text-brand-700 font-mono tracking-tight">{collectionRate}%</h4>
                <p className="text-xs text-gray-500 font-serif pt-1">전 동창 납부 완료 백분율 감정수</p>
              </div>
            </div>

          </div>

          {/* Two-Column dynamic statistics diagram layouts */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            
            {/* Visual Column Charta: Cohort Year statistics (Rendered with custom high-end responsive SVGs!) */}
            <div className="lg:col-span-8 bg-white border border-plum-100 rounded-3xl p-6 sm:p-8 shadow-3xs space-y-4">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3 font-serif">
                <div className="space-y-0.5">
                  <h3 className="font-serif text-base sm:text-lg font-bold text-gray-950 flex items-center space-x-1.5">
                    <BarChart2 className="w-5 h-5 text-plum-600" />
                    <span>기수 졸업연도별 가입 동창 통계</span>
                  </h3>
                  <p className="text-xs text-gray-400">모교 장학재단 및 동창회 네트워크 참여 기수 비중</p>
                </div>
                <span className="text-[10px] bg-plum-50 border border-plum-100 px-2 py-1 rounded-full text-plum-700 font-serif font-bold">기수 분포도</span>
              </div>

              {/* Pure SVG Bar chart with extreme polish and high visibility */}
              <div className="relative w-full h-80 pt-6 pr-4 pb-2">
                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none text-[10px] text-gray-400 font-mono pr-2 pl-1 pt-6 pb-12">
                  <div className="border-b border-gray-100 w-full text-right pb-1">Max ({maxCohortCount}명)</div>
                  <div className="border-b border-gray-100 w-full text-right pb-1">{Math.round(maxCohortCount * 0.6)}명</div>
                  <div className="border-b border-gray-100 w-full text-right pb-1">{Math.round(maxCohortCount * 0.3)}명</div>
                  <div className="w-full text-right">0명</div>
                </div>

                <div className="w-full h-56 flex items-end justify-between gap-2.5 relative z-15 pt-2 pl-10">
                  {cohortStats.map((item, idx) => {
                    const pct = (item.value / maxCohortCount) * 100;
                    return (
                      <div key={idx} className="flex-1 flex flex-col items-center group relative h-full justify-end">
                        
                        {/* Hover Popup tooltip */}
                        <div className="absolute top-[-35px] bg-plum-950 text-white text-[10px] font-bold px-2 py-1 rounded shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50 whitespace-nowrap font-serif">
                          {item.name}: {item.value}명 가입
                        </div>

                        {/* Animated bar columns */}
                        <div 
                          style={{ height: `${pct > 5 ? pct : 5}%` }}
                          className={`w-full rounded-t-lg transition-all duration-500 ease-out shadow-inner ${
                            item.value > 0 
                              ? 'bg-plum-500 hover:bg-plum-600 border border-plum-400 group-hover:scale-y-101' 
                              : 'bg-neutral-100 border border-neutral-200'
                          }`}
                        ></div>

                        {/* Label name */}
                        <span className="block text-[10.5px] font-bold text-gray-500 font-mono mt-2 truncate max-w-full">
                          {item.name}
                        </span>

                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Visual Column Chartb: Regional distribution list */}
            <div className="lg:col-span-4 bg-white border border-plum-100 rounded-3xl p-6 sm:p-8 shadow-3xs space-y-4">
              <div className="border-b border-gray-100 pb-3 font-serif">
                <h3 className="font-serif text-base sm:text-lg font-bold text-gray-950 flex items-center space-x-1.5">
                  <MapPin className="w-5 h-5 text-plum-600" />
                  <span>지역지부 동창 분포지</span>
                </h3>
                <p className="text-xs text-gray-400 font-serif">전국에 활성화된 경산여고 지부별 거주 비율</p>
              </div>

              {/* Visualized list layout */}
              <div className="space-y-4 pt-2">
                {regionStats.map((reg, idx) => {
                  const percentReg = totalAlumniCount > 0 ? Math.round((reg.value / totalAlumniCount) * 100) : 0;
                  return (
                    <div key={idx} className="space-y-1.5 font-serif text-xs">
                      <div className="flex justify-between items-baseline font-serif">
                        <span className="font-bold text-gray-800">{reg.name} 지부</span>
                        <span className="font-mono text-gray-400 font-bold">{reg.value}명 ({percentReg}%)</span>
                      </div>
                      <div className="w-full h-3 border border-neutral-150 bg-neutral-50 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-brand-400 rounded-full transition-all duration-1000 ease-out"
                          style={{ width: `${percentReg}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>

          </div>

        </div>
      )}

      {/* TAB C: FEE LEDGER MANAGEMENT */}
      {activeTab === 'fees' && (
        <div className="space-y-6 font-serif">

          {/* ADMIN LOCK OVERLAY IF NOT AUTH ADMIN */}
          {!isAdmin && (
            <div className="bg-amber-50 border border-amber-200 p-6 sm:p-10 rounded-3xl text-center space-y-4 font-serif">
              <div className="mx-auto w-12 h-12 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center">
                <AlertCircle className="w-6 h-6 animate-bounce" />
              </div>
              <div className="space-y-1.5 max-w-md mx-auto">
                <h3 className="text-lg font-bold text-plum-950">재무국 감사 전용 관리단 권한 구역</h3>
                <p className="text-xs text-gray-500 leading-relaxed">
                  회비 투명 회계 관리 및 수납 승인은 총동창회 재무 임원만이 수정할 수 있습니다.<br />
                  상단의 <strong className="text-plum-700">"체험 모드" 권한 켜기 버튼</strong>을 클릭하시면 이곳의 모든 제어판을 한시적으로 체험하실 수 있습니다.
                </p>
              </div>
            </div>
          )}

          {/* Real-time Approvals Queue Section */}
          {isAdmin && (
            <div className="bg-white border border-brand-200 rounded-3xl shadow-sm overflow-hidden font-serif animate-fade-in">
              <div className="p-5 border-b border-brand-100 bg-brand-50/20 flex justify-between items-center">
                <div className="space-y-0.5">
                  <h3 className="text-sm sm:text-base font-bold text-brand-950 flex items-center space-x-2">
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-brand-500"></span>
                    </span>
                    <span>🌸 실시간 동창회비 입금 승인 대기 목록</span>
                  </h3>
                  <p className="text-xs text-gray-400">동문들이 계좌로 송금 완료 후 수납 대조를 요청한 내역입니다. 바로 승인 처리가 가능합니다.</p>
                </div>
                <span className="text-xs bg-brand-100 text-brand-850 px-2.5 py-1 rounded-full font-bold">
                  대기 {feeRequests.filter(r => r.status === 'pending').length}건
                </span>
              </div>

              {loadingRequests ? (
                <div className="py-10 text-center space-y-2 text-gray-400 text-xs">
                  <div className="w-6 h-6 border-2 border-plum-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                  <span>입금 요청 정보를 실시간으로 수집하는 중...</span>
                </div>
              ) : feeRequests.filter(r => r.status === 'pending').length === 0 ? (
                <div className="py-8 text-center text-xs text-gray-400 font-bold flex flex-col items-center justify-center space-y-2">
                  <CheckCircle className="w-8 h-8 text-emerald-500" />
                  <span>현재 대기 중인 송금 확인 요청이 없습니다.</span>
                  <p className="font-normal text-[11px] text-gray-400">모든 동창회비 입금 내역 대조가 실시간 완료되었습니다.</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100 max-h-[350px] overflow-y-auto">
                  {feeRequests.filter(r => r.status === 'pending').map((req) => (
                    <div key={req.id} className="p-4 sm:p-5 hover:bg-neutral-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className="text-sm font-bold text-plum-950">{req.userName}</span>
                          <span className="text-xs text-gray-400">({req.userGradYear})</span>
                          <span className="text-[10px] bg-amber-50 border border-amber-200 text-amber-700 px-2 py-0.5 rounded-md font-bold">
                            입금대조 대기중
                          </span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-y-1 gap-x-4 text-xs text-gray-500 font-serif">
                          <div>
                            <span className="text-gray-450 font-semibold mr-1">입금자명:</span>
                            <strong className="text-gray-800 font-bold">{req.depositorName}</strong>
                          </div>
                          <div>
                            <span className="text-gray-450 font-semibold mr-1">송금금액:</span>
                            <strong className="text-brand-700 font-mono font-bold">{req.amount.toLocaleString()}원</strong>
                          </div>
                          <div>
                            <span className="text-gray-450 font-semibold mr-1">송금일자:</span>
                            <strong className="text-gray-800">{req.date}</strong>
                          </div>
                          <div>
                            <span className="text-gray-450 font-semibold mr-1">신청시각:</span>
                            <span className="text-gray-400">{req.createdAt ? new Date(req.createdAt).toLocaleTimeString() : '-'}</span>
                          </div>
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleApproveFeeRequest(req)}
                          className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white border border-emerald-700 text-xs font-bold rounded-xl flex items-center space-x-1 shadow-2xs hover:shadow-xs transition-all cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>공식 승인</span>
                        </button>
                        <button
                          onClick={() => handleRejectFeeRequest(req)}
                          className="px-3.5 py-1.5 bg-white hover:bg-rose-50 border border-gray-250 text-gray-600 hover:text-rose-700 hover:border-rose-200 text-xs font-bold rounded-xl flex items-center space-x-1 shadow-3xs transition-all cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5 text-rose-500" />
                          <span>반려</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Ledger Table Grid */}
          <div className={`bg-white border border-plum-100 rounded-3xl shadow-3xs overflow-hidden transition-opacity duration-300 ${!isAdmin ? 'opacity-40 pointer-events-none' : ''}`}>
            <div className="p-5 border-b border-gray-100 bg-plum-50/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div className="space-y-0.5">
                <h3 className="font-serif text-sm sm:text-base font-bold text-plum-950 flex items-center space-x-1.5">
                  <Coins className="w-5 h-5 text-plum-600" />
                  <span>연회비 납부 행정 수납 장부</span>
                </h3>
                <p className="text-xs text-gray-400">정회원별 연회비(2만 원 고정 또는 수제 기부) 상태 승인 및 내역 기재</p>
              </div>
              <span className="text-xs text-emerald-600 bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-full font-serif font-bold">
                당해 수입: {totalCollectedFees.toLocaleString()}원
              </span>
            </div>

            <div className="overflow-x-auto w-full">
              <table className="w-full text-left font-serif text-xs md:text-sm text-gray-700 border-collapse">
                <thead>
                  <tr className="bg-neutral-50/80 border-b border-plum-100/50 text-[11px] uppercase tracking-wider font-bold">
                    <th className="py-3 px-5">동창 회원</th>
                    <th className="py-3 px-4">졸업 기수</th>
                    <th className="py-3 px-4">연락 메일</th>
                    <th className="py-3 px-4">회비 수납 여부</th>
                    <th className="py-3 px-4">납부 수령액</th>
                    <th className="py-3 px-4">최종 납부 일자</th>
                    <th className="py-3 px-4 text-center">장부 작업</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {alumni.map((member) => (
                    <tr key={member.uid} className="hover:bg-neutral-50/50 transition-colors">
                      <td className="py-3 px-5 font-bold text-plum-950">
                        <div className="flex items-center space-x-2">
                          <span>{member.name}</span>
                          {member.role === 'admin' ? (
                            <span className="text-[9px] bg-purple-100 text-purple-700 border border-purple-200 font-semibold px-1 py-0.5 rounded">임원</span>
                          ) : member.feePaid ? (
                            <span className="text-[9px] bg-emerald-100 text-emerald-700 border border-emerald-200 font-semibold px-1 py-0.5 rounded">정회원</span>
                          ) : (
                            <span className="text-[9px] bg-amber-100 text-amber-700 border border-amber-200 font-semibold px-1 py-0.5 rounded">준회원</span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono">{member.gradYear}</td>
                      <td className="py-3 px-4 font-mono text-xs text-gray-500">{member.email}</td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center space-x-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          member.feePaid 
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                            : 'bg-rose-50 text-rose-600 border-rose-150'
                        }`}>
                          {member.feePaid ? '완료' : '미납'}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-gray-800 font-bold">
                        {member.feePaid ? `${member.feeAmount?.toLocaleString()}원` : '-'}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-gray-500">
                        {member.feePaid ? member.feeDate || '2026-x-x' : '-'}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <button
                          onClick={() => handleToggleFeeStatus(member)}
                          className="px-3 py-1 bg-neutral-50 hover:bg-plum-50 border border-gray-200 rounded-lg text-xs font-serif font-bold hover:text-plum-700 hover:border-plum-200 transition-colors"
                        >
                          {member.feePaid ? '미납 처리' : '공식 승인'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* TAB D: SMS BROADCAST SIMULATOR */}
      {activeTab === 'sms' && (
        <div className="space-y-6">

          {/* ADMIN LOCK OVERLAY IF NOT AUTH ADMIN */}
          {!isAdmin && (
            <div className="bg-amber-50 border border-amber-200 p-6 sm:p-10 rounded-3xl text-center space-y-4 font-serif items-center justify-center">
              <div className="mx-auto w-12 h-12 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center">
                <AlertCircle className="w-6 h-6 animate-bounce" />
              </div>
              <div className="space-y-1.5 max-w-md mx-auto">
                <h3 className="text-lg font-bold text-plum-950">공지 문자 전송 시뮬레이터 구역</h3>
                <p className="text-xs text-gray-500 leading-relaxed">
                  동창 대상 다중 발송 및 실시간 푸시 시뮬레이션 제어는 임원만 접근할 수 있습니다.<br />
                  상단의 <strong className="text-plum-700 font-bold">"체험 모드" 권한 켜기</strong>를 누르시면 이곳의 발송 엔진을 직접 컨트롤하실 수 있습니다.
                </p>
              </div>
            </div>
          )}

          {/* Real SMS Transmitter simulator Layout */}
          <div className={`grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch transition-opacity duration-300 ${!isAdmin ? 'opacity-40 pointer-events-none' : ''}`}>
            
            {/* Form Composer (Col 7) */}
            <div className="lg:col-span-7 bg-white border border-plum-100 rounded-3xl p-6 sm:p-8 flex flex-col justify-between shadow-3xs font-serif">
              
              <div className="space-y-4.5">
                <div className="border-b border-gray-100 pb-3 flex justify-between items-center">
                  <h3 className="text-base sm:text-lg font-bold text-plum-950 flex items-center space-x-1.5">
                    <Smartphone className="w-5 h-5 text-plum-600" />
                    <span>단체 문자 홍보 소식 전달소</span>
                  </h3>
                  <span className="text-[10px] bg-sky-50 text-sky-700 border border-sky-100 font-mono px-2 py-0.5 rounded-full">SIMULATION MODE</span>
                </div>

                <form onSubmit={handleBroadCastSmsSimulate} className="space-y-4">
                  
                  {/* Target configuration */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-gray-500">1. 수신 그룹 선택</label>
                    <div className="grid grid-cols-3 gap-2 text-xs font-bold text-gray-700">
                      <button
                        type="button"
                        onClick={() => setSmsTargetType('all')}
                        className={`py-2 px-3 border rounded-xl transition-all ${
                          smsTargetType === 'all' 
                            ? 'bg-plum-50 border-plum-400 text-plum-800' 
                            : 'bg-white border-gray-200 hover:bg-neutral-50'
                        }`}
                      >
                        전체 동창 ({alumni.length}명)
                      </button>
                      <button
                        type="button"
                        onClick={() => setSmsTargetType('cohort')}
                        className={`py-2 px-3 border rounded-xl transition-all ${
                          smsTargetType === 'cohort' 
                            ? 'bg-plum-50 border-plum-400 text-plum-800' 
                            : 'bg-white border-gray-200 hover:bg-neutral-50'
                        }`}
                      >
                        특정 기수별
                      </button>
                      <button
                        type="button"
                        onClick={() => setSmsTargetType('region')}
                        className={`py-2 px-3 border rounded-xl transition-all ${
                          smsTargetType === 'region' 
                            ? 'bg-plum-50 border-plum-400 text-plum-800' 
                            : 'bg-white border-gray-200 hover:bg-neutral-50'
                        }`}
                      >
                        거주 지역별
                      </button>
                    </div>

                    {/* Sub filter dropdowns shown dynamically */}
                    {smsTargetType === 'cohort' && (
                      <div className="p-3 bg-plum-50/30 rounded-xl border border-plum-100 flex items-center space-x-2 animate-fade-in text-xs font-bold text-gray-700">
                        <span>대상 기수 선택:</span>
                        <select 
                          value={smsCohort}
                          onChange={(e) => setSmsCohort(e.target.value)}
                          className="bg-white border border-gray-300 rounded px-2.5 py-1 text-xs"
                        >
                          {Array.from({ length: 45 }, (_, i) => `${i + 1}회`).map(coh => (
                            <option key={coh} value={coh}>{coh}</option>
                          ))}
                        </select>
                        <span className="text-[10px] text-gray-400 font-mono">
                          ({alumni.filter(a => a.gradYear === smsCohort).length}명 대상 검색됨)
                        </span>
                      </div>
                    )}

                    {smsTargetType === 'region' && (
                      <div className="p-3 bg-plum-50/30 rounded-xl border border-plum-100 flex items-center space-x-2 animate-fade-in text-xs font-bold text-gray-700">
                        <span>대상 지역 지부:</span>
                        <select 
                          value={smsRegion}
                          onChange={(e) => setSmsRegion(e.target.value)}
                          className="bg-white border border-gray-300 rounded px-2.5 py-1 text-xs"
                        >
                          {regionsList.map(reg => (
                            <option key={reg} value={reg}>{reg}</option>
                          ))}
                        </select>
                        <span className="text-[10px] text-gray-400 font-mono">
                          ({alumni.filter(a => a.region === smsRegion).length}명 대상 검색됨)
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Template prebuilt selectors */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-gray-500">2. 공지 상용 템플릿</label>
                    <select 
                      value={smsTemplate}
                      onChange={(e) => setSmsTemplate(e.target.value)}
                      className="w-full text-xs bg-neutral-50 border border-gray-200 px-3 py-2.5 outline-none focus:border-plum-400 text-gray-800 rounded-xl shadow-3xs"
                    >
                      <option value="none">사용자 직접 작성하기</option>
                      <option value="general_meeting">[정기총회] 2026학년도 가을 정기총회 동문소집 공지</option>
                      <option value="membership_fee">[연회비 납부] 동창회비 및 후원 정기 회비 수급 납부 권고</option>
                      <option value="new_year">[새해 인사] 자랑스러운 목련 자매 신년 은빛 안부 소식</option>
                    </select>
                  </div>

                  {/* Text composer content */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-baseline text-xs font-semibold text-gray-500">
                    <label>3. 문자 통신 내용</label>
                    <span className="text-[10px] text-plum-600 font-bold">{smsContent.length}자 입력함 (LMS 전송 적용)</span>
                    </div>
                    <textarea 
                      required
                      rows={6}
                      placeholder="휴대폰 화면에 수신될 공지 세부 사항을 사실적으로 작성해 주세요. 발송 시 가입된 동문들의 실번호로 가상 전송 처리됩니다."
                      value={smsContent}
                      onChange={(e) => setSmsContent(e.target.value)}
                      className="w-full text-xs sm:text-sm bg-neutral-50/70 border border-gray-250 p-4 outline-none focus:bg-white focus:border-plum-400 rounded-2xl shadow-3xs font-serif leading-relaxed text-gray-850"
                    ></textarea>
                  </div>

                  <button 
                    type="submit"
                    disabled={isSendingSms}
                    className="w-full py-3 bg-plum-600 hover:bg-plum-700 disabled:bg-plum-350 text-white font-bold rounded-2xl text-xs sm:text-sm shadow-md transition-all flex items-center justify-center space-x-1"
                  >
                    {isSendingSms ? (
                      <>
                        <RefreshCw className="w-4.5 h-4.5 animate-spin" />
                        <span>통신 서설에 가상 다중전송 연동 중...</span>
                      </>
                    ) : (
                      <>
                        <Smartphone className="w-4.5 h-4.5" />
                        <span>안심 벌크 동창 문자 일괄 발송하기</span>
                      </>
                    )}
                  </button>

                </form>
              </div>

              {/* SMS broadcast log history below outbox */}
              <div className="mt-8 space-y-3">
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest border-b border-gray-150 pb-1.5">
                  최근 문자 전송 이력 로그 ({smsLogs.length}건 기록)
                </h4>
                <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                  {smsLogs.map((log) => (
                    <div key={log.id} className="p-3 bg-neutral-50/70 border border-neutral-150 rounded-xl space-y-1">
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="font-bold text-plum-950 bg-plum-50 border border-plum-100 px-1.5 py-0.5 rounded">
                          수신처: {log.target}
                        </span>
                        <span className="text-gray-400 font-mono">{log.date}</span>
                      </div>
                      <p className="text-xs text-gray-600 leading-relaxed font-serif line-clamp-2">
                        {log.content}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Smart Phone Real Preview Mockup (Col 5) */}
            <div className="lg:col-span-5 flex flex-col items-center justify-center bg-gray-50/50 p-6 rounded-3xl border border-dashed border-gray-200">
              
              <div className="text-center space-y-1 mb-4 select-none">
                <span className="text-xs font-serif font-bold text-plum-600 block">REAL-TIME PHONE PREVIEW</span>
                <span className="text-[10px] text-gray-400 font-serif">동창들의 실제 폰에 수신될 푸시 화면</span>
              </div>

              {/* Smartphone Frame Outer shell */}
              <div className="w-[280px] h-[520px] bg-[#161214] border-[10px] border-[#292226] rounded-[45px] shadow-2xl relative overflow-hidden flex flex-col justify-between shrink-0">
                
                {/* Speaker/Camera notch */}
                <div className="absolute top-[2px] left-[50%] translate-x-[-50%] w-24 h-4 bg-[#292226] rounded-full z-45 flex items-center justify-center">
                  <div className="w-1.5 h-1.5 bg-sky-950 rounded-full"></div>
                </div>

                {/* Status bar */}
                <div className="h-6 px-6 pt-1 flex justify-between select-none items-center text-[9px] text-white/90 font-mono relative z-40 bg-zinc-900/30">
                  <span>9:41</span>
                  <div className="flex items-center space-x-1">
                    <span>LTE</span>
                    <div className="w-3.5 h-2 border border-white/60 rounded-xs bg-white/70"></div>
                  </div>
                </div>

                {/* Simulated Screen Inner content */}
                <div className="flex-1 bg-[#1c181a] p-4 flex flex-col justify-start relative overflow-y-auto space-y-3 pt-6 font-sans">
                  
                  {/* SMS Message Header bubble info */}
                  <div className="text-center select-none py-1 border-b border-white/10 mb-2">
                    <span className="text-[10px] font-bold text-white/65 font-serif block">경산여고 동창회 무용반</span>
                    <span className="text-[8px] text-white/35 font-mono">GSGH-053-812-3456</span>
                  </div>

                  {/* Character timestamp */}
                  <div className="text-center font-mono text-[8px] text-white/20 select-none">
                    오늘 오후 22:23 수신
                  </div>

                  {/* Main Chat Bubble preview */}
                  <div className="bg-[#2a2428] border border-white/5 rounded-3xl rounded-tl-sm p-3.5 text-xs text-white/90 font-serif shadow-md max-w-[85%] self-start animate-fade-in whitespace-pre-wrap leading-relaxed select-text">
                    {smsContent.trim() ? (
                      smsContent
                    ) : (
                      <span className="text-white/30 italic">
                        좌측 전송창에 글을 작성하시면 실제 수신 문자가 이곳에 실시간 장정됩니다..
                      </span>
                    )}
                  </div>

                </div>

                {/* Home navigation indicator bar */}
                <div className="h-4 flex items-center justify-center select-none bg-zinc-950/20">
                  <div className="w-24 h-1 bg-white/40 rounded-full"></div>
                </div>

              </div>

            </div>

          </div>

        </div>
      )}

      {/* RENDER MODALS */}

      {/* MODAL 1: ADD / CREATE NEW ALUMNUS (ADMINS ONLY) */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-250 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full border border-plum-150 shadow-2xl relative font-serif">
            <h4 className="text-lg font-bold text-plum-950 border-b border-gray-150 pb-2 mb-4">
              정회원 기수 주소록 신규 추가
            </h4>

            <form onSubmit={handleAddAlumnusSubmit} className="space-y-4 text-xs sm:text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-500 font-semibold mb-1">성명</label>
                  <input 
                    type="text" 
                    required
                    placeholder="예: 강지영"
                    value={addName}
                    onChange={(e) => setAddName(e.target.value)}
                    className="w-full bg-neutral-50 border border-gray-250 rounded-xl px-3 py-2.5 outline-none focus:border-plum-400 font-serif font-bold"
                  />
                </div>
                <div>
                  <label className="block text-gray-500 font-semibold mb-1">졸업 기수</label>
                  <select 
                    value={addCohort}
                    onChange={(e) => setAddCohort(e.target.value)}
                    className="w-full bg-neutral-50 border border-gray-250 rounded-xl px-3 py-2.5 outline-none focus:border-plum-400 font-serif font-bold"
                  >
                    {Array.from({ length: 45 }, (_, i) => `${i + 1}회`).map(val => (
                      <option key={val} value={val}>{val}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-gray-500 font-semibold mb-1">전화번호</label>
                <input 
                  type="text" 
                  required
                  placeholder="예: 010-1234-5678"
                  value={addPhone}
                  onChange={(e) => setAddPhone(e.target.value)}
                  className="w-full bg-neutral-50 border border-gray-250 rounded-xl px-3.5 py-2.5 outline-none focus:border-plum-400 font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-500 font-semibold mb-1">거주 지역</label>
                  <select 
                    value={addRegion}
                    onChange={(e) => setAddRegion(e.target.value)}
                    className="w-full bg-neutral-50 border border-gray-250 rounded-xl px-3 py-2.5 outline-none focus:border-plum-400 font-serif font-bold"
                  >
                    {regionsList.map(reg => (
                      <option key={reg} value={reg}>{reg}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-gray-500 font-semibold mb-1">이메일 주소</label>
                  <input 
                    type="email" 
                    placeholder="선택 사항"
                    value={addEmail}
                    onChange={(e) => setAddEmail(e.target.value)}
                    className="w-full bg-neutral-50 border border-gray-250 rounded-xl px-3 py-2.5 outline-none focus:border-plum-400 font-mono"
                  />
                </div>
              </div>

              {/* Initial Fee Status during creation */}
              <div className="bg-plum-50/30 p-3.5 rounded-2xl border border-plum-100/50 flex items-center justify-between">
                <div className="space-y-0.5">
                  <span className="block text-xs font-bold text-plum-950">당해 수납 회비 완료</span>
                  <span className="block text-[10px] text-gray-400">납부 여부를 함께 등재합니다.</span>
                </div>
                <div className="flex items-center space-x-3 text-xs">
                  <input 
                    type="checkbox"
                    checked={addFeePaid}
                    onChange={(e) => setAddFeePaid(e.target.checked)}
                    className="w-4 h-4 text-plum-600 focus:ring-plum-500 rounded border-gray-300"
                  />
                  <span>납부 완료</span>
                </div>
              </div>

              {addFeePaid && (
                <div className="animate-fade-in bg-rose-50/50 border border-rose-100/50 p-3.5 rounded-2xl flex flex-col space-y-2 text-xs font-serif">
                  <div className="flex items-center justify-between">
                    <span>납부 수령액 선택:</span>
                    <select
                      value={[10000, 20000, 30000, 50000, 100000].includes(addFeeAmt) ? addFeeAmt : 'custom'}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val !== 'custom') {
                          setAddFeeAmt(Number(val));
                        } else {
                          setAddFeeAmt(20000);
                        }
                      }}
                      className="bg-white border border-gray-250 rounded px-2.5 py-1 font-bold outline-none cursor-pointer"
                    >
                      <option value={10000}>10,000원</option>
                      <option value={20000}>20,000원 (기본)</option>
                      <option value={30000}>30,000원</option>
                      <option value={50000}>50,000원</option>
                      <option value={100000}>100,000원</option>
                      <option value="custom">직접 입력</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-between border-t border-rose-100/30 pt-2">
                    <span>직접 입력 금액(원):</span>
                    <input 
                      type="number"
                      min="10000"
                      max="1000000"
                      value={addFeeAmt}
                      onChange={(e) => setAddFeeAmt(Number(e.target.value))}
                      className="w-28 bg-white border border-gray-250 rounded px-2 py-1 font-mono font-bold text-right outline-none"
                    />
                  </div>
                </div>
              )}

              <div className="flex justify-end space-x-2.5 pt-4 border-t border-gray-150">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-5 py-2.5 border border-gray-250 text-gray-500 hover:bg-neutral-50 rounded-xl font-bold cursor-pointer transition-colors"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-plum-600 hover:bg-plum-700 text-white font-bold rounded-xl shadow-md cursor-pointer transition-colors"
                >
                  명부 등록하기
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: EDIT EXISTING ALUMNUS INFO */}
      {editingAlumnus && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-250 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full border border-plum-150 shadow-2xl relative font-serif">
            <h4 className="text-lg font-bold text-plum-950 border-b border-gray-150 pb-2 mb-4">
              정회원 세부 정보 수정
            </h4>

            <form onSubmit={handleUpdateAlumnusSubmit} className="space-y-4 text-xs sm:text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-500 font-semibold mb-1">성명</label>
                  <input 
                    type="text" 
                    required
                    value={editingAlumnus.name}
                    onChange={(e) => setEditingAlumnus({ ...editingAlumnus, name: e.target.value })}
                    className="w-full bg-neutral-50 border border-gray-250 rounded-xl px-3 py-2.5 outline-none focus:border-plum-400 font-serif font-bold animate-fade-in"
                  />
                </div>
                <div>
                  <label className="block text-gray-500 font-semibold mb-1">졸업 기수</label>
                  <select 
                    value={editingAlumnus.gradYear}
                    onChange={(e) => setEditingAlumnus({ ...editingAlumnus, gradYear: e.target.value })}
                    className="w-full bg-neutral-50 border border-gray-250 rounded-xl px-3 py-2.5 outline-none focus:border-plum-400 font-serif font-bold"
                  >
                    {Array.from({ length: 45 }, (_, i) => `${i + 1}회`).map(val => (
                      <option key={val} value={val}>{val}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-gray-500 font-semibold mb-1">전화번호</label>
                <input 
                  type="text" 
                  required
                  value={editingAlumnus.phone}
                  onChange={(e) => setEditingAlumnus({ ...editingAlumnus, phone: e.target.value })}
                  className="w-full bg-neutral-50 border border-gray-250 rounded-xl px-3.5 py-2.5 outline-none focus:border-plum-400 font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-500 font-semibold mb-1">거주 지역</label>
                  <select 
                    value={editingAlumnus.region}
                    onChange={(e) => setEditingAlumnus({ ...editingAlumnus, region: e.target.value })}
                    className="w-full bg-neutral-50 border border-gray-250 rounded-xl px-3 py-2.5 outline-none focus:border-plum-400 font-serif font-bold"
                  >
                    {regionsList.map(reg => (
                      <option key={reg} value={reg}>{reg}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-gray-500 font-semibold mb-1">이메일 계정</label>
                  <input 
                    type="email" 
                    value={editingAlumnus.email}
                    onChange={(e) => setEditingAlumnus({ ...editingAlumnus, email: e.target.value })}
                    className="w-full bg-neutral-50 border border-gray-250 rounded-xl px-3 py-2.5 outline-none focus:border-plum-400 font-mono"
                  />
                </div>
              </div>

              {/* Fee state inside edit modal */}
              <div className="bg-plum-50/40 p-4 border border-plum-100 rounded-2xl flex items-center justify-between">
                <span className="text-xs font-bold font-serif text-plum-950">당해 년도 정기 기부 수납</span>
                <div className="flex items-center space-x-2">
                  <input 
                    type="checkbox"
                    checked={editingAlumnus.feePaid}
                    onChange={(e) => {
                      const payState = e.target.checked;
                      setEditingAlumnus({
                        ...editingAlumnus,
                        feePaid: payState,
                        feeAmount: payState ? 20000 : 0,
                        feeDate: payState ? new Date().toISOString().split('T')[0] : ''
                      });
                    }}
                    className="w-4 h-4 text-plum-600 focus:ring-plum-500 rounded border-gray-300"
                  />
                  <span className="text-xs">수납 완료</span>
                </div>
              </div>

              {editingAlumnus.feePaid && (
                <div className="animate-fade-in bg-rose-50/50 border border-rose-100/50 p-3.5 rounded-2xl flex flex-col space-y-2 text-xs font-serif">
                  <div className="flex items-center justify-between">
                    <span>납부 수령액 선택:</span>
                    <select
                      value={[10000, 20000, 30000, 50000, 100000].includes(editingAlumnus.feeAmount || 0) ? (editingAlumnus.feeAmount || 0) : 'custom'}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val !== 'custom') {
                          setEditingAlumnus({ ...editingAlumnus, feeAmount: Number(val) });
                        }
                      }}
                      className="bg-white border border-gray-250 rounded px-2.5 py-1 font-bold outline-none cursor-pointer"
                    >
                      <option value={10000}>10,000원</option>
                      <option value={20000}>20,000원 (기본)</option>
                      <option value={30000}>30,000원</option>
                      <option value={50000}>50,000원</option>
                      <option value={100000}>100,000원</option>
                      <option value="custom">직접 입력</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-between border-t border-rose-100/30 pt-2">
                    <span>직접 입력 금액(원):</span>
                    <input 
                      type="number"
                      min="10000"
                      max="1000000"
                      value={editingAlumnus.feeAmount || 20000}
                      onChange={(e) => setEditingAlumnus({ ...editingAlumnus, feeAmount: Number(e.target.value) })}
                      className="w-28 bg-white border border-gray-250 rounded px-2 py-1 font-mono font-bold text-right outline-none"
                    />
                  </div>
                </div>
              )}

              <div className="flex justify-end space-x-2.5 pt-4 border-t border-gray-150">
                <button
                  type="button"
                  onClick={() => setEditingAlumnus(null)}
                  className="px-5 py-2.5 border border-gray-255 text-gray-500 hover:bg-neutral-50 rounded-xl font-bold cursor-pointer"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-plum-600 hover:bg-plum-700 text-white font-bold rounded-xl shadow-md cursor-pointer"
                >
                  수정 사항 저장
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
