import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-br from-accent/30 via-white to-secondary/20">
      <div className="text-center max-w-md">
        <div className="relative mb-8">
          <div className="text-9xl font-bold text-primary/10 select-none">404</div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-8xl animate-bounce">😿</div>
          </div>
        </div>

        <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-4">
          앗! 길을 잃었어요
        </h1>
        <p className="text-gray-500 mb-8 leading-relaxed">
          고양이가 숨바꼭질을 하고 있는 것 같아요.<br />
          찾으시는 페이지가 없거나, 이동되었을 수 있어요.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/"
            className="w-full sm:w-auto px-8 py-3.5 bg-primary hover:bg-primary/90 text-white font-medium rounded-xl shadow-lg shadow-primary/30 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            🏠 홈으로 가기
          </Link>
          <button
            onClick={() => window.history.back()}
            className="w-full sm:w-auto px-8 py-3.5 bg-white hover:bg-gray-50 text-gray-700 font-medium rounded-xl border border-gray-200 shadow-sm transition-all"
          >
            ← 이전 페이지
          </button>
        </div>

        <div className="mt-12 flex justify-center space-x-4 text-4xl">
          <span className="animate-pulse" style={{ animationDelay: '0ms' }}>🐱</span>
          <span className="animate-pulse" style={{ animationDelay: '150ms' }}>🐾</span>
          <span className="animate-pulse" style={{ animationDelay: '300ms' }}>🐈</span>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
