import { useEffect } from 'react';
import { useInView } from 'react-intersection-observer';

interface InfiniteScrollTriggerProps {
  onLoadMore: () => void;
  hasMore: boolean;
  isLoading: boolean;
}

const InfiniteScrollTrigger = ({ onLoadMore, hasMore, isLoading }: InfiniteScrollTriggerProps) => {
  const { ref, inView } = useInView({
    threshold: 0.1,
    rootMargin: '100px',
  });

  useEffect(() => {
    if (inView && hasMore && !isLoading) {
      onLoadMore();
    }
  }, [inView, hasMore, isLoading, onLoadMore]);

  return (
    <div ref={ref} className="flex justify-center items-center py-8">
      {isLoading && (
        <div className="flex items-center space-x-2">
          <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <span className="text-sm text-gray-500">불러오는 중...</span>
        </div>
      )}
      {!hasMore && !isLoading && (
        <span className="text-sm text-gray-400">더 이상 게시글이 없어요 🐾</span>
      )}
    </div>
  );
};

export default InfiniteScrollTrigger;
