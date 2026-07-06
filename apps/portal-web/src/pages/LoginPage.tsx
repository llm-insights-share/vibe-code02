import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { login } from '../shared/auth/session';

export function LoginPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();

  useEffect(() => {
    document.title = '登录';
  }, []);

  return (
    <main>
      <h1>登录</h1>
      <button
        type="button"
        onClick={() => {
          login();
          const returnUrl = params.get('returnUrl') ?? '/member/points';
          navigate(returnUrl);
        }}
      >
        登录
      </button>
    </main>
  );
}
