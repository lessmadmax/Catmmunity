import { useState, useEffect, useMemo } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useLocation } from 'react-router-dom';
import { postApi } from '@/api';
import PostCard from '@/components/PostCard';
import InfiniteScrollTrigger from '@/components/InfiniteScrollTrigger';

type SortType = 'latest' | 'popular';

const Home = () => {
  const location = useLocation();
  const [sort, setSort] = useState<SortType>('latest');
  const [localKeyword, setLocalKeyword] = useState('');

  const keyword = useMemo(() => {
    const params = new URLSearchParams(location.search);
    return params.get('keyword') || '';
  }, [location.search]);

  useEffect(() => {
    setLocalKeyword(keyword);
  }, [keyword]);

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isError,
    refetch,
  } = useInfiniteQuery({
    queryKey: ['posts', sort, keyword],
    queryFn: ({ pageParam = 0 }) => postApi.getPosts(pageParam, 12, sort, keyword || undefined),
    getNextPageParam: (lastPage) => {
      if (lastPage.last) return undefined;
      return lastPage.number + 1;
    },
    initialPageParam: 0,
  });

  const posts = useMemo(() => {
    return data?.pages.flatMap((page) => page.content ?? []).filter(Boolean) || [];
  }, [data]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="text-center mb-10">
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-3">
          🐱 오늘의 고양이 사진들
        </h1>
        <p className="text-gray-500">귀여운 고양이들을 만나보세요 🐾</p>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-500">정렬:</span>
          <div className="flex rounded-xl border border-gray-200 overflow-hidden bg-white">
            <button
              onClick={() => setSort('latest')}
              className={`px-4 py-2 text-sm transition-colors ${
                sort === 'latest'
                  ? 'bg-primary text-white'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              ⏰ 최신순
            </button>
            <button
              onClick={() => setSort('popular')}
              className={`px-4 py-2 text-sm transition-colors ${
                sort === 'popular'
                  ? 'bg-primary text-white'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              ❤️ 인기순
            </button>
          </div>
        </div>

        {keyword && (
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-500">
              검색어: <span className="font-medium text-primary">"{keyword}"</span>
            </span>
            <button
              onClick={() => {
                setLocalKeyword('');
                window.history.pushState({}, '', '/');
                refetch();
              }}
              className="text-xs px-2 py-1 text-gray-500 bg-gray-100 rounded-lg hover:bg-gray-200"
            >
              ✕ 취소
            </button>
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white rounded-2xl overflow-hidden animate-pulse">
              <div className="aspect-square bg-gray-200" />
              <div className="p-4 space-y-3">
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-4 bg-gray-200 rounded w-1/2" />
                <div className="flex justify-between">
                  <div className="h-3 bg-gray-200 rounded w-1/3" />
                  <div className="h-3 bg-gray-200 rounded w-1/4" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : isError ? (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">😿</div>
          <p className="text-gray-600 mb-4">게시글을 불러오는데 실패했어요.</p>
          <button
            onClick={() => refetch()}
            className="px-6 py-2 bg-primary text-white rounded-full hover:bg-primary/90"
          >
            다시 시도하기
          </button>
        </div>
      ) : posts.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-8xl mb-6">🐾</div>
          <p className="text-xl text-gray-600 mb-2">아직 게시글이 없네요.</p>
          <p className="text-lg text-gray-500 mb-6">첫 고양이 사진을 올려보세요!</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>

          <InfiniteScrollTrigger
            onLoadMore={fetchNextPage}
            hasMore={!!hasNextPage}
            isLoading={isFetchingNextPage}
          />
        </>
      )}
    </div>
  );
};

export default Home;
