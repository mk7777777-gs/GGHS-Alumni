export interface BoardPost {
  id: string;
  category: 'notice' | 'free' | 'family'; // notice: 공지사항, free: 자유게시판, family: 경조사
  title: string;
  content: string;
  author: string;
  gradYear: string; // 졸업 기수 (예: "15회", "28회")
  date: string;
  views: number;
  likes: number;
  comments: Comment[];
  isLocked?: boolean;
  userId?: string;      // Firebase Auth UID
  createdAt?: string;   // ISO string or server timestamp
}

export interface Comment {
  id: string;
  author: string;
  gradYear: string;
  content: string;
  date: string;
  userId?: string;      // Firebase Auth UID
}

export interface FeeHistoryItem {
  date: string;
  amount: number;
  status: 'approved' | 'pending';
  depositorName?: string;
}

export interface UserProfile {
  uid: string;
  name: string;
  gradYear: string;
  email: string;
  createdAt: string;
  phone?: string;
  region?: string;
  role?: 'user' | 'admin';
  feePaid?: boolean;
  feeAmount?: number;
  feeDate?: string;
  feeHistory?: FeeHistoryItem[];
}

export interface FeeRequest {
  id: string;
  uid: string;
  userName: string;
  userGradYear: string;
  amount: number;
  depositorName: string;
  date: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface GuestbookEntry {
  id: string;
  author: string;
  gradYear: string;
  content: string;
  date: string;
  bgColor: string; // 예: "bg-rose-50 border-rose-200"
  likes: number;
}

export interface GalleryItem {
  id: string;
  title: string;
  description: string;
  category: string; // "학창시절" | "동창모임" | "체육대회" | "목련제"
  imageUrl: string;
  date: string;
  likes: number;
}

export interface AlumniOfficer {
  id: string;
  role: string;
  name: string;
  gradYear: string;
  desc: string;
}

export interface SchoolHistoryItem {
  id: string;
  year: string;
  event: string;
}
