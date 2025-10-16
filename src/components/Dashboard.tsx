import { useState, useEffect } from 'react';
import { UsersRound, Key, Box, Code, Activity, UserPlus, Calendar, Copy, Lock, CheckCircle } from 'lucide-react';
import UserActionModal from './UserActionModal';
import SubscriptionActionModal from './SubscriptionActionModal';
import ProductActionModal from './ProductActionModal';
import Settings from './Settings';

type DashboardTab = 'dashboard' | 'users' | 'subscriptions' | 'products' | 'settings';

interface User {
  _id: string;
  userId: string;
  username: string;
  role: string;
  product: string;
  expiry: string;
  createdAt: string;
}

interface License {
  _id: string;
  key: string;
  product: string;
  role: string;
  isUsed: boolean;
  expiry: string;
  createdAt: string;
}

interface Product {
  _id: string;
  name: string;
  version: string;
  isEnabled: boolean;
  imageUrl?: string;
  createdAt: string;
}

interface DashboardStats {
  totalUsers: number;
  totalLicenses: number;
  totalProducts: number;
  activeLicenses: number;
  apiVersion: string;
}

interface User {
  id: string;
  username: string;
  email: string;
  role: string;
}

interface DashboardProps {
  onLogout?: () => void;
  user?: any;
}

const API_BASE_URL = 'http://localhost:3001/api';

