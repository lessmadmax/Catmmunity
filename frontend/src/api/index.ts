import instance from './axios';
import type { User, Post, Comment, Report, PageResponse } from '@/types';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: User;
  accessToken: string;
  refreshToken?: string;
}

export interface SignupRequest {
  email: string;
  nickname: string;
  password: string;
}

export interface CreatePostRequest {
  title: string;
  content: string;
  image: File;
}

export interface UpdatePostRequest {
  title?: string;
  content?: string;
  image?: File;
}

export const authApi = {
  signup: (data: SignupRequest) =>
    instance.post<any, void>('/auth/signup', data),

  login: (data: LoginRequest) =>
    instance.post<any, LoginResponse>('/auth/login', data),

  refresh: (refreshToken: string) =>
    instance.post<any, { accessToken: string; refreshToken: string }>('/auth/refresh', { refreshToken }),

  logout: () =>
    instance.post<any, void>('/auth/logout'),

  checkEmail: (email: string) =>
    instance.get<any, { available: boolean }>(`/auth/check-email?email=${email}`),

  checkNickname: (nickname: string) =>
    instance.get<any, { available: boolean }>(`/auth/check-nickname?nickname=${nickname}`),
};

export const userApi = {
  getMe: () =>
    instance.get<any, User>('/users/me'),

  updateMe: (formData: FormData) =>
    instance.patch<any, User>('/users/me', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  getMyPosts: (page: number = 0, size: number = 10) =>
    instance.get<any, PageResponse<Post>>(`/users/me/posts?page=${page}&size=${size}`),

  getMyLikes: (page: number = 0, size: number = 10) =>
    instance.get<any, PageResponse<Post>>(`/users/me/likes?page=${page}&size=${size}`),
};

export const postApi = {
  getPosts: (page: number, size: number, sort: string = 'latest', keyword?: string) => {
    let url = `/posts?page=${page}&size=${size}&sort=${sort}`;
    if (keyword) url += `&keyword=${encodeURIComponent(keyword)}`;
    return instance.get<any, PageResponse<Post>>(url);
  },

  getPost: (id: number) =>
    instance.get<any, Post>(`/posts/${id}`),

  createPost: (formData: FormData) =>
    instance.post<any, Post>('/posts', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  updatePost: (id: number, formData: FormData) =>
    instance.put<any, Post>(`/posts/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  deletePost: (id: number) =>
    instance.delete<any, void>(`/posts/${id}`),

  toggleLike: (id: number) =>
    instance.post<any, { isLiked: boolean; likeCount: number }>(`/posts/${id}/like`),
};

export const commentApi = {
  getComments: (postId: number) =>
    instance.get<any, Comment[]>(`/posts/${postId}/comments`),

  createComment: (postId: number, content: string) =>
    instance.post<any, Comment>(`/posts/${postId}/comments`, { content }),

  updateComment: (id: number, content: string) =>
    instance.put<any, Comment>(`/comments/${id}`, { content }),

  deleteComment: (id: number) =>
    instance.delete<any, void>(`/comments/${id}`),
};

export const reportApi = {
  createReport: (targetType: 'POST' | 'COMMENT' | 'USER', targetId: number, reason: string) =>
    instance.post<any, Report>('/reports', { targetType, targetId, reason }),
};

export const adminApi = {
  getReports: (status?: string, page: number = 0, size: number = 10) => {
    let url = `/admin/reports?page=${page}&size=${size}`;
    if (status) url += `&status=${status}`;
    return instance.get<any, PageResponse<Report>>(url);
  },

  resolveReport: (id: number) =>
    instance.post<any, Report>(`/admin/reports/${id}/resolve`, null),

  rejectReport: (id: number) =>
    instance.post<any, Report>(`/admin/reports/${id}/reject`, null),
};
