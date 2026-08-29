import { useState, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { userApi } from '@/api';
import { useAuthStore } from '@/store/authStore';
import PostCard from '@/components/PostCard';
import InfiniteScrollTrigger from '@/components/InfiniteScrollTrigger';

type TabType = 'posts' | 'likes';

const MyPage = () => {
  const { user, setUser } = useAuthStore();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [tab, setTab] = useState<TabType>('posts');
  const [editMode, setEditMode] = useState(false);
  const [newNickname, setNewNickname] = useState('');
  const [updating, setUpdating] = useState(false);
  const [postsPage, setPostsPage] = useState(0);
  const [likesPage, setLikesPage] = useState(0);
  const [posts, setPosts] = useState<any[]>([]);
  const [likes, setLikes] = useState<any[]>([]);
  const [postsHasMore, setPostsHasMore] = useState(true);
  const [likesHasMore, setLikesHasMore] = useState(true);
  const [postsLoading, setPostsLoading] = useState(false);
  const [likesLoading, setLikesLoading] = useState(false);

  const loadPosts = async (page: number, reset = false) => {
    setPostsLoading(true);
    try {
      const res = await userApi.getMyPosts(page, 6);
      if (reset) {
        setPosts(res.content);
      } else {
        setPosts((prev) => [...prev, ...res.content]);
      }
      setPostsHasMore(!res.last);
    } catch (e) {
    } finally {
      setPostsLoading(false);
    }
  };

  const loadLikes = async (page: number, reset = false) => {
    setLikesLoading(true);
    try {
      const res = await userApi.getMyLikes(page, 6);
      if (reset) {
        setLikes(res.content);
      } else {
        setLikes((prev) => [...prev, ...res.content]);
      }
      setLikesHasMore(!res.last);
    } catch (e) {
    } finally {
      setLikesLoading(false);
    }
  };

  useQuery({
    queryKey: ['my-posts-init', tab],
    queryFn: () => {
      if (tab === 'posts' && posts.length === 0) {
        loadPosts(0, true);
      }
      if (tab === 'likes' && likes.length === 0) {
        loadLikes(0, true);
      }
      return null;
    },
    enabled: true,
  });

  const handleTabChange = (newTab: TabType) => {
    setTab(newTab);
  };

  const handleLoadMore = () => {
    if (tab === 'posts' && postsHasMore && !postsLoading) {
      const nextPage = postsPage + 1;
      setPostsPage(nextPage);
      loadPosts(nextPage);
    }
    if (tab === 'likes' && likesHasMore && !likesLoading) {
      const nextPage = likesPage + 1;
      setLikesPage(nextPage);
      loadLikes(nextPage);
    }
  };

  const startEdit = () => {
    setNewNickname(user?.nickname || '');
    setEditMode(true);
  };

  const handleNicknameUpdate = async () => {
    if (!newNickname.trim() || newNickname === user?.nickname) {
      setEditMode(false);
      return;
    }
    if (newNickname.trim().length < 2) {
      toast.error('닉네임은 2자 이상이어야 합니다.');
      return;
    }
    setUpdating(true);
    try {
      const formData = new FormData();
      formData.append('nickname', newNickname.trim());
      const updated = await userApi.updateMe(formData);
      setUser(updated);
      useAuthStore.getState().setUser(updated);
      toast.success('닉네임이 변경되었습니다!');
      setEditMode(false);
    } catch (e) {
    } finally {
      setUpdating(false);
    }
  };

  const handleProfileImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('이미지 파일만 업로드 가능합니다.');
      return;
    }
    setUpdating(true);
    try {
      const formData = new FormData();
      formData.append('profileImg', file);
      const updated = await userApi.updateMe(formData);
      setUser(updated);
      useAuthStore.getState().setUser(updated);
      queryClient.invalidateQueries();
      toast.success('프로필 사진이 변경되었습니다!');
    } catch (e) {
    } finally {
      setUpdating(false);
    }
  };

  const currentPosts = (tab === 'posts' ? posts : likes).filter(Boolean);
  const hasMore = tab === 'posts' ? postsHasMore : likesHasMore;
  const loading = tab === 'posts' ? postsLoading : likesLoading;

  const profileImgSrc = user?.profileImg
    ? (user.profileImg.startsWith('/') ? user.profileImg : `/images/${user.profileImg}`)
    : null;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 sm:p-8 mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center gap-6">
          <div className="relative flex-shrink-0 mx-auto sm:mx-0">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="group relative w-28 h-28 rounded-full overflow-hidden border-4 border-accent shadow-lg flex items-center justify-center bg-accent/20"
              disabled={updating}
            >
              {profileImgSrc ? (
                <img src={profileImgSrc} alt={user?.nickname} className="w-full h-full object-cover" />
              ) : (
                <span className="text-5xl">😺</span>
              )}
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="text-white text-xs font-medium">📷 변경</span>
              </div>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleProfileImageChange}
              className="hidden"
            />
          </div>

          <div className="flex-1 text-center sm:text-left">
            {editMode ? (
              <div className="space-y-3 max-w-xs mx-auto sm:mx-0">
                <input
                  type="text"
                  value={newNickname}
                  onChange={(e) => setNewNickname(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
                <div className="flex justify-center sm:justify-start space-x-2">
                  <button
                    onClick={handleNicknameUpdate}
                    disabled={updating}
                    className="px-4 py-2 bg-primary text-white rounded-xl text-sm hover:bg-primary/90 disabled:opacity-50"
                  >
                    {updating ? '...' : '저장'}
                  </button>
                  <button
                    onClick={() => setEditMode(false)}
                    className="px-4 py-2 bg-gray-100 text-gray-600 rounded-xl text-sm hover:bg-gray-200"
                  >
                    취소
                  </button>
                </div>
              </div>
            ) : (
              <>
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-1">
                  {user?.nickname}
                  <button onClick={startEdit} className="ml-2 text-lg text-gray-400 hover:text-primary">
                    ✏️
                  </button>
                </h1>
                <p className="text-gray-500 mb-2">{user?.email}</p>
                <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-accent/30 text-gray-700">
                  {user?.role === 'ADMIN' ? '🛡️ 관리자' : '😺 일반 사용자'}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="flex border-b border-gray-100">
          <button
            onClick={() => handleTabChange('posts')}
            className={`flex-1 px-6 py-4 font-medium transition-colors relative ${
              tab === 'posts' ? 'text-primary' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <span className="mr-2">📝</span>내가 쓴 글
            {tab === 'posts' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-primary rounded-t" />}
          </button>
          <button
            onClick={() => handleTabChange('likes')}
            className={`flex-1 px-6 py-4 font-medium transition-colors relative ${
              tab === 'likes' ? 'text-primary' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <span className="mr-2">❤️</span>좋아요한 글
            {tab === 'likes' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-primary rounded-t" />}
          </button>
        </div>

        <div className="p-6">
          {currentPosts.length === 0 && !loading ? (
            <div className="text-center py-16">
              <div className="text-7xl mb-4">🐾</div>
              <p className="text-lg text-gray-500">
                {tab === 'posts' ? '아직 쓴 글이 없어요. 첫 글을 써보세요!' : '아직 좋아요한 글이 없어요.'}
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {currentPosts.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>

              <InfiniteScrollTrigger
                onLoadMore={handleLoadMore}
                hasMore={hasMore}
                isLoading={loading}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyPage;
