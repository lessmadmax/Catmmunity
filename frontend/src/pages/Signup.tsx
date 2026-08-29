import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { authApi } from '@/api';

interface ValidationState {
  email: boolean | null;
  nickname: boolean | null;
}

const Signup = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [validated, setValidated] = useState<ValidationState>({ email: null, nickname: null });
  const [checking, setChecking] = useState<{ email: boolean; nickname: boolean }>({ email: false, nickname: false });
  const [loading, setLoading] = useState(false);

  const passwordError = password.length > 0 && password.length < 6 ? '비밀번호는 6자 이상이어야 합니다.' : '';
  const confirmError = confirmPassword.length > 0 && confirmPassword !== password ? '비밀번호가 일치하지 않습니다.' : '';

  const isFormValid =
    validated.email === true &&
    validated.nickname === true &&
    password.length >= 6 &&
    confirmPassword === password;

  const checkEmail = async () => {
    if (!email.trim()) {
      toast.error('이메일을 입력해주세요.');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      toast.error('올바른 이메일 형식이 아닙니다.');
      setValidated((v) => ({ ...v, email: false }));
      return;
    }

    setChecking((c) => ({ ...c, email: true }));
    try {
      const res = await authApi.checkEmail(email.trim());
      setValidated((v) => ({ ...v, email: res.available }));
      if (res.available) {
        toast.success('사용 가능한 이메일입니다!');
      } else {
        toast.error('이미 사용 중인 이메일입니다.');
      }
    } catch (e) {
      setValidated((v) => ({ ...v, email: false }));
    } finally {
      setChecking((c) => ({ ...c, email: false }));
    }
  };

  const checkNickname = async () => {
    if (!nickname.trim()) {
      toast.error('닉네임을 입력해주세요.');
      return;
    }
    if (nickname.trim().length < 2) {
      toast.error('닉네임은 2자 이상이어야 합니다.');
      setValidated((v) => ({ ...v, nickname: false }));
      return;
    }

    setChecking((c) => ({ ...c, nickname: true }));
    try {
      const res = await authApi.checkNickname(nickname.trim());
      setValidated((v) => ({ ...v, nickname: res.available }));
      if (res.available) {
        toast.success('사용 가능한 닉네임입니다!');
      } else {
        toast.error('이미 사용 중인 닉네임입니다.');
      }
    } catch (e) {
      setValidated((v) => ({ ...v, nickname: false }));
    } finally {
      setChecking((c) => ({ ...c, nickname: false }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) return;

    setLoading(true);
    try {
      await authApi.signup({
        email: email.trim(),
        nickname: nickname.trim(),
        password,
      });
      toast.success('회원가입이 완료되었습니다! 로그인해주세요 🐱');
      navigate('/login');
    } catch (e) {
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8 bg-gradient-to-br from-accent/30 via-white to-primary/10">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-block">
            <div className="text-6xl mb-3">🐱</div>
            <h1 className="text-2xl font-bold text-primary">캣뮤니티 회원가입</h1>
          </Link>
        </div>

        <div className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">📧 이메일</label>
              <div className="flex space-x-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setValidated((v) => ({ ...v, email: null }));
                  }}
                  placeholder="cat@catmu.com"
                  className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                />
                <button
                  type="button"
                  onClick={checkEmail}
                  disabled={checking.email}
                  className={`px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                    validated.email === true
                      ? 'bg-green-500 text-white'
                      : validated.email === false
                      ? 'bg-red-400 text-white'
                      : 'bg-secondary text-white hover:bg-secondary/90'
                  } disabled:opacity-50`}
                >
                  {checking.email ? '...' : validated.email === true ? '✓ 사용가능' : validated.email === false ? '✗ 불가능' : '중복체크'}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">😺 닉네임</label>
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={nickname}
                  onChange={(e) => {
                    setNickname(e.target.value);
                    setValidated((v) => ({ ...v, nickname: null }));
                  }}
                  placeholder="고양이집사"
                  className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                />
                <button
                  type="button"
                  onClick={checkNickname}
                  disabled={checking.nickname}
                  className={`px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                    validated.nickname === true
                      ? 'bg-green-500 text-white'
                      : validated.nickname === false
                      ? 'bg-red-400 text-white'
                      : 'bg-secondary text-white hover:bg-secondary/90'
                  } disabled:opacity-50`}
                >
                  {checking.nickname ? '...' : validated.nickname === true ? '✓ 사용가능' : validated.nickname === false ? '✗ 불가능' : '중복체크'}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">🔒 비밀번호</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="6자 이상"
                  className="w-full px-4 py-2.5 pr-12 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>
              {passwordError && <p className="text-xs text-red-500 mt-1">{passwordError}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">🔒 비밀번호 확인</label>
              <input
                type={showPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="비밀번호를 다시 입력하세요"
                className={`w-full px-4 py-2.5 rounded-xl border bg-gray-50 focus:bg-white transition-all ${
                  confirmError
                    ? 'border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-200'
                    : confirmPassword
                    ? 'border-green-300 focus:border-green-500 focus:ring-2 focus:ring-green-200'
                    : 'border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20'
                }`}
              />
              {confirmError && <p className="text-xs text-red-500 mt-1">{confirmError}</p>}
              {!confirmError && confirmPassword && password === confirmPassword && (
                <p className="text-xs text-green-600 mt-1">✓ 비밀번호가 일치합니다.</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading || !isFormValid}
              className="w-full py-3.5 bg-primary hover:bg-primary/90 text-white font-medium rounded-xl shadow-lg shadow-primary/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-[1.02] active:scale-[0.98] mt-6"
            >
              {loading ? (
                <span className="flex items-center justify-center space-x-2">
                  <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>가입 중...</span>
                </span>
              ) : (
                '🐾 회원가입 완료'
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-gray-100 text-center">
            <p className="text-gray-500">
              이미 계정이 있으신가요?
              <Link to="/login" className="ml-2 text-primary font-medium hover:underline">
                로그인하기
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
