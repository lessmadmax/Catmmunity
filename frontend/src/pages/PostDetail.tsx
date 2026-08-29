import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { postApi, commentApi, reportApi } from '@/api';
import { useAuthStore } from '@/store/authStore';
import CommentItem from '@/components/CommentItem';
import { formatFullDate } from '@/utils/formatDate';

const PostDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, isAuthenticated } = useAuthStore();

  const [commentInput, setCommentInput] = useState('');
  const [commentLoading, setCommentLoading] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportLoading, setReportLoading] = useState(false);

  const postId = Number(id);

  const {
    data: post,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['post', postId],
    queryFn: () => postApi.getPost(postId),
    enabled: !!postId,
  });

  const { data: comments = [], refetch: refetchComments } = useQuery({
    queryKey: ['comments', postId],
    queryFn: () => commentApi.getComments(postId),
    enabled: !!postId,
  });

  const toggleLikeMutation = useMutation({
    mutationFn: () => postApi.toggleLike(postId),
    onSuccess: () => {
      refetch();
    },
  });

  const handleLike = () => {
    if (!isAuthenticated) {
      toast.error('로그인이 필요합니다.');
      return;
    }
    toggleLikeMutation.mutate();
  };

  const handleCommentSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!isAuthenticated) {
      toast.error('로그인이 필요합니다.');
      return;
    }
    if (!commentInput.trim()) return;

    setCommentLoading(true);
    try {
      await commentApi.createComment(postId, commentInput.trim());
      setCommentInput('');
      refetchComments();
      refetch();
    } catch (e) {
    } finally {
      setCommentLoading(false);
    }
  };

  const handleCommentKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleCommentSubmit();
    }
  };

  const handleDeletePost = async () => {
    if (!window.confirm('게시글을 삭제하시겠습니까?')) return;
    try {
      await postApi.deletePost(postId);
      toast.success('게시글이 삭제되었습니다.');
      navigate('/', { replace: true });
    } catch (e) {
    }
  };

  const handleReportSubmit = async () => {
    if (!reportReason.trim()) {
      toast.error('신고 사유를 입력해주세요.');
      return;
    }
    setReportLoading(true);
    try {
      await reportApi.createReport('POST', postId, reportReason.trim());
      toast.success('신고가 접수되었습니다.');
      setReportModalOpen(false);
      setReportReason('');
    } catch (e) {
    } finally {
      setReportLoading(false);
    }
  };

  const isWriter = user?.id === post?.writerId;

  const imageSrc = post?.imageUrl
    ? (post.imageUrl.startsWith('http') || post.imageUrl.startsWith('/') ? post.imageUrl : `/images/${post.imageUrl}`)
    : '';

  const writerProfileImg = post?.writerProfileImg
    ? (post.writerProfileImg.startsWith('/') ? post.writerProfileImg : `/images/${post.writerProfileImg}`)
    : null;

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <div className="animate-pulse space-y-6">
          <div className="h-10 bg-gray-200 rounded w-3/4" />
          <div className="aspect-video bg-gray-200 rounded-2xl" />
          <div className="space-y-3">
            <div className="h-4 bg-gray-200 rounded w-full" />
            <div className="h-4 bg-gray-200 rounded w-5/6" />
            <div className="h-4 bg-gray-200 rounded w-4/6" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !post) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <div className="text-8xl mb-4">😿</div>
        <p className="text-xl text-gray-600 mb-4">게시글을 찾을 수 없습니다.</p>
        <button
          onClick={() => navigate('/')}
          className="px-6 py-2 bg-primary text-white rounded-full hover:bg-primary/90"
        >
          홈으로 가기
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      <div className="mb-4">
        <Link to="/" className="text-sm text-gray-500 hover:text-primary flex items-center space-x-1">
          <span>←</span>
          <span>목록으로</span>
        </Link>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 rounded-full overflow-hidden flex items-center justify-center bg-accent/30">
                {writerProfileImg ? (
                  <img src={writerProfileImg} alt={post.writerNickname} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-xl">😺</span>
                )}
              </div>
              <div>
                <p className="font-semibold text-gray-800">{post.writerNickname}</p>
                <div className="flex items-center space-x-3 text-xs text-gray-500">
                  <span>{formatFullDate(post.createdAt)}</span>
                  <span>👁️ {post.viewCount}</span>
                </div>
              </div>
            </div>

            {isWriter && (
              <div className="flex items-center space-x-2">
                <button
                  onClick={handleDeletePost}
                  className="px-3 py-1.5 text-xs text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                >
                  삭제
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="bg-gray-50">
          {post.isBlinded ? (
            <div className="aspect-video flex items-center justify-center">
              <div className="text-center">
                <div className="text-6xl mb-3">🚫</div>
                <p className="text-gray-500">관리자에 의해 블라인드 처리된 게시글입니다.</p>
              </div>
            </div>
          ) : (
            <img
              src={imageSrc}
              alt={post.title}
              className="w-full max-h-[600px] object-contain mx-auto"
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI2MDAiIGhlaWdodD0iNDAwIiB2aWV3Qm94PSIwIDAgNjAwIDQwMCI+PHJlY3Qgd2lkdGg9IjYwMCIgaGVpZ2h0PSI0MDAiIGZpbGw9IiNmZWY0ZjYiLz48dGV4dCB4PSI1MCUiIHk9IjUwJSIgZG9taW5hbnQtYmFzZWxpbmU9Im1pZGRsZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC1zaXplPSIxMDAiPvCfjqk8L3RleHQ+PC9zdmc+';
              }}
            />
          )}
        </div>

        <div className="p-5 sm:p-6">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4">{post.title}</h1>
          <p className="text-gray-700 whitespace-pre-wrap break-words leading-relaxed">{post.content}</p>
        </div>

        <div className="px-5 sm:px-6 pb-5 sm:pb-6 flex items-center justify-between border-t border-gray-100 pt-4">
          <div className="flex items-center space-x-3">
            <button
              onClick={handleLike}
              className={`flex items-center space-x-2 px-4 py-2 rounded-full transition-all ${
                post.isLiked
                  ? 'bg-red-50 text-red-500 border border-red-200'
                  : 'bg-gray-50 text-gray-600 border border-gray-200 hover:bg-gray-100'
              }`}
            >
              <span className="text-lg">{post.isLiked ? '❤️' : '🤍'}</span>
              <span className="font-medium">{post.likeCount}</span>
            </button>
            <div className="flex items-center space-x-2 px-4 py-2 rounded-full bg-gray-50 text-gray-600 border border-gray-200">
              <span className="text-lg">💬</span>
              <span className="font-medium">{comments.length}</span>
            </div>
          </div>

          <button
            onClick={() => {
              if (!isAuthenticated) {
                toast.error('로그인이 필요합니다.');
                return;
              }
              if (isWriter) {
                toast.error('자신의 게시글은 신고할 수 없습니다.');
                return;
              }
              setReportModalOpen(true);
            }}
            className="flex items-center space-x-1 px-3 py-2 text-sm text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
          >
            <span>🚩</span>
            <span>신고</span>
          </button>
        </div>
      </div>

      <div className="mt-6 bg-white rounded-3xl shadow-sm border border-gray-100 p-5 sm:p-6">
        <h2 className="font-bold text-gray-800 mb-4">💬 댓글 ({comments.length})</h2>

        {isAuthenticated && (
          <form onSubmit={handleCommentSubmit} className="mb-6">
            <div className="flex space-x-3">
              <div className="w-9 h-9 rounded-full overflow-hidden flex items-center justify-center bg-accent/30 flex-shrink-0">
                {user?.profileImg ? (
                  <img
                    src={user.profileImg.startsWith('/') ? user.profileImg : `/images/${user.profileImg}`}
                    alt={user.nickname}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span>😺</span>
                )}
              </div>
              <div className="flex-1 flex space-x-2">
                <input
                  type="text"
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  onKeyDown={handleCommentKeyDown}
                  placeholder="댓글을 남겨보세요... (엔터로 제출)"
                  className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                />
                <button
                  type="submit"
                  disabled={commentLoading || !commentInput.trim()}
                  className="px-5 py-2.5 bg-primary text-white rounded-xl hover:bg-primary/90 disabled:opacity-50 text-sm font-medium"
                >
                  {commentLoading ? '...' : '등록'}
                </button>
              </div>
            </div>
          </form>
        )}

        {comments.length === 0 ? (
          <div className="text-center py-10 text-gray-400">
            <div className="text-4xl mb-2">🐾</div>
            <p>첫 댓글을 남겨보세요!</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {comments.map((comment) => (
              <CommentItem
                key={comment.id}
                comment={comment}
                onUpdate={refetchComments}
                onDelete={() => {
                  refetchComments();
                  refetch();
                }}
              />
            ))}
          </div>
        )}
      </div>

      {reportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-gray-800">🚩 게시글 신고</h3>
              <button
                onClick={() => setReportModalOpen(false)}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-500"
              >
                ✕
              </button>
            </div>
            <p className="text-sm text-gray-500 mb-4">신고 사유를 상세히 적어주세요.</p>
            <textarea
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              rows={4}
              placeholder="신고 사유를 입력하세요..."
              className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-red-400 focus:ring-2 focus:ring-red-100 transition-all resize-none"
            />
            <div className="flex justify-end space-x-3 mt-5">
              <button
                onClick={() => setReportModalOpen(false)}
                className="px-5 py-2.5 text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200"
              >
                취소
              </button>
              <button
                onClick={handleReportSubmit}
                disabled={reportLoading || !reportReason.trim()}
                className="px-5 py-2.5 bg-red-500 text-white rounded-xl hover:bg-red-600 disabled:opacity-50"
              >
                {reportLoading ? '처리중...' : '신고 접수'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PostDetail;
