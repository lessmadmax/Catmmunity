import { Link } from 'react-router-dom';
import type { Post } from '@/types';
import { formatDate } from '@/utils/formatDate';

interface PostCardProps {
  post: Post;
}

const PostCard = ({ post }: PostCardProps) => {
  const imageSrc = post.imageUrl.startsWith('http') || post.imageUrl.startsWith('/')
    ? post.imageUrl
    : `/images/${post.imageUrl}`;

  return (
    <Link
      to={`/posts/${post.id}`}
      className="group block bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
    >
      <div className="aspect-square overflow-hidden bg-gray-100 relative">
        <img
          src={imageSrc}
          alt={post.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIiB2aWV3Qm94PSIwIDAgMjAwIDIwMCI+PHJlY3Qgd2lkdGg9IjIwMCIgaGVpZ2h0PSIyMDAiIGZpbGw9IiNmZWY0ZjYiLz48dGV4dCB4PSI1MCUiIHk9IjUwJSIgZG9taW5hbnQtYmFzZWxpbmU9Im1pZGRsZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC1zaXplPSI2MCI+8J+OqDwvdGV4dD48L3N2Zz4=';
          }}
        />
        {post.isBlinded && (
          <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
            <span className="text-white text-sm font-medium">🚫 블라인드 처리된 게시글</span>
          </div>
        )}
      </div>

      <div className="p-4">
        <h3 className="font-semibold text-gray-800 truncate mb-2 group-hover:text-primary transition-colors">
          {post.title}
        </h3>

        <div className="flex items-center space-x-2 mb-3">
          <div className="w-6 h-6 rounded-full overflow-hidden flex items-center justify-center bg-accent/30">
            {post.writerProfileImg ? (
              <img
                src={post.writerProfileImg.startsWith('/') ? post.writerProfileImg : `/images/${post.writerProfileImg}`}
                alt={post.writerNickname}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-xs">😺</span>
            )}
          </div>
          <span className="text-sm text-gray-600 truncate max-w-[120px]">
            {post.writerNickname}
          </span>
        </div>

        <div className="flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center space-x-3">
            <span className="flex items-center space-x-1">
              <span>{post.isLiked ? '❤️' : '🤍'}</span>
              <span>{post.likeCount}</span>
            </span>
            <span className="flex items-center space-x-1">
              <span>💬</span>
              <span>{post.commentCount}</span>
            </span>
            <span className="flex items-center space-x-1">
              <span>👁️</span>
              <span>{post.viewCount}</span>
            </span>
          </div>
          <span>{formatDate(post.createdAt)}</span>
        </div>
      </div>
    </Link>
  );
};

export default PostCard;
