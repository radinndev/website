import { useState } from 'react';
import { Store } from 'lucide-react';

type AuthMode = 'login' | 'register';

interface AuthProps {
  onLoginSuccess: (user: any) => void;
}

interface User {
  id: string;
  username: string;
  email: string;
  role: string;
}

export default function Auth({ onLoginSuccess }: AuthProps) {
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [isAnimating, setIsAnimating] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Estados dos formulários
  const [loginData, setLoginData] = useState({
    username: '',
    password: ''
  });

  const [registerData, setRegisterData] = useState({
    username: '',
    email: '',
    password: ''
  });

  const API_BASE_URL = 'http://localhost:3001/api';

  const handleLogin = async () => {
    if (!loginData.username || !loginData.password) {
      setError('Por favor, preencha todos os campos');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(loginData),
      });

      const data = await response.json();

      if (response.ok) {
        // Salvar token no localStorage
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        
        onLoginSuccess(data.user);
      } else {
        setError(data.error || 'Erro ao fazer login');
      }
    } catch (error) {
      console.error('Erro ao fazer login:', error);
      setError('Erro de conexão. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!registerData.username || !registerData.email || !registerData.password) {
      setError('Por favor, preencha todos os campos');
      return;
    }

    if (registerData.password.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(registerData),
      });

      const data = await response.json();

      if (response.ok) {
        setError('');
        alert('Usuário registrado com sucesso! Faça login para continuar.');
        setAuthMode('login');
        setLoginData({
          username: registerData.username,
          password: ''
        });
        setRegisterData({ username: '', email: '', password: '' });
      } else {
        setError(data.error || 'Erro ao registrar usuário');
      }
    } catch (error) {
      console.error('Erro ao registrar usuário:', error);
      setError('Erro de conexão. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const switchMode = (mode: AuthMode) => {
    if (mode !== authMode) {
      setIsAnimating(true);
      setTimeout(() => {
        setAuthMode(mode);
        setTimeout(() => setIsAnimating(false), 50);
      }, 300);
    }
  };

  return (
    <div className="min-h-screen pt-[90px] px-6 flex items-center justify-center">
      <div className="w-full max-w-md">
        <div
          className={`bg-[rgb(21,19,24)] border border-[rgb(32,31,37)] rounded-xl p-8 transition-all duration-300 ${
            isAnimating ? 'opacity-0 translate-x-[-50px]' : 'opacity-100 translate-x-0'
          }`}
          style={{
            animation: 'slideDown 0.6s ease-out'
          }}
        >
          {/* Logo */}
          <div className="flex justify-center mb-6">
            <Store className="w-16 h-16 text-[rgb(75,70,175)]" />
          </div>

          {/* Separator */}
          <div className="h-[1px] bg-[rgb(32,31,37)] mb-8"></div>

          {authMode === 'login' ? (
            <>
              {/* Login Form */}
              <div className="space-y-4">
                {error && (
                  <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 text-red-400 text-sm">
                    {error}
                  </div>
                )}
                <div>
                  <input
                    type="text"
                    placeholder="Username"
                    value={loginData.username}
                    onChange={(e) => setLoginData({...loginData, username: e.target.value})}
                    className="w-full bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[8px] px-4 py-3 text-white text-[14px] placeholder-gray-500 focus:outline-none focus:border-[rgb(75,70,175)] transition-colors duration-300"
                  />
                </div>
                <div>
                  <input
                    type="password"
                    placeholder="Password"
                    value={loginData.password}
                    onChange={(e) => setLoginData({...loginData, password: e.target.value})}
                    className="w-full bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[8px] px-4 py-3 text-white text-[14px] placeholder-gray-500 focus:outline-none focus:border-[rgb(75,70,175)] transition-colors duration-300"
                  />
                </div>
                <button
                  onClick={handleLogin}
                  disabled={loading}
                  className="w-full bg-[rgb(75,70,175)] hover:bg-[rgb(50,46,116)] disabled:opacity-50 disabled:cursor-not-allowed text-white text-[14px] font-medium h-[48px] rounded-lg transition-colors duration-300"
                >
                  {loading ? 'Entrando...' : 'Login Now'}
                </button>
              </div>

              {/* Switch to Register */}
              <div className="mt-6 text-center">
                <p className="text-gray-400 text-sm">
                  Don't have an account?{' '}
                  <button
                    onClick={() => switchMode('register')}
                    className="text-[rgb(75,70,175)] hover:text-[rgb(50,46,116)] font-medium transition-colors duration-300"
                  >
                    Register here
                  </button>
                </p>
              </div>
            </>
          ) : (
            <>
              {/* Register Form */}
              <div className="space-y-4">
                {error && (
                  <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 text-red-400 text-sm">
                    {error}
                  </div>
                )}
                <div>
                  <input
                    type="text"
                    placeholder="Username"
                    value={registerData.username}
                    onChange={(e) => setRegisterData({...registerData, username: e.target.value})}
                    className="w-full bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[8px] px-4 py-3 text-white text-[14px] placeholder-gray-500 focus:outline-none focus:border-[rgb(75,70,175)] transition-colors duration-300"
                  />
                </div>
                <div>
                  <input
                    type="email"
                    placeholder="Email"
                    value={registerData.email}
                    onChange={(e) => setRegisterData({...registerData, email: e.target.value})}
                    className="w-full bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[8px] px-4 py-3 text-white text-[14px] placeholder-gray-500 focus:outline-none focus:border-[rgb(75,70,175)] transition-colors duration-300"
                  />
                </div>
                <div>
                  <input
                    type="password"
                    placeholder="Password"
                    value={registerData.password}
                    onChange={(e) => setRegisterData({...registerData, password: e.target.value})}
                    className="w-full bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[8px] px-4 py-3 text-white text-[14px] placeholder-gray-500 focus:outline-none focus:border-[rgb(75,70,175)] transition-colors duration-300"
                  />
                </div>
                <button
                  onClick={handleRegister}
                  disabled={loading}
                  className="w-full bg-[rgb(75,70,175)] hover:bg-[rgb(50,46,116)] disabled:opacity-50 disabled:cursor-not-allowed text-white text-[14px] font-medium h-[48px] rounded-lg transition-colors duration-300"
                >
                  {loading ? 'Registrando...' : 'Register Now'}
                </button>
              </div>

              {/* Switch to Login */}
              <div className="mt-6 text-center">
                <p className="text-gray-400 text-sm">
                  Already have an account?{' '}
                  <button
                    onClick={() => switchMode('login')}
                    className="text-[rgb(75,70,175)] hover:text-[rgb(50,46,116)] font-medium transition-colors duration-300"
                  >
                    Login here
                  </button>
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      <style>{`
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-100px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
