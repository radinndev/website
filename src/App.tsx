import { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Home from './components/Home';
import ToS from './components/ToS';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';

type Page = 'home' | 'tos' | 'dashboard' | 'auth';

interface User {
  id: string;
  username: string;
  email: string;
  role: string;
}

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Função para salvar a página atual no sessionStorage
  const saveCurrentPage = (page: Page) => {
    sessionStorage.setItem('currentPage', page);
    setCurrentPage(page);
  };

  // Verificar se há token válido no localStorage
  useEffect(() => {
    const verifyToken = async () => {
      const token = localStorage.getItem('token');
      const userData = localStorage.getItem('user');
      const savedPage = sessionStorage.getItem('currentPage') as Page;
      
      if (token && userData) {
        try {
          // Verificar se o token é válido no backend
          const response = await fetch('http://localhost:3001/api/auth/verify', {
            method: 'GET',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
          });

          if (response.ok) {
            const data = await response.json();
            if (data.valid) {
              const parsedUser = JSON.parse(userData);
              setUser(parsedUser);
              setIsAuthenticated(true);
              
              // Restaurar página salva ou ir para dashboard
              if (savedPage && savedPage !== 'home') {
                setCurrentPage(savedPage);
              } else {
                setCurrentPage('dashboard');
              }
            } else {
              // Token inválido, limpar localStorage
              localStorage.removeItem('token');
              localStorage.removeItem('user');
              sessionStorage.removeItem('currentPage');
            }
          } else {
            // Token inválido, limpar localStorage
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            sessionStorage.removeItem('currentPage');
          }
        } catch (error) {
          console.error('Erro ao verificar token:', error);
          // Em caso de erro de conexão, manter o usuário logado se houver dados locais
          try {
            const parsedUser = JSON.parse(userData);
            setUser(parsedUser);
            setIsAuthenticated(true);
            
            // Restaurar página salva ou ir para dashboard
            if (savedPage && savedPage !== 'home') {
              setCurrentPage(savedPage);
            } else {
              setCurrentPage('dashboard');
            }
          } catch (parseError) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            sessionStorage.removeItem('currentPage');
          }
        }
      } else {
        // Se não há token, limpar sessionStorage
        sessionStorage.removeItem('currentPage');
      }
      
      setIsLoading(false);
    };

    verifyToken();
  }, []);

  const handleLoginSuccess = (userData: User) => {
    setUser(userData);
    setIsAuthenticated(true);
    // Todos os usuários vão para a dashboard principal
    saveCurrentPage('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    sessionStorage.removeItem('currentPage');
    setUser(null);
    setIsAuthenticated(false);
    setCurrentPage('home');
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <Home />;
      case 'tos':
        return <ToS />;
      case 'dashboard':
        return isAuthenticated ? (
          <Dashboard onLogout={handleLogout} user={user} />
        ) : (
          <Auth onLoginSuccess={handleLoginSuccess} />
        );
      case 'auth':
        return <Auth onLoginSuccess={handleLoginSuccess} />;
      default:
        return <Home />;
    }
  };

  const showNavbar = !(isAuthenticated && currentPage === 'dashboard');

  // Mostrar loading enquanto verifica o token
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[rgb(18,17,21)] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[rgb(75,70,175)] mx-auto mb-4"></div>
          <p className="text-white">Verificando autenticação...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[rgb(18,17,21)]">
      {showNavbar && (
        <Navbar
          onNavigate={(page) => saveCurrentPage(page as Page)}
          currentPage={currentPage}
        />
      )}
      {renderPage()}
    </div>
  );
}

export default App;