export default function Dashboard({ onLogout, user }: DashboardProps = {}) {
  const [activeTab, setActiveTab] = useState<DashboardTab>('dashboard');
  const [sectionLoading, setSectionLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLicenseModalOpen, setIsLicenseModalOpen] = useState(false);
  const [isActionModalOpen, setIsActionModalOpen] = useState(false);
  const [isSubscriptionModalOpen, setIsSubscriptionModalOpen] = useState(false);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [isProductActionModalOpen, setIsProductActionModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [selectedSubscription, setSelectedSubscription] = useState<License | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [licenses, setLicenses] = useState<License[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [dashboardStats, setDashboardStats] = useState<DashboardStats>({
    totalUsers: 0,
    totalLicenses: 0,
    totalProducts: 0,
    activeLicenses: 0,
    apiVersion: '1.0.0'
  });
  const [loading, setLoading] = useState(true);
  
  // Função para trocar de seção com loading
  const handleTabChange = async (newTab: DashboardTab) => {
    if (newTab === activeTab) return;
    
    // Muda a tab IMEDIATAMENTE
    setActiveTab(newTab);
    setSectionLoading(true);
    
    // Simular loading de 500ms
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Loading termina
    setSectionLoading(false);
  };
  
  const [formData, setFormData] = useState({
    user_id: '',
    username: '',
    product: '',
    expiry: '',
    role: 'User'
  });
  const [licenseFormData, setLicenseFormData] = useState({
    product: '',
    expiry: '',
    quantity: '1',
    role: 'User'
  });
  const [productFormData, setProductFormData] = useState({
    name: '',
    version: '1.0.0',
    logo: undefined as string | undefined
  });
  const isAdmin = true;

  // Funções para buscar dados da API
  const fetchUsers = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/users`);
      const data = await response.json();
      setUsers(data);
    } catch (error) {
      console.error('Erro ao buscar usuários:', error);
    }
  };

  const fetchLicenses = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/licenses`);
      const data = await response.json();
      setLicenses(data);
    } catch (error) {
      console.error('Erro ao buscar licenças:', error);
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/products`);
      const data = await response.json();
      setProducts(data);
    } catch (error) {
      console.error('Erro ao buscar produtos:', error);
    }
  };

  const fetchDashboardStats = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard/cards`);
      const data = await response.json();
      setDashboardStats(data);
    } catch (error) {
      console.error('Erro ao buscar estatísticas:', error);
    }
  };

  const loadAllData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchUsers(),
        fetchLicenses(),
        fetchProducts(),
        fetchDashboardStats()
      ]);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const menuItems = [
    { id: 'dashboard' as DashboardTab, icon: 'fa-chart-simple', label: 'Dashboard' },
    { id: 'users' as DashboardTab, icon: 'fa-users', label: 'Users' },
    { id: 'subscriptions' as DashboardTab, icon: 'fa-star', label: 'Subscriptions' },
    { id: 'products' as DashboardTab, icon: 'fa-basket-shopping', label: 'Products' },
    { id: 'settings' as DashboardTab, icon: 'fa-gear', label: 'Settings' }
  ];

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleCloseLicenseModal = () => {
    setIsLicenseModalOpen(false);
  };

  const handleGenerateLicense = async () => {
    if (!licenseFormData.product || !licenseFormData.expiry) {
      alert('Por favor, preencha todos os campos');
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/licenses/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          product: licenseFormData.product,
          expiry: licenseFormData.expiry,
          quantity: parseInt(licenseFormData.quantity) || 1,
          role: licenseFormData.role,
          createdBy: {
            _id: 'admin',
            username: 'Admin'
          }
        }),
      });

      if (response.ok) {
        await fetchLicenses();
        await fetchDashboardStats();
        setLicenseFormData({
          product: '',
          expiry: '',
          quantity: '1',
          role: 'User'
        });
        setIsLicenseModalOpen(false);
        alert('Licenças geradas com sucesso!');
      } else {
        const error = await response.json();
        alert(`Erro: ${error.error}`);
      }
    } catch (error) {
      console.error('Erro ao gerar licenças:', error);
      alert('Erro ao gerar licenças');
    }
  };

  const handleCreateUser = async () => {
    if (!formData.user_id || !formData.username || !formData.product || !formData.expiry) {
      alert('Por favor, preencha todos os campos');
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/users`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: formData.user_id,
          username: formData.username,
          product: formData.product,
          expiry: formData.expiry,
          role: formData.role,
          createdBy: {
            _id: 'admin',
            username: 'Admin'
          }
        }),
      });

      if (response.ok) {
        await fetchUsers();
        await fetchDashboardStats();
        setFormData({
          user_id: '',
          username: '',
          product: '',
          expiry: '',
          role: 'User'
        });
        setIsModalOpen(false);
        alert('Usuário criado com sucesso!');
      } else {
        const error = await response.json();
        alert(`Erro: ${error.error}`);
      }
    } catch (error) {
      console.error('Erro ao criar usuário:', error);
      alert('Erro ao criar usuário');
    }
  };

  const handleEditUser = async (userId: string, loginExtension: string, newRole: string) => {
    try {
      // Buscar o usuário atual
      const currentUser = users.find(u => u._id === userId);
      if (!currentUser) {
        alert('Usuário não encontrado');
        return;
      }

      let newExpiry = currentUser.expiry;
      
      // Se há extensão de tempo, calcular nova data
      if (loginExtension) {
        const match = loginExtension.match(/(\d+)/);
        if (match) {
          const extensionDays = parseInt(match[1]);
          const currentDate = new Date(currentUser.expiry);
          currentDate.setDate(currentDate.getDate() + extensionDays);
          newExpiry = currentDate.toISOString();
        }
      }

      const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          role: newRole,
          expiry: newExpiry
        }),
      });

      if (response.ok) {
        await fetchUsers();
        await fetchDashboardStats();
        alert('Usuário atualizado com sucesso!');
      } else {
        const error = await response.json();
        alert(`Erro: ${error.error}`);
      }
    } catch (error) {
      console.error('Erro ao atualizar usuário:', error);
      alert('Erro ao atualizar usuário');
    }
  };

  const handleResetHWID = async (userId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/users/${userId}/reset-hwid`, {
        method: 'PATCH',
      });

      if (response.ok) {
        await fetchUsers();
        alert('HWID resetado com sucesso!');
      } else {
        const error = await response.json();
        alert(`Erro: ${error.error}`);
      }
    } catch (error) {
      console.error('Erro ao resetar HWID:', error);
      alert('Erro ao resetar HWID');
    }
  };

  const handleDeleteUser = async (userId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        await fetchUsers();
        await fetchDashboardStats();
        alert('Usuário excluído com sucesso!');
      } else {
        const error = await response.json();
        alert(`Erro: ${error.error}`);
      }
    } catch (error) {
      console.error('Erro ao excluir usuário:', error);
      alert('Erro ao excluir usuário');
    }
  };

  const handleUserClick = (user: User) => {
    setSelectedUser(user);
    setIsActionModalOpen(true);
  };

  const handleSubscriptionClick = (license: License) => {
    setSelectedSubscription(license);
    setIsSubscriptionModalOpen(true);
  };

  const handleEditSubscription = async (licenseId: string, timeExtension: string, newRole: string) => {
    try {
      // Buscar a licença atual
      const currentLicense = licenses.find(l => l._id === licenseId);
      if (!currentLicense) {
        alert('Licença não encontrada');
        return;
      }

      let newExpiry = currentLicense.expiry;
      
      // Se há extensão de tempo, calcular nova data
      if (timeExtension) {
        const match = timeExtension.match(/(\d+)/);
        if (match) {
          const extensionDays = parseInt(match[1]);
          const currentDate = new Date(currentLicense.expiry);
          currentDate.setDate(currentDate.getDate() + extensionDays);
          newExpiry = currentDate.toISOString();
        }
      }

      const response = await fetch(`${API_BASE_URL}/licenses/${licenseId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          role: newRole,
          expiry: newExpiry
        }),
      });

      if (response.ok) {
        await fetchLicenses();
        await fetchDashboardStats();
        alert('Licença atualizada com sucesso!');
      } else {
        const error = await response.json();
        alert(`Erro: ${error.error}`);
      }
    } catch (error) {
      console.error('Erro ao atualizar licença:', error);
      alert('Erro ao atualizar licença');
    }
  };

  const handleDeleteSubscription = async (licenseId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/licenses/${licenseId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        await fetchLicenses();
        await fetchDashboardStats();
        alert('Licença excluída com sucesso!');
      } else {
        const error = await response.json();
        alert(`Erro: ${error.error}`);
      }
    } catch (error) {
      console.error('Erro ao excluir licença:', error);
      alert('Erro ao excluir licença');
    }
  };

  const handleProductClick = (product: Product) => {
    setSelectedProduct(product);
    setIsProductActionModalOpen(true);
  };

  const handleEditProduct = async (productId: string, newName: string, newVersion: string, newStatus: string, newLogo?: string) => {
    try {
      const currentProduct = products.find(p => p._id === productId);
      if (!currentProduct) {
        alert('Produto não encontrado');
        return;
      }

      // Verificar se houve mudanças reais
      const nameChanged = newName !== currentProduct.name;
      const versionChanged = newVersion !== currentProduct.version;
      const statusChanged = newStatus !== (currentProduct.isEnabled ? 'Ativo' : 'Inativo');
      const hasImage = newLogo !== undefined;

      // Se apenas o status mudou, usar a rota de toggle
      if (!nameChanged && !versionChanged && !hasImage && statusChanged) {
        const response = await fetch(`${API_BASE_URL}/products/${productId}/toggle`, {
          method: 'PATCH',
        });

        if (response.ok) {
          await fetchProducts();
          await fetchDashboardStats();
          alert('Status do produto atualizado com sucesso!');
        } else {
          const error = await response.json();
          alert(`Erro: ${error.error}`);
        }
      } else {
        // Se nome, versão ou imagem mudaram, usar a rota de atualização completa
        const isEnabled = newStatus === 'Ativo';
        
        const response = await fetch(`${API_BASE_URL}/products/${productId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: newName,
            version: newVersion,
            isEnabled: isEnabled,
            imageUrl: newLogo
          }),
        });

        if (response.ok) {
          await fetchProducts();
          await fetchDashboardStats();
          alert('Produto atualizado com sucesso!');
        } else {
          const error = await response.json();
          alert(`Erro: ${error.error}`);
        }
      }
    } catch (error) {
      console.error('Erro ao atualizar produto:', error);
      alert('Erro ao atualizar produto');
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/products/${productId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        await fetchProducts();
        await fetchDashboardStats();
        alert('Produto excluído com sucesso!');
      } else {
        const error = await response.json();
        alert(`Erro: ${error.error}`);
      }
    } catch (error) {
      console.error('Erro ao excluir produto:', error);
      alert('Erro ao excluir produto');
    }
  };

  const handleCreateProduct = async () => {
    if (!productFormData.name) {
      alert('Por favor, digite o nome do produto');
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/products`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: productFormData.name,
          version: productFormData.version,
          imageUrl: productFormData.logo,
        }),
      });

      if (response.ok) {
        await fetchProducts();
        await fetchDashboardStats();
        setProductFormData({
          name: '',
          version: '1.0.0',
          logo: undefined
        });
        setIsProductModalOpen(false);
        alert('Produto criado com sucesso!');
      } else {
        const error = await response.json();
        alert(`Erro: ${error.error}`);
      }
    } catch (error) {
      console.error('Erro ao criar produto:', error);
      alert('Erro ao criar produto');
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const renderUsersContent = () => {

    return (
      <div className="space-y-6">
        {/* Breadcrumb */}
        <div className="text-[rgb(128,128,128)] text-sm mb-4">Admin / Users</div>

        {/* Header Card */}
        <div className="bg-[rgb(21,19,24)] border border-[rgb(32,31,37)] rounded-[12px] p-8" style={{ height: '115px' }}>
          <div className="flex items-center justify-between h-full">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">
                Welcome back, <span className="text-[rgb(75,70,175)]">{user?.username || 'Admin'}</span>
              </h1>
              <p className="text-[rgb(128,128,128)]">
                Here you can create or make changes to <span className="text-[rgb(75,70,175)]">users</span>
              </p>
            </div>
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 bg-[rgb(75,70,175)] hover:bg-[rgb(85,80,185)] text-white px-6 py-3 rounded-[14px] transition-colors duration-200"
            >
              <span className="font-medium text-[14px]">Create new user</span>
            </button>
          </div>
        </div>

        {/* Users Card */}
        <div className="bg-[rgb(21,19,24)] border border-[rgb(32,31,37)] rounded-[12px] p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-[rgb(75,70,175)]/10 rounded-lg">
              <UsersRound className="w-6 h-6 text-[rgb(75,70,175)]" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Users</h2>
              <p className="text-sm text-[rgb(128,128,128)]">Users and permissions</p>
            </div>
          </div>

          {/* User List */}
          <div className="space-y-4">
            {loading ? (
              <div className="text-center py-8 text-gray-400">Carregando usuários...</div>
            ) : users.length === 0 ? (
              <div className="text-center py-8 text-gray-400">Nenhum usuário encontrado. Crie seu primeiro usuário!</div>
            ) : (
              users.map((user) => {
                const roleColor = user.role === 'Owner' ? 'bg-red-500/20 text-red-400' : user.role === 'Dev' ? 'bg-blue-500/20 text-blue-400' : 'bg-green-500/20 text-green-400';
                const expiryDate = new Date(user.expiry);
                const now = new Date();
                const daysLeft = Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
                const expiresIn = daysLeft > 365 ? 'Permanente' : `${daysLeft} dias`;

                return (
                  <button
                    key={user._id}
                    onClick={() => handleUserClick(user)}
                    className="w-full border border-[rgb(32,31,37)] rounded-[12px] p-6 flex items-center justify-between relative group transition-all duration-300 hover:bg-[rgb(18,17,21)]"
                    style={{ height: '85px' }}
                  >
                    <div className="flex items-center gap-4 relative z-10 transition-all duration-300 group-hover:blur-sm">
                      <div className="p-3 bg-[rgb(32,31,37)] rounded-lg">
                        <UsersRound className="w-6 h-6 text-gray-400" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-white font-semibold text-lg">{user.username}</span>
                          <span className={`${roleColor} text-xs px-2 py-1 rounded font-medium flex items-center gap-1`}>
                            {user.role === 'Owner' && <Lock className="w-3 h-3" />}
                            {user.role}
                          </span>
                          <button
                            className="text-gray-500 hover:text-white transition-colors"
                            onClick={(e) => {
                              e.stopPropagation();
                              copyToClipboard(user.userId);
                            }}
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-400">
                          <span>ID: {user.userId}</span>
                          <span>•</span>
                          <span>{user.product}</span>
                          <span>•</span>
                          <div className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            <span>Expira em {expiresIn}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20">
                      <span className="text-white font-semibold text-[14px]">View Actions</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderSubscriptionsContent = () => {
    return (
      <div className="space-y-6">
        {/* Breadcrumb */}
        <div className="text-[rgb(128,128,128)] text-sm mb-4">Admin / Subscriptions</div>

        {/* Header Card */}
        <div className="bg-[rgb(21,19,24)] border border-[rgb(32,31,37)] rounded-[12px] p-8" style={{ height: '115px' }}>
          <div className="flex items-center justify-between h-full">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">
                Welcome back, <span className="text-[rgb(75,70,175)]">{user?.username || 'Admin'}</span>
              </h1>
              <p className="text-[rgb(128,128,128)]">
                Here you can view and manage <span className="text-[rgb(75,70,175)]">subscriptions</span>
              </p>
            </div>
            <button
              onClick={() => setIsLicenseModalOpen(true)}
              className="flex items-center gap-2 bg-[rgb(75,70,175)] hover:bg-[rgb(85,80,185)] text-white px-6 py-3 rounded-[14px] transition-colors duration-200"
            >
              <span className="font-medium text-[14px]">Generate license keys</span>
            </button>
          </div>
        </div>

        {/* Subscriptions Card */}
        <div className="bg-[rgb(21,19,24)] border border-[rgb(32,31,37)] rounded-[12px] p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-[rgb(75,70,175)]/10 rounded-lg flex items-center justify-center">
              <i className="fa-solid fa-star text-[rgb(75,70,175)] w-6 h-6 flex items-center justify-center"></i>
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Subscriptions</h2>
              <p className="text-sm text-[rgb(128,128,128)]">Active subscriptions and licenses</p>
            </div>
          </div>

          {/* Subscription List */}
          <div className="space-y-4">
            {loading ? (
              <div className="text-center py-8 text-gray-400">Carregando licenças...</div>
            ) : licenses.length === 0 ? (
              <div className="text-center py-8 text-gray-400">Nenhuma licença encontrada.</div>
            ) : (
              licenses.map((license) => {
                const statusColor = !license.isUsed ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400';
                const roleColor = license.role === 'Owner' ? 'bg-red-500/20 text-red-400' : license.role === 'Dev' ? 'bg-blue-500/20 text-blue-400' : 'bg-green-500/20 text-green-400';
                const statusText = !license.isUsed ? 'Unused' : 'Used';
                const expiryDate = new Date(license.expiry);
                const now = new Date();
                const daysLeft = Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
                const expiresIn = daysLeft > 365 ? 'Permanente' : `${daysLeft} dias`;

                return (
                  <button
                    key={license._id}
                    onClick={() => handleSubscriptionClick(license)}
                    className="w-full border border-[rgb(32,31,37)] rounded-[12px] p-6 flex items-center justify-between relative group transition-all duration-300 hover:bg-[rgb(18,17,21)]"
                    style={{ height: '85px' }}
                  >
                    <div className="flex items-center gap-4 relative z-10 transition-all duration-300 group-hover:blur-sm">
                      <div className="p-2 bg-[rgb(32,31,37)] rounded-lg">
                        <Key className="w-5 h-5 text-gray-400" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-white font-semibold text-[15px]">{license.key}</span>
                          <span className={`${statusColor} text-[11px] px-2 py-0.5 rounded font-medium`}>
                            {statusText}
                          </span>
                          <button
                            className="text-gray-500 hover:text-white transition-colors"
                            onClick={(e) => {
                              e.stopPropagation();
                              copyToClipboard(license.key);
                            }}
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="flex items-center gap-3 text-[13px] text-gray-400">
                          <span className="text-[rgb(128,128,128)]">{license.product}-External</span>
                          <span>•</span>
                          <span className={`${roleColor} text-[11px] px-2 py-0.5 rounded font-medium flex items-center gap-1`}>
                            {license.role === 'Owner' && <Lock className="w-3 h-3" />}
                            {license.role}
                          </span>
                          <span>•</span>
                          <div className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" />
                            <span>Expira em {expiresIn}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20">
                      <span className="text-white font-semibold text-[14px]">View Actions</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderProductsContent = () => {
    return (
      <div className="space-y-6">
        {/* Breadcrumb */}
        <div className="text-[rgb(128,128,128)] text-sm mb-4">Admin / Products</div>

        {/* Header Card */}
        <div className="bg-[rgb(21,19,24)] border border-[rgb(32,31,37)] rounded-[12px] p-8" style={{ height: '115px' }}>
          <div className="flex items-center justify-between h-full">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">
                Welcome back, <span className="text-[rgb(75,70,175)]">{user?.username || 'Admin'}</span>
              </h1>
              <p className="text-[rgb(128,128,128)]">
                Here you can create or make changes to <span className="text-[rgb(75,70,175)]">products</span>
              </p>
            </div>
            <button
              onClick={() => setIsProductModalOpen(true)}
              className="flex items-center gap-2 bg-[rgb(75,70,175)] hover:bg-[rgb(85,80,185)] text-white px-6 py-3 rounded-[14px] transition-colors duration-200"
            >
              <span className="font-medium text-[14px]">Create new product</span>
            </button>
          </div>
        </div>

        {/* Products Card */}
        <div className="bg-[rgb(21,19,24)] border border-[rgb(32,31,37)] rounded-[12px] p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-[rgb(75,70,175)]/10 rounded-lg">
              <Box className="w-6 h-6 text-[rgb(75,70,175)]" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Products</h2>
              <p className="text-sm text-[rgb(128,128,128)]">Products and sub-products</p>
            </div>
          </div>

          {/* Product List */}
          <div className="space-y-4">
            {loading ? (
              <div className="text-center py-8 text-gray-400">Carregando produtos...</div>
            ) : products.length === 0 ? (
              <div className="text-center py-8 text-gray-400">Nenhum produto encontrado. Crie seu primeiro produto!</div>
            ) : (
              products.map((product) => {
                const statusColor = product.isEnabled ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400';
                const statusText = product.isEnabled ? 'Ativo' : 'Inativo';

                return (
                  <button
                    key={product._id}
                    onClick={() => handleProductClick(product)}
                    className="w-full border border-[rgb(32,31,37)] rounded-[12px] p-6 flex items-center justify-between relative group transition-all duration-300 hover:bg-[rgb(18,17,21)]"
                    style={{ height: '85px' }}
                  >
                    <div className="flex items-center gap-4 relative z-10 transition-all duration-300 group-hover:blur-sm">
                      <div className="w-14 h-14 bg-transparent rounded-lg flex items-center justify-center overflow-hidden">
                        {product.imageUrl ? (
                          <img src={product.imageUrl} alt={product.name} className="w-full h-full object-contain" />
                        ) : (
                          <Box className="w-6 h-6 text-gray-400" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-white font-semibold text-lg">{product.name}</span>
                          <span className="text-gray-500 text-[13px]">{product.version}</span>
                          <span className={`${statusColor} text-[11px] px-2 py-0.5 rounded font-medium flex items-center gap-1`}>
                            {product.isEnabled && <CheckCircle className="w-3 h-3" />}
                            {statusText}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-400">
                          <span>Status: {statusText}</span>
                        </div>
                      </div>
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20">
                      <span className="text-white font-semibold text-[14px]">View Actions</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderDashboardContent = () => {
    return (
      <div className="space-y-6">
        {/* Breadcrumb */}
        <div className="text-[rgb(128,128,128)] text-sm mb-4">Admin / Dashboard</div>

        {/* Header Card */}
        <div className="bg-[rgb(21,19,24)] border border-[rgb(32,31,37)] rounded-[12px] p-8" style={{ height: '115px' }}>
          <div className="flex items-center justify-between h-full">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">
                Welcome back, <span className="text-[rgb(75,70,175)]">{user?.username || 'Admin'}</span>
              </h1>
              <p className="text-[rgb(128,128,128)]">
                Here you can view system statistics and <span className="text-[rgb(75,70,175)]">overview</span>
              </p>
            </div>
            <div className="flex items-center gap-2 text-green-500">
              <Activity className="w-4 h-4" />
              <span className="text-sm font-medium">System Online</span>
            </div>
          </div>
        </div>

        {/* Stats Grid Top */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-[rgb(21,19,24)] border border-[rgb(32,31,37)] rounded-[12px] p-6 transition-transform duration-300 hover:scale-105 cursor-pointer">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-indigo-500/10 rounded-lg">
                <UsersRound className="w-6 h-6 text-indigo-400" />
              </div>
              <div className="text-right">
                <div className="text-4xl font-bold text-white">{dashboardStats.totalUsers}</div>
                <div className="text-sm text-gray-400 mt-1">Total Users</div>
              </div>
            </div>
            <div className="text-sm text-[rgb(128,128,128)]">Active users in the system</div>
          </div>

          <div className="bg-[rgb(21,19,24)] border border-[rgb(32,31,37)] rounded-[12px] p-6 transition-transform duration-300 hover:scale-105 cursor-pointer">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-green-500/10 rounded-lg">
                <Key className="w-6 h-6 text-green-400" />
              </div>
              <div className="text-right">
                <div className="text-4xl font-bold text-white">{dashboardStats.totalLicenses}</div>
                <div className="text-sm text-gray-400 mt-1">License Keys</div>
              </div>
            </div>
            <div className="text-sm text-[rgb(128,128,128)]">Generated license keys</div>
          </div>

          <div className="bg-[rgb(21,19,24)] border border-[rgb(32,31,37)] rounded-[12px] p-6 transition-transform duration-300 hover:scale-105 cursor-pointer">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-red-500/10 rounded-lg">
                <Box className="w-6 h-6 text-red-400" />
              </div>
              <div className="text-right">
                <div className="text-4xl font-bold text-white">{dashboardStats.totalProducts}</div>
                <div className="text-sm text-gray-400 mt-1">Products</div>
              </div>
            </div>
            <div className="text-sm text-[rgb(128,128,128)]">Available products</div>
          </div>

          <div className="bg-[rgb(21,19,24)] border border-[rgb(32,31,37)] rounded-[12px] p-6 transition-transform duration-300 hover:scale-105 cursor-pointer">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-blue-500/10 rounded-lg">
                <Code className="w-6 h-6 text-blue-400" />
              </div>
              <div className="text-right">
                <div className="text-4xl font-bold text-white">{dashboardStats.apiVersion}</div>
                <div className="text-sm text-gray-400 mt-1">API Version</div>
              </div>
            </div>
            <div className="text-sm text-[rgb(128,128,128)]">Current API version</div>
          </div>
        </div>

        {/* System Overview Card */}
        <div className="bg-[rgb(21,19,24)] border border-[rgb(32,31,37)] rounded-[12px] p-8">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-3 bg-indigo-500/10 rounded-lg">
              <Activity className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">System Overview</h2>
              <p className="text-sm text-[rgb(128,128,128)]">Real-time system statistics and performance metrics</p>
            </div>
          </div>

          {/* Stats inside System Overview - Inner Card */}
          <div className="mb-6">
            <div className="flex flex-wrap gap-4 justify-center">
              <div className="bg-[rgb(18,17,21)] rounded-[12px] flex flex-col items-center justify-center" style={{ width: '500px', height: '100px' }}>
                <div className="text-3xl font-bold text-white mb-1">{dashboardStats.totalUsers}</div>
                <div className="text-sm text-gray-400">Total Users</div>
              </div>
              <div className="bg-[rgb(18,17,21)] rounded-[12px] flex flex-col items-center justify-center" style={{ width: '500px', height: '100px' }}>
                <div className="text-3xl font-bold text-white mb-1">{dashboardStats.activeLicenses}</div>
                <div className="text-sm text-gray-400">Active Licenses</div>
              </div>
              <div className="bg-[rgb(18,17,21)] rounded-[12px] flex flex-col items-center justify-center" style={{ width: '500px', height: '100px' }}>
                <div className="text-3xl font-bold text-white mb-1">{dashboardStats.totalProducts}</div>
                <div className="text-sm text-gray-400">Products Available</div>
              </div>
            </div>
          </div>

          {/* API Status */}
          <div className="bg-[rgb(18,17,21)] rounded-[12px] p-4 flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold text-white mb-1">API Status</div>
              <div className="text-xs text-gray-500">Version 1.0.0 - All systems operational</div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-green-500 font-medium">Online</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex">
      {/* User Action Modal */}
      {isActionModalOpen && selectedUser && (
        <UserActionModal
          user={selectedUser}
          onClose={() => setIsActionModalOpen(false)}
          onEdit={handleEditUser}
          onResetHWID={handleResetHWID}
          onDelete={handleDeleteUser}
        />
      )}

      {/* Subscription Action Modal */}
      {isSubscriptionModalOpen && selectedSubscription && (
        <SubscriptionActionModal
          subscription={selectedSubscription}
          onClose={() => setIsSubscriptionModalOpen(false)}
          onEdit={handleEditSubscription}
          onDelete={handleDeleteSubscription}
        />
      )}

      {/* Product Action Modal */}
      {isProductActionModalOpen && selectedProduct && (
        <ProductActionModal
          product={selectedProduct}
          onClose={() => setIsProductActionModalOpen(false)}
          onEdit={handleEditProduct}
          onDelete={handleDeleteProduct}
        />
      )}

      {/* Generate License Keys Modal */}
      {isLicenseModalOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn"
        >
          <div
            className="bg-[rgb(21,19,24)] border border-[rgb(32,31,37)] rounded-[14px] w-[464px] p-8 relative animate-scaleIn"
          >
            {/* Header */}
            <div className="mb-6">
              <h2 className="text-white text-2xl font-bold mb-2">Generate license keys</h2>
              <p className="text-[rgb(128,128,128)] text-sm">Here you can generate new license keys.</p>
            </div>

            {/* Form */}
            <div className="space-y-5">
              {/* Product */}
              <div>
                <label className="text-white text-sm font-semibold mb-2 block">Product</label>
                <select
                  value={licenseFormData.product}
                  onChange={(e) => setLicenseFormData({...licenseFormData, product: e.target.value})}
                  className="w-full bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] px-4 py-3 text-gray-300 text-[14px] focus:outline-none transition-colors appearance-none cursor-pointer"
                >
                  <option value="">Selecione um produto</option>
                  {products.map((product) => (
                    <option key={product._id} value={product.name}>{product.name}</option>
                  ))}
                </select>
              </div>

              {/* Expiry */}
              <div>
                <label className="text-white text-sm font-semibold mb-2 block">Expiry</label>
                <select
                  value={licenseFormData.expiry}
                  onChange={(e) => setLicenseFormData({...licenseFormData, expiry: e.target.value})}
                  className="w-full bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] px-4 py-3 text-gray-300 text-[14px] focus:outline-none transition-colors appearance-none cursor-pointer"
                >
                  <option value="">Selecione o tempo de expiração</option>
                  <option value="1day">1 dia</option>
                  <option value="1week">1 semana</option>
                  <option value="1month">1 mês</option>
                  <option value="3month">3 meses</option>
                  <option value="permanent">Permanente</option>
                </select>
              </div>

              {/* Quantity */}
              <div>
                <label className="text-white text-sm font-semibold mb-2 block">Quantity</label>
                <input
                  type="number"
                  placeholder="1"
                  value={licenseFormData.quantity}
                  onChange={(e) => setLicenseFormData({...licenseFormData, quantity: e.target.value})}
                  className="w-full bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] px-4 py-3 text-gray-300 text-[14px] placeholder-gray-500 focus:outline-none transition-colors"
                />
              </div>

              {/* Role */}
              <div>
                <label className="text-white text-sm font-semibold mb-2 block">Role</label>
                <select
                  value={licenseFormData.role}
                  onChange={(e) => setLicenseFormData({...licenseFormData, role: e.target.value})}
                  className="w-full bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] px-4 py-3 text-gray-300 text-[14px] focus:outline-none transition-colors appearance-none cursor-pointer"
                >
                  <option value="User">User</option>
                  <option value="Dev">Dev</option>
                  <option value="Owner">Owner</option>
                </select>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex items-center justify-end gap-3 mt-8">
              <button
                onClick={handleCloseLicenseModal}
                className="px-6 py-2.5 bg-[rgb(32,31,37)] hover:bg-[rgb(40,38,45)] text-gray-300 rounded-[12px] transition-colors font-medium text-[14px]"
              >
                Cancel
              </button>
              <button
                onClick={handleGenerateLicense}
                className="px-6 py-2.5 bg-[rgb(75,70,175)] hover:bg-[rgb(85,80,185)] text-white rounded-[12px] transition-colors font-medium text-[14px]"
              >
                Generate
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Product Modal */}
      {isProductModalOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn"
        >
          <div
            className="bg-[rgb(21,19,24)] border border-[rgb(32,31,37)] rounded-[14px] w-[464px] p-8 relative animate-scaleIn"
          >
            {/* Header */}
            <div className="mb-6">
              <h2 className="text-white text-2xl font-bold mb-2">Create new product</h2>
              <p className="text-[rgb(128,128,128)] text-sm">Here you can create a new product.</p>
            </div>

            {/* Form */}
            <div className="space-y-5">
              {/* Product Name */}
              <div>
                <label className="text-white text-sm font-semibold mb-2 block">Nome do Produto</label>
                <input
                  type="text"
                  placeholder="Digite o nome do produto"
                  value={productFormData.name}
                  onChange={(e) => setProductFormData({...productFormData, name: e.target.value})}
                  className="w-full bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] px-4 py-3 text-gray-300 text-[14px] placeholder-gray-500 focus:outline-none transition-colors"
                />
              </div>

              {/* Product Version */}
              <div>
                <label className="text-white text-sm font-semibold mb-2 block">Versão</label>
                <input
                  type="text"
                  placeholder="1.0.0"
                  value={productFormData.version}
                  onChange={(e) => setProductFormData({...productFormData, version: e.target.value})}
                  className="w-full bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] px-4 py-3 text-gray-300 text-[14px] placeholder-gray-500 focus:outline-none transition-colors"
                />
              </div>

              {/* Product Image */}
              <div>
                <label className="text-white text-sm font-semibold mb-2 block">Product Image (Optional)</label>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/jpg"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      if (file.size > 10 * 1024 * 1024) {
                        alert('Arquivo muito grande. Tamanho máximo permitido: 10MB');
                        return;
                      }
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        setProductFormData({...productFormData, logo: reader.result as string});
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                  className="w-full bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] px-4 py-3 text-gray-300 text-[14px] focus:outline-none transition-colors file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[rgb(75,70,175)] file:text-white hover:file:bg-[rgb(85,80,185)] file:cursor-pointer"
                />
                {productFormData.logo && (
                  <div className="mt-3 w-full h-32 bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] flex items-center justify-center overflow-hidden">
                    <img src={productFormData.logo} alt="Preview" className="max-w-full max-h-full object-contain" />
                  </div>
                )}
              </div>
            </div>

            {/* Buttons */}
            <div className="flex items-center justify-end gap-3 mt-8">
              <button
                onClick={() => setIsProductModalOpen(false)}
                className="px-6 py-2.5 bg-[rgb(32,31,37)] hover:bg-[rgb(40,38,45)] text-gray-300 rounded-[12px] transition-colors font-medium text-[14px]"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateProduct}
                className="px-6 py-2.5 bg-[rgb(75,70,175)] hover:bg-[rgb(85,80,185)] text-white rounded-[12px] transition-colors font-medium text-[14px]"
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create User Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn"
        >
          {/* Modal */}
          <div
            className="bg-[rgb(21,19,24)] border border-[rgb(32,31,37)] rounded-[14px] w-[464px] p-8 relative animate-scaleIn"
          >
            {/* Header */}
            <div className="mb-6">
              <h2 className="text-white text-2xl font-bold mb-2">Create new user</h2>
              <p className="text-[rgb(128,128,128)] text-sm">Here you can create a new user.</p>
            </div>

            {/* Form */}
            <div className="space-y-5">
              {/* User ID */}
              <div>
                <label className="text-white text-sm font-semibold mb-2 block">User ID</label>
                <input
                  type="text"
                  placeholder="Enter user ID"
                  value={formData.user_id}
                  onChange={(e) => setFormData({...formData, user_id: e.target.value})}
                  className="w-full bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] px-4 py-3 text-gray-300 text-[14px] placeholder-gray-500 focus:outline-none transition-colors"
                />
              </div>

              {/* Username */}
              <div>
                <label className="text-white text-sm font-semibold mb-2 block">Username</label>
                <input
                  type="text"
                  placeholder="Enter username"
                  value={formData.username}
                  onChange={(e) => setFormData({...formData, username: e.target.value})}
                  className="w-full bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] px-4 py-3 text-gray-300 text-[14px] placeholder-gray-500 focus:outline-none transition-colors"
                />
              </div>

              {/* Product */}
              <div>
                <label className="text-white text-sm font-semibold mb-2 block">Product</label>
                <select
                  value={formData.product}
                  onChange={(e) => setFormData({...formData, product: e.target.value})}
                  className="w-full bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] px-4 py-3 text-gray-300 text-[14px] focus:outline-none transition-colors appearance-none cursor-pointer"
                >
                  <option value="">Selecione um produto</option>
                  {products.map((product) => (
                    <option key={product._id} value={product.name}>{product.name}</option>
                  ))}
                </select>
              </div>

              {/* Expiry */}
              <div>
                <label className="text-white text-sm font-semibold mb-2 block">Expiry</label>
                <select
                  value={formData.expiry}
                  onChange={(e) => setFormData({...formData, expiry: e.target.value})}
                  className="w-full bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] px-4 py-3 text-gray-300 text-[14px] focus:outline-none transition-colors appearance-none cursor-pointer"
                >
                  <option value="">Selecione o tempo de expiração</option>
                  <option value="1week">1 semana</option>
                  <option value="1month">1 mês</option>
                  <option value="3month">3 meses</option>
                  <option value="permanent">Permanente</option>
                </select>
              </div>

              {/* Role */}
              <div>
                <label className="text-white text-sm font-semibold mb-2 block">Role</label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({...formData, role: e.target.value})}
                  className="w-full bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] px-4 py-3 text-gray-300 text-[14px] focus:outline-none transition-colors appearance-none cursor-pointer"
                >
                  <option value="User">User</option>
                  <option value="Dev">Dev</option>
                  <option value="Owner">Owner</option>
                </select>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex items-center justify-end gap-3 mt-8">
              <button
                onClick={handleCloseModal}
                className="px-6 py-2.5 bg-[rgb(32,31,37)] hover:bg-[rgb(40,38,45)] text-gray-300 rounded-[12px] transition-colors font-medium text-[14px]"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateUser}
                className="px-6 py-2.5 bg-[rgb(75,70,175)] hover:bg-[rgb(85,80,185)] text-white rounded-[12px] transition-colors font-medium text-[14px]"
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sidebar */}
      <aside className="fixed left-0 top-0 bottom-0 w-64 bg-[rgb(21,19,24)] border-r border-[rgb(32,31,37)] overflow-y-auto">
        <div className="p-6 h-full flex flex-col">
          {/* Logo */}
          <div className="flex items-center justify-center mb-12">
            <img src="/image.png" alt="Logo" className="h-12" />
          </div>

          {/* Admin Badge */}
          {isAdmin && (
            <div className="mb-8">
              <span className="text-[rgb(75,70,175)] text-[12px] font-semibold uppercase tracking-wider">
                ADMIN
              </span>
            </div>
          )}

          {/* Menu Items */}
          <nav className="space-y-2 flex-1">
            {menuItems.map((item) => {
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => handleTabChange(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 ${
                    isActive
                      ? 'text-white'
                      : 'text-[rgb(128,128,128)] hover:text-white'
                  }`}
                >
                  <i className={`fa-solid ${item.icon} w-5 h-5 flex items-center justify-center`}></i>
                  <span className="text-[14px] font-medium">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Logout Button */}
          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center bg-[rgb(18,17,21)] text-[rgb(128,128,128)] hover:text-white px-4 py-3 rounded-lg transition-colors duration-300 mt-6"
          >
            <i className="fa-solid fa-right-from-bracket w-5 h-5 flex items-center justify-center"></i>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 p-8">
        <div className="w-full">
          {sectionLoading ? (
            <div className="flex items-center justify-center min-h-[400px]">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500 mx-auto mb-4"></div>
              </div>
            </div>
          ) : activeTab === 'dashboard' ? (
            renderDashboardContent()
          ) : activeTab === 'users' ? (
            renderUsersContent()
          ) : activeTab === 'subscriptions' ? (
            renderSubscriptionsContent()
          ) : activeTab === 'products' ? (
            renderProductsContent()
          ) : activeTab === 'settings' ? (
            <Settings user={user} onLogout={onLogout} />
          ) : (
            <div>
              <h1 className="text-3xl font-bold text-white mb-6">
                {menuItems.find(item => item.id === activeTab)?.label}
              </h1>
              <div className="bg-[rgb(21,19,24)] border border-[rgb(32,31,37)] rounded-xl p-8">
                <p className="text-gray-400">
                  Content for {activeTab} tab will be displayed here.
                </p>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
