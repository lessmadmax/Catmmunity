export interface User {
  id: number;
  email: string;
  nickname: string;
  profileImg?: string;
  role: 'USER' | 'ADMIN';
}

export interface Post {
  id: number;
  title: string;
  content: string;
  imageUrl: string;
  writerId: number;
  writerNickname: string;
  writerProfileImg?: string;
  likeCount: number;
  viewCount: number;
  commentCount: number;
  isLiked: boolean;
  createdAt: string;
  updatedAt: string;
  isBlinded?: boolean;
}

export interface Comment {
  id: number;
  writerId: number;
  writerNickname: string;
  writerProfileImg?: string;
  content: string;
  createdAt: string;
}

export interface Report {
  id: number;
  reporterNickname: string;
  targetType: 'POST' | 'COMMENT' | 'USER';
  targetId: number;
  reason: string;
  status: 'PENDING' | 'RESOLVED' | 'REJECTED';
  createdAt: string;
  handledAt?: string;
}

export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

export interface PageResponse<T> {
  content: T[];
  number: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}
