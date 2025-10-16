import { useState, useEffect } from 'react';
import { User, Settings as SettingsIcon, Key, Database, Save, Eye, EyeOff, Copy, Link, RefreshCw } from 'lucide-react';

interface SettingsTabType {
  id: 'profile' | 'system' | 'api' | 'database';
  icon: typeof User;
  label: string;
}

interface SystemInfo {
  database: {
    name: string;
    host: string;
    port: number;
    status: string;
    collections: {
      users: number;
      products: number;
      licenses: number;
      applications: number;
    };
    server: {
      version: string;
      uptime: number;
      connections: number;
    };
  };
  webhook: {
    url: string;
    id: string;
    token: string;
    domain: string;
    protocol: string;
  };
  server: {
    nodeVersion: string;
    platform: string;
    uptime: number;
    memoryUsage: {
      rss: number;
      heapTotal: number;
      heapUsed: number;
      external: number;
    };
  };
}

interface SettingsProps {
  user?: {
    id: string;
    username: string;
    email: string;
    role: string;
  } | null;
  onLogout?: () => void;
}

export default function Settings({ user, onLogout }: SettingsProps) {
  const [activeSettingsTab, setActiveSettingsTab] = useState<'profile' | 'system' | 'api' | 'database'>('profile');
  const [showApiKey, setShowApiKey] = useState(false);
  const [showDatabasePassword, setShowDatabasePassword] = useState(false);
  const [systemInfo, setSystemInfo] = useState<SystemInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  const [profileData, setProfileData] = useState({
    username: user?.username || '',
    email: user?.email || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // Atualizar dados do perfil quando o usuário mudar
  useEffect(() => {
    if (user) {
      setProfileData(prev => ({
        ...prev,
        username: user.username,
        email: user.email
      }));
    }
  }, [user]);

  const [systemSettings, setSystemSettings] = useState({
    siteName: 'Vyntra Dashboard',
    maintenanceMode: false,
    enableRegistration: true,
    enableEmailVerification: false,
    sessionTimeout: '30',
    maxLoginAttempts: '5'
  });

  const [apiSettings, setApiSettings] = useState({
    apiKey: 'vyn_sk_1234567890abcdef',
    webhookUrl: 'https://api.example.com/webhook',
    rateLimitPerMinute: '100',
    enableCors: true,
    allowedOrigins: '*'
  });

  const [databaseSettings, setDatabaseSettings] = useState({
    host: 'localhost',
    port: '5432',
    database: 'vyntra_db',
    username: 'admin',
    password: 'supersecretpassword',
    maxConnections: '20'
  });

  const settingsTabs: SettingsTabType[] = [
    { id: 'profile', icon: User, label: 'Profile' },
    { id: 'system', icon: SettingsIcon, label: 'System' },
    { id: 'api', icon: Key, label: 'API' },
    { id: 'database', icon: Database, label: 'Database' }
  ];

  const API_BASE_URL = 'http://localhost:3001/api';

  const fetchSystemInfo = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/settings/system-info`);
      if (response.ok) {
        const data = await response.json();
        setSystemInfo(data);
      } else {
        console.error('Erro ao buscar informações do sistema');
      }
    } catch (error) {
      console.error('Erro ao buscar informações do sistema:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSystemInfo();
  }, []);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const handleSaveProfile = async () => {
    if (!profileData.username || !profileData.email) {
      alert('Por favor, preencha todos os campos');
      return;
    }

    setProfileLoading(true);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/auth/profile`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: profileData.username,
          email: profileData.email
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert('Perfil atualizado com sucesso!');
        // Atualizar dados do usuário no localStorage
        const userData = JSON.parse(localStorage.getItem('user') || '{}');
        userData.username = profileData.username;
        userData.email = profileData.email;
        localStorage.setItem('user', JSON.stringify(userData));
      } else {
        alert(`Erro: ${data.error}`);
      }
    } catch (error) {
      console.error('Erro ao atualizar perfil:', error);
      alert('Erro ao atualizar perfil');
    } finally {
      setProfileLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (!profileData.currentPassword || !profileData.newPassword || !profileData.confirmPassword) {
      alert('Por favor, preencha todos os campos');
      return;
    }

    if (profileData.newPassword !== profileData.confirmPassword) {
      alert('As senhas não coincidem');
      return;
    }

    if (profileData.newPassword.length < 6) {
      alert('A nova senha deve ter pelo menos 6 caracteres');
      return;
    }

    setPasswordLoading(true);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/auth/change-password`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          currentPassword: profileData.currentPassword,
          newPassword: profileData.newPassword
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert('Senha alterada com sucesso! Você será desconectado para fazer login novamente.');
        // Limpar dados e fazer logout
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        sessionStorage.removeItem('currentPage');
        if (onLogout) {
          onLogout();
        }
      } else {
        alert(`Erro: ${data.error}`);
      }
    } catch (error) {
      console.error('Erro ao alterar senha:', error);
      alert('Erro ao alterar senha');
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleSaveChanges = () => {
    console.log('Saving changes...');
  };

  const renderProfileContent = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="text-white text-sm font-semibold mb-2 block">Username</label>
          <input
            type="text"
            value={profileData.username}
            onChange={(e) => setProfileData({ ...profileData, username: e.target.value })}
            className="w-full bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] px-4 py-3 text-gray-300 text-[14px] focus:outline-none transition-colors"
          />
        </div>

        <div>
          <label className="text-white text-sm font-semibold mb-2 block">Email</label>
          <input
            type="email"
            value={profileData.email}
            onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
            className="w-full bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] px-4 py-3 text-gray-300 text-[14px] focus:outline-none transition-colors"
          />
        </div>
      </div>

      <div className="border-t border-[rgb(32,31,37)] pt-6 mt-6">
        <h3 className="text-white text-lg font-bold mb-4">Change Password</h3>
        <div className="space-y-4">
          <div>
            <label className="text-white text-sm font-semibold mb-2 block">Current Password</label>
            <input
              type="password"
              value={profileData.currentPassword}
              onChange={(e) => setProfileData({ ...profileData, currentPassword: e.target.value })}
              placeholder="Enter current password"
              className="w-full bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] px-4 py-3 text-gray-300 text-[14px] placeholder-gray-500 focus:outline-none transition-colors"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-white text-sm font-semibold mb-2 block">New Password</label>
              <input
                type="password"
                value={profileData.newPassword}
                onChange={(e) => setProfileData({ ...profileData, newPassword: e.target.value })}
                placeholder="Enter new password"
                className="w-full bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] px-4 py-3 text-gray-300 text-[14px] placeholder-gray-500 focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label className="text-white text-sm font-semibold mb-2 block">Confirm Password</label>
              <input
                type="password"
                value={profileData.confirmPassword}
                onChange={(e) => setProfileData({ ...profileData, confirmPassword: e.target.value })}
                placeholder="Confirm new password"
                className="w-full bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] px-4 py-3 text-gray-300 text-[14px] placeholder-gray-500 focus:outline-none transition-colors"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderSystemContent = () => (
    <div className="space-y-6">
      <div>
        <label className="text-white text-sm font-semibold mb-2 block">Site Name</label>
        <input
          type="text"
          value={systemSettings.siteName}
          onChange={(e) => setSystemSettings({ ...systemSettings, siteName: e.target.value })}
          className="w-full bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] px-4 py-3 text-gray-300 text-[14px] focus:outline-none transition-colors"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] p-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-white text-sm font-semibold">Maintenance Mode</h4>
              <p className="text-gray-400 text-xs mt-1">Disable public access</p>
            </div>
            <button
              onClick={() => setSystemSettings({ ...systemSettings, maintenanceMode: !systemSettings.maintenanceMode })}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                systemSettings.maintenanceMode ? 'bg-[rgb(75,70,175)]' : 'bg-[rgb(32,31,37)]'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  systemSettings.maintenanceMode ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        <div className="bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] p-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-white text-sm font-semibold">Enable Registration</h4>
              <p className="text-gray-400 text-xs mt-1">Allow new user signups</p>
            </div>
            <button
              onClick={() => setSystemSettings({ ...systemSettings, enableRegistration: !systemSettings.enableRegistration })}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                systemSettings.enableRegistration ? 'bg-[rgb(75,70,175)]' : 'bg-[rgb(32,31,37)]'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  systemSettings.enableRegistration ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        <div className="bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] p-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-white text-sm font-semibold">Email Verification</h4>
              <p className="text-gray-400 text-xs mt-1">Require email confirmation</p>
            </div>
            <button
              onClick={() => setSystemSettings({ ...systemSettings, enableEmailVerification: !systemSettings.enableEmailVerification })}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                systemSettings.enableEmailVerification ? 'bg-[rgb(75,70,175)]' : 'bg-[rgb(32,31,37)]'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  systemSettings.enableEmailVerification ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="text-white text-sm font-semibold mb-2 block">Session Timeout (minutes)</label>
          <input
            type="number"
            value={systemSettings.sessionTimeout}
            onChange={(e) => setSystemSettings({ ...systemSettings, sessionTimeout: e.target.value })}
            className="w-full bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] px-4 py-3 text-gray-300 text-[14px] focus:outline-none transition-colors"
          />
        </div>

        <div>
          <label className="text-white text-sm font-semibold mb-2 block">Max Login Attempts</label>
          <input
            type="number"
            value={systemSettings.maxLoginAttempts}
            onChange={(e) => setSystemSettings({ ...systemSettings, maxLoginAttempts: e.target.value })}
            className="w-full bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] px-4 py-3 text-gray-300 text-[14px] focus:outline-none transition-colors"
          />
        </div>
      </div>
    </div>
  );

  const renderApiContent = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-white text-lg font-bold">Webhook Configuration</h3>
        <button
          onClick={fetchSystemInfo}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-[rgb(75,70,175)] hover:bg-[rgb(85,80,185)] text-white rounded-[12px] transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>
      <div>
        <label className="text-white text-sm font-semibold mb-2 block">Webhook URL</label>
        <div className="relative">
          <input
            type="text"
            value={systemInfo?.webhook.url || 'Carregando...'}
            readOnly
            className="w-full bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] px-4 py-3 pr-10 text-gray-300 text-[14px] focus:outline-none transition-colors"
          />
          <button
            onClick={() => systemInfo?.webhook.url && copyToClipboard(systemInfo.webhook.url)}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-white transition-colors"
          >
            <Copy className="w-4 h-4" />
          </button>
        </div>
        <p className="text-gray-400 text-xs mt-2">URL da webhook configurada no sistema</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="text-white text-sm font-semibold mb-2 block">Webhook ID</label>
          <input
            type="text"
            value={systemInfo?.webhook.id || 'Carregando...'}
            readOnly
            className="w-full bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] px-4 py-3 text-gray-300 text-[14px] focus:outline-none transition-colors"
          />
        </div>

        <div>
          <label className="text-white text-sm font-semibold mb-2 block">Webhook Token</label>
          <input
            type="text"
            value={systemInfo?.webhook.token || 'Carregando...'}
            readOnly
            className="w-full bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] px-4 py-3 text-gray-300 text-[14px] focus:outline-none transition-colors"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="text-white text-sm font-semibold mb-2 block">Domain</label>
          <input
            type="text"
            value={systemInfo?.webhook.domain || 'Carregando...'}
            readOnly
            className="w-full bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] px-4 py-3 text-gray-300 text-[14px] focus:outline-none transition-colors"
          />
        </div>

        <div>
          <label className="text-white text-sm font-semibold mb-2 block">Protocol</label>
          <input
            type="text"
            value={systemInfo?.webhook.protocol || 'Carregando...'}
            readOnly
            className="w-full bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] px-4 py-3 text-gray-300 text-[14px] focus:outline-none transition-colors"
          />
        </div>
      </div>

      <div>
        <label className="text-white text-sm font-semibold mb-2 block">Rate Limit (requests/minute)</label>
        <input
          type="number"
          value={apiSettings.rateLimitPerMinute}
          onChange={(e) => setApiSettings({ ...apiSettings, rateLimitPerMinute: e.target.value })}
          className="w-full bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] px-4 py-3 text-gray-300 text-[14px] focus:outline-none transition-colors"
        />
      </div>

      <div className="bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] p-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h4 className="text-white text-sm font-semibold">Enable CORS</h4>
            <p className="text-gray-400 text-xs mt-1">Allow cross-origin requests</p>
          </div>
          <button
            onClick={() => setApiSettings({ ...apiSettings, enableCors: !apiSettings.enableCors })}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              apiSettings.enableCors ? 'bg-[rgb(75,70,175)]' : 'bg-[rgb(32,31,37)]'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                apiSettings.enableCors ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {apiSettings.enableCors && (
          <div>
            <label className="text-white text-sm font-semibold mb-2 block">Allowed Origins</label>
            <input
              type="text"
              value={apiSettings.allowedOrigins}
              onChange={(e) => setApiSettings({ ...apiSettings, allowedOrigins: e.target.value })}
              placeholder="* or https://example.com"
              className="w-full bg-[rgb(21,19,24)] border border-[rgb(32,31,37)] rounded-[12px] px-4 py-3 text-gray-300 text-[14px] placeholder-gray-500 focus:outline-none transition-colors"
            />
          </div>
        )}
      </div>
    </div>
  );

  const renderDatabaseContent = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-white text-lg font-bold">Database Information</h3>
        <button
          onClick={fetchSystemInfo}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-[rgb(75,70,175)] hover:bg-[rgb(85,80,185)] text-white rounded-[12px] transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="text-white text-sm font-semibold mb-2 block">Host</label>
          <input
            type="text"
            value={systemInfo?.database.host || 'Carregando...'}
            readOnly
            className="w-full bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] px-4 py-3 text-gray-300 text-[14px] focus:outline-none transition-colors"
          />
        </div>

        <div>
          <label className="text-white text-sm font-semibold mb-2 block">Port</label>
          <input
            type="text"
            value={systemInfo?.database.port || 'Carregando...'}
            readOnly
            className="w-full bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] px-4 py-3 text-gray-300 text-[14px] focus:outline-none transition-colors"
          />
        </div>
      </div>

      <div>
        <label className="text-white text-sm font-semibold mb-2 block">Database Name</label>
        <input
          type="text"
          value={systemInfo?.database.name || 'Carregando...'}
          readOnly
          className="w-full bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] px-4 py-3 text-gray-300 text-[14px] focus:outline-none transition-colors"
        />
      </div>

      <div>
        <label className="text-white text-sm font-semibold mb-2 block">Status</label>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={systemInfo?.database.status || 'Carregando...'}
            readOnly
            className="w-full bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] px-4 py-3 text-gray-300 text-[14px] focus:outline-none transition-colors"
          />
          <div className={`w-3 h-3 rounded-full ${systemInfo?.database.status === 'Connected' ? 'bg-green-500' : 'bg-red-500'}`}></div>
        </div>
      </div>

      <div className="border-t border-[rgb(32,31,37)] pt-6">
        <h3 className="text-white text-lg font-bold mb-4">Collections</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] p-4">
            <div className="text-[rgb(75,70,175)] text-2xl font-bold">{systemInfo?.database.collections.users || 0}</div>
            <div className="text-gray-400 text-sm">Users</div>
          </div>
          <div className="bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] p-4">
            <div className="text-[rgb(75,70,175)] text-2xl font-bold">{systemInfo?.database.collections.products || 0}</div>
            <div className="text-gray-400 text-sm">Products</div>
          </div>
          <div className="bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] p-4">
            <div className="text-[rgb(75,70,175)] text-2xl font-bold">{systemInfo?.database.collections.licenses || 0}</div>
            <div className="text-gray-400 text-sm">Licenses</div>
          </div>
          <div className="bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] p-4">
            <div className="text-[rgb(75,70,175)] text-2xl font-bold">{systemInfo?.database.collections.applications || 0}</div>
            <div className="text-gray-400 text-sm">Applications</div>
          </div>
        </div>
      </div>

      <div className="border-t border-[rgb(32,31,37)] pt-6">
        <h3 className="text-white text-lg font-bold mb-4">Server Info</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="text-white text-sm font-semibold mb-2 block">MongoDB Version</label>
            <input
              type="text"
              value={systemInfo?.database.server.version || 'Carregando...'}
              readOnly
              className="w-full bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] px-4 py-3 text-gray-300 text-[14px] focus:outline-none transition-colors"
            />
          </div>
          <div>
            <label className="text-white text-sm font-semibold mb-2 block">Connections</label>
            <input
              type="text"
              value={systemInfo?.database.server.connections || 'Carregando...'}
              readOnly
              className="w-full bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] px-4 py-3 text-gray-300 text-[14px] focus:outline-none transition-colors"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="text-white text-sm font-semibold mb-2 block">Username</label>
          <input
            type="text"
            value={databaseSettings.username}
            onChange={(e) => setDatabaseSettings({ ...databaseSettings, username: e.target.value })}
            className="w-full bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] px-4 py-3 text-gray-300 text-[14px] focus:outline-none transition-colors"
          />
        </div>

        <div>
          <label className="text-white text-sm font-semibold mb-2 block">Password</label>
          <div className="relative">
            <input
              type={showDatabasePassword ? 'text' : 'password'}
              value={databaseSettings.password}
              onChange={(e) => setDatabaseSettings({ ...databaseSettings, password: e.target.value })}
              className="w-full bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] px-4 py-3 pr-10 text-gray-300 text-[14px] focus:outline-none transition-colors"
            />
            <button
              onClick={() => setShowDatabasePassword(!showDatabasePassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
            >
              {showDatabasePassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      <div>
        <label className="text-white text-sm font-semibold mb-2 block">Max Connections</label>
        <input
          type="number"
          value={databaseSettings.maxConnections}
          onChange={(e) => setDatabaseSettings({ ...databaseSettings, maxConnections: e.target.value })}
          className="w-full bg-[rgb(18,17,21)] border border-[rgb(32,31,37)] rounded-[12px] px-4 py-3 text-gray-300 text-[14px] focus:outline-none transition-colors"
        />
      </div>

      <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-[12px] p-4">
        <p className="text-yellow-400 text-sm">
          <strong>Warning:</strong> Changing database settings requires restarting the application. Make sure you have valid connection details before saving.
        </p>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="text-[rgb(128,128,128)] text-sm mb-4">Admin / Settings</div>

      <div className="bg-[rgb(21,19,24)] border border-[rgb(32,31,37)] rounded-[12px] p-8" style={{ minHeight: '115px' }}>
        <div className="flex items-center justify-between h-full">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">
              Settings & <span className="text-[rgb(75,70,175)]">Configuration</span>
            </h1>
            <p className="text-[rgb(128,128,128)]">
              Manage your account settings and <span className="text-[rgb(75,70,175)]">system preferences</span>
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleSaveProfile}
              disabled={profileLoading}
              className="flex items-center gap-2 bg-[rgb(75,70,175)] hover:bg-[rgb(85,80,185)] text-white px-6 py-3 rounded-[14px] transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save className="w-4 h-4" />
              <span className="font-medium text-[14px]">{profileLoading ? 'Salvando...' : 'Salvar Perfil'}</span>
            </button>
            <button
              onClick={handleChangePassword}
              disabled={passwordLoading}
              className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-[14px] transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save className="w-4 h-4" />
              <span className="font-medium text-[14px]">{passwordLoading ? 'Alterando...' : 'Alterar Senha'}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="flex gap-6">
        <div className="w-64 bg-[rgb(21,19,24)] border border-[rgb(32,31,37)] rounded-[12px] p-4 h-fit">
          <nav className="space-y-2">
            {settingsTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeSettingsTab === tab.id;

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveSettingsTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 ${
                    isActive
                      ? 'bg-[rgb(75,70,175)] text-white'
                      : 'text-[rgb(128,128,128)] hover:text-[rgb(75,70,175)]'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-[14px] font-medium">{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex-1 bg-[rgb(21,19,24)] border border-[rgb(32,31,37)] rounded-[12px] p-8">
          {activeSettingsTab === 'profile' && renderProfileContent()}
          {activeSettingsTab === 'system' && renderSystemContent()}
          {activeSettingsTab === 'api' && renderApiContent()}
          {activeSettingsTab === 'database' && renderDatabaseContent()}
        </div>
      </div>
    </div>
  );
}
