import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { adminApi } from '@/api';
import { formatFullDate } from '@/utils/formatDate';
import type { Report } from '@/types';

type StatusFilter = 'ALL' | 'PENDING' | 'RESOLVED' | 'REJECTED';

const statusLabels: Record<Report['status'], { label: string; color: string }> = {
  PENDING: { label: '처리대기', color: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
  RESOLVED: { label: '처리완료', color: 'bg-green-100 text-green-700 border-green-200' },
  REJECTED: { label: '기각', color: 'bg-red-100 text-red-700 border-red-200' },
};

const targetLabels: Record<Report['targetType'], string> = {
  POST: '게시글',
  COMMENT: '댓글',
  USER: '사용자',
};

const AdminPage = () => {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [page, setPage] = useState(0);
  const [reports, setReports] = useState<Report[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);

  const { refetch } = useQuery({
    queryKey: ['admin-reports', statusFilter, page],
    queryFn: async () => {
      setLoading(true);
      try {
        const res = await adminApi.getReports(
          statusFilter === 'ALL' ? undefined : statusFilter,
          page,
          10
        );
        setReports(res.content);
        setTotalPages(res.totalPages);
        return res;
      } finally {
        setLoading(false);
      }
    },
    enabled: true,
  });

  const handleStatusFilterChange = (status: StatusFilter) => {
    setStatusFilter(status);
    setPage(0);
  };

  const resolveMutation = useMutation({
    mutationFn: (id: number) => adminApi.resolveReport(id),
    onSuccess: () => {
      toast.success('신고가 처리되었습니다.');
      refetch();
      queryClient.invalidateQueries();
    },
    onError: () => {
      toast.error('처리에 실패했습니다.');
    },
  });

  const rejectMutation = useMutation({
    mutationFn: (id: number) => adminApi.rejectReport(id),
    onSuccess: () => {
      toast.success('신고가 기각되었습니다.');
      refetch();
      queryClient.invalidateQueries();
    },
    onError: () => {
      toast.error('처리에 실패했습니다.');
    },
  });

  const handleResolve = (id: number) => {
    if (!window.confirm('신고를 처리하시겠습니까? (게시글/댓글 블라인드 또는 유저 밴 처리)')) return;
    resolveMutation.mutate(id);
  };

  const handleReject = (id: number) => {
    if (!window.confirm('신고를 기각하시겠습니까?')) return;
    rejectMutation.mutate(id);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            ⚙️ 관리자 페이지
          </h1>
          <p className="text-gray-500">캣뮤니티를 안전하게 운영해보세요 🐱</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          <div className="lg:w-48 flex-shrink-0">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
              <nav className="space-y-1">
                <button className="w-full text-left px-4 py-3 rounded-xl bg-primary/10 text-primary font-medium flex items-center space-x-2">
                  <span>🚩</span>
                  <span>신고 목록</span>
                </button>
              </nav>
            </div>
          </div>

          <div className="flex-1">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <h2 className="text-xl font-bold text-gray-800">🚩 신고 관리</h2>

                <div className="flex flex-wrap gap-2">
                  {(['ALL', 'PENDING', 'RESOLVED', 'REJECTED'] as StatusFilter[]).map((status) => (
                    <button
                      key={status}
                      onClick={() => handleStatusFilterChange(status)}
                      className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                        statusFilter === status
                          ? 'bg-primary text-white shadow-md shadow-primary/30'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {status === 'ALL' ? '전체' : statusLabels[status as Report['status']].label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px]">
                  <thead>
                    <tr className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider bg-gray-50">
                      <th className="px-4 py-3 rounded-tl-xl">ID</th>
                      <th className="px-4 py-3">대상종류</th>
                      <th className="px-4 py-3">대상ID</th>
                      <th className="px-4 py-3">신고사유</th>
                      <th className="px-4 py-3">신고자</th>
                      <th className="px-4 py-3">상태</th>
                      <th className="px-4 py-3">접수일</th>
                      <th className="px-4 py-3 rounded-tr-xl">관리</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {loading && reports.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="px-4 py-16 text-center">
                          <div className="inline-flex items-center space-x-2 text-gray-500">
                            <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                            <span>불러오는 중...</span>
                          </div>
                        </td>
                      </tr>
                    ) : reports.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="px-4 py-16 text-center">
                          <div className="text-5xl mb-3">🐾</div>
                          <p className="text-gray-500">신고 내역이 없어요!</p>
                        </td>
                      </tr>
                    ) : (
                      reports.map((report) => (
                        <tr key={report.id} className="hover:bg-gray-50/50 transition-colors">
                          <td className="px-4 py-4 text-sm text-gray-500 font-mono">#{report.id}</td>
                          <td className="px-4 py-4">
                            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-secondary/10 text-secondary border border-secondary/20">
                              {targetLabels[report.targetType]}
                            </span>
                          </td>
                          <td className="px-4 py-4 text-sm font-medium text-gray-700">{report.targetId}</td>
                          <td className="px-4 py-4">
                            <p className="text-sm text-gray-700 max-w-xs truncate" title={report.reason}>
                              {report.reason}
                            </p>
                          </td>
                          <td className="px-4 py-4 text-sm text-gray-600">{report.reporterNickname}</td>
                          <td className="px-4 py-4">
                            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${statusLabels[report.status].color}`}>
                              {statusLabels[report.status].label}
                            </span>
                          </td>
                          <td className="px-4 py-4">
                            <div className="text-xs text-gray-600 space-y-0.5">
                              <div>{formatFullDate(report.createdAt)}</div>
                              {report.handledAt && (
                                <div className="text-gray-400">처리: {formatFullDate(report.handledAt)}</div>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-4">
                            {report.status === 'PENDING' ? (
                              <div className="flex space-x-2">
                                <button
                                  onClick={() => handleResolve(report.id)}
                                  disabled={resolveMutation.isPending}
                                  className="px-3 py-1.5 text-xs font-medium bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50"
                                >
                                  처리
                                </button>
                                <button
                                  onClick={() => handleReject(report.id)}
                                  disabled={rejectMutation.isPending}
                                  className="px-3 py-1.5 text-xs font-medium bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 disabled:opacity-50"
                                >
                                  기각
                                </button>
                              </div>
                            ) : (
                              <span className="text-xs text-gray-400">-</span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-center space-x-2 mt-6 pt-6 border-t border-gray-100">
                  <button
                    onClick={() => setPage((p) => Math.max(0, p - 1))}
                    disabled={page === 0}
                    className="px-4 py-2 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    ← 이전
                  </button>
                  <span className="text-sm text-gray-600 px-4">
                    페이지 <span className="font-semibold">{page + 1}</span> / {totalPages}
                  </span>
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                    disabled={page >= totalPages - 1}
                    className="px-4 py-2 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    다음 →
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPage;
