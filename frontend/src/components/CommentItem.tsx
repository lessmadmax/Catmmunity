import { useState } from 'react';
import toast from 'react-hot-toast';
import type { Comment } from '@/types';
import { commentApi } from '@/api';
import { useAuthStore } from '@/store/authStore';
import { formatDate } from '@/utils/formatDate';

interface CommentItemProps {
  comment: Comment;
  onUpdate: () => void;
  onDelete: () => void;
}

const CommentItem = ({ comment, onUpdate, onDelete }: CommentItemProps) => {
  const { user } = useAuthStore();
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(comment.content);
  const [loading, setLoading] = useState(false);

  const isWriter = user?.id === comment.writerId;

  const handleUpdate = async () => {
    if (!editContent.trim() || loading) return;
    setLoading(true);
    try {
      await commentApi.updateComment(comment.id, editContent.trim());
      toast.success('댓글이 수정되었습니다.');
      setIsEditing(false);
      onUpdate();
    } catch (e) {
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('댓글을 삭제하시겠습니까?')) return;
    try {
      await commentApi.deleteComment(comment.id);
      toast.success('댓글이 삭제되었습니다.');
      onDelete();
    } catch (e) {
    }
  };

  const profileImgSrc = comment.writerProfileImg
    ? (comment.writerProfileImg.startsWith('/') ? comment.writerProfileImg : `/images/${comment.writerProfileImg}`)
    : null;

  return (
    <div className="flex space-x-3 py-4 border-b border-gray-100 last:border-b-0">
      <div className="w-9 h-9 rounded-full overflow-hidden flex items-center justify-center bg-accent/30 flex-shrink-0">
        {profileImgSrc ? (
          <img src={profileImgSrc} alt={comment.writerNickname} className="w-full h-full object-cover" />
        ) : (
          <span>😺</span>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center space-x-2">
            <span className="font-medium text-gray-800 text-sm">{comment.writerNickname}</span>
            <span className="text-xs text-gray-400">{formatDate(comment.createdAt)}</span>
          </div>
          {isWriter && !isEditing && (
            <div className="flex items-center space-x-1">
              <button
                onClick={() => {
                  setIsEditing(true);
                  setEditContent(comment.content);
                }}
                className="text-xs text-gray-500 hover:text-primary px-2 py-1 rounded hover:bg-gray-100"
              >
                수정
              </button>
              <button
                onClick={handleDelete}
                className="text-xs text-gray-500 hover:text-red-500 px-2 py-1 rounded hover:bg-gray-100"
              >
                삭제
              </button>
            </div>
          )}
        </div>

        {isEditing ? (
          <div className="space-y-2">
            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="w-full p-3 text-sm border border-gray-200 rounded-xl focus:border-primary focus:ring-2 focus:ring-primary/20 resize-none"
              rows={2}
            />
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => {
                  setIsEditing(false);
                  setEditContent(comment.content);
                }}
                className="px-3 py-1.5 text-xs text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200"
              >
                취소
              </button>
              <button
                onClick={handleUpdate}
                disabled={loading || !editContent.trim()}
                className="px-3 py-1.5 text-xs text-white bg-primary rounded-lg hover:bg-primary/90 disabled:opacity-50"
              >
                {loading ? '...' : '수정'}
              </button>
            </div>
          </div>
        ) : (
          <p className="text-sm text-gray-700 whitespace-pre-wrap break-words">{comment.content}</p>
        )}
      </div>
    </div>
  );
};

export default CommentItem;
