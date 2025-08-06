import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import './App.css';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Button } from './components/ui/button';
import { Input } from './components/ui/input';
import { Label } from './components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Badge } from './components/ui/badge';
import { 
  Users, 
  MapPin, 
  Home, 
  BarChart3, 
  Settings, 
  LogOut, 
  Plus, 
  Search,
  Menu,
  X,
  Sun,
  Moon,
  Map,
  ExternalLink,
  Building2,
  UserPlus,
  UserCheck,
  AlertCircle
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Auth Context
const AuthContext = React.createContext();

function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      fetchCurrentUser();
    }
  }, [token]);

  const fetchCurrentUser = async () => {
    try {
      const response = await axios.get(`${API}/auth/me`);
      setUser(response.data);
    } catch (error) {
      console.error('Failed to fetch current user:', error);
      logout();
    }
  };

  const login = async (username, password) => {
    try {
      const response = await axios.post(`${API}/auth/login`, { username, password });
      const { access_token } = response.data;
      setToken(access_token);
      localStorage.setItem('token', access_token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${access_token}`;
      await fetchCurrentUser();
      return true;
    } catch (error) {
      console.error('Login failed:', error);
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
  };

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    document.documentElement.classList.toggle('dark');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      <div className={`min-h-screen ${darkMode ? 'dark' : ''}`}>
        <Router>
          <Routes>
            <Route path="/login" element={!user ? <LoginPage /> : <Navigate to="/dashboard" />} />
            <Route path="/dashboard/*" element={user ? <Dashboard darkMode={darkMode} toggleDarkMode={toggleDarkMode} /> : <Navigate to="/login" />} />
            <Route path="/" element={<Navigate to={user ? "/dashboard" : "/login"} />} />
          </Routes>
        </Router>
      </div>
    </AuthContext.Provider>
  );
}

// Login Component
function LoginPage() {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = React.useContext(AuthContext);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    const success = await login(username, password);
    if (!success) {
      setError('Invalid username or password');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-2xl border-0 bg-white/80 backdrop-blur-sm">
        <CardHeader className="text-center pb-6">
          <div className="mx-auto w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mb-4">
            <Building2 className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-2xl font-bold text-gray-900">Emergent</CardTitle>
          <CardDescription className="text-gray-600">
            نظام إدارة مخيمات النزوح
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="username">اسم المستخدم</Label>
              <Input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="h-11"
                placeholder="أدخل اسم المستخدم"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">كلمة المرور</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11"
                placeholder="أدخل كلمة المرور"
                required
              />
            </div>
            <Button type="submit" className="w-full h-11" disabled={loading}>
              {loading ? 'جاري تسجيل الدخول...' : 'تسجيل الدخول'}
            </Button>
          </form>
          <div className="mt-4 text-xs text-gray-500 text-center">
            Default: admin / admin123
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Dashboard Component
function Dashboard({ darkMode, toggleDarkMode }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentPage, setCurrentPage] = useState('overview');
  const { user, logout } = React.useContext(AuthContext);

  const sidebarItems = [
    { id: 'overview', icon: Home, label: 'لوحة التحكم', badge: null },
    { id: 'camps', icon: Building2, label: 'إدارة المخيمات', badge: null },
    { id: 'refugees', icon: Users, label: 'النازحون والعائلات', badge: null },
    { id: 'statistics', icon: BarChart3, label: 'الإحصائيات والتقارير', badge: null },
    { id: 'map', icon: Map, label: 'الخريطة التفاعلية', badge: null },
    { id: 'settings', icon: Settings, label: 'إعدادات النظام', badge: user?.role === 'admin' ? 'Admin' : null },
  ];

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} transition-all duration-300 bg-white dark:bg-gray-800 shadow-xl border-r border-gray-200 dark:border-gray-700`}>
        <div className="p-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <Building2 className="w-6 h-6 text-white" />
            </div>
            {sidebarOpen && (
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">Emergent</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">Camp Management</p>
              </div>
            )}
          </div>
        </div>
        
        <nav className="px-4">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setCurrentPage(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-left transition-colors mb-1 ${
                currentPage === item.id
                  ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                  : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
              }`}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {sidebarOpen && (
                <>
                  <span className="flex-1">{item.label}</span>
                  {item.badge && (
                    <Badge variant="secondary" className="text-xs">{item.badge}</Badge>
                  )}
                </>
              )}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2"
              >
                <Menu className="w-5 h-5" />
              </Button>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                {sidebarItems.find(item => item.id === currentPage)?.label}
              </h2>
            </div>
            
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.open('#', '_blank')}
                className="gap-2"
              >
                <ExternalLink className="w-4 h-4" />
                Story Map
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.open('#', '_blank')}
                className="gap-2"
              >
                <ExternalLink className="w-4 h-4" />
                Power BI Dashboard
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleDarkMode}
                className="p-2"
              >
                {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </Button>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600 dark:text-gray-300">
                  {user?.full_name}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={logout}
                  className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <LogOut className="w-5 h-5" />
                </Button>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-6 overflow-auto">
          {currentPage === 'overview' && <OverviewPage />}
          {currentPage === 'camps' && <CampsPage />}
          {currentPage === 'refugees' && <RefugeesPage />}
          {currentPage === 'statistics' && <StatisticsPage />}
          {currentPage === 'map' && <MapPage />}
          {currentPage === 'settings' && <SettingsPage />}
        </main>
      </div>
    </div>
  );
}

// Overview Page
function OverviewPage() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API}/dashboard/stats`);
      setStats(response.data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  if (!stats) {
    return <div className="text-center py-8">جاري تحميل الإحصائيات...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">إجمالي المخيمات</p>
                <p className="text-2xl font-bold text-blue-600">{stats.total_camps}</p>
              </div>
              <Building2 className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">إجمالي النازحين</p>
                <p className="text-2xl font-bold text-green-600">{stats.total_refugees}</p>
              </div>
              <Users className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">المخيمات النشطة</p>
                <p className="text-2xl font-bold text-orange-600">{stats.active_camps}</p>
              </div>
              <AlertCircle className="w-8 h-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">إجمالي العائلات</p>
                <p className="text-2xl font-bold text-purple-600">{stats.total_families}</p>
              </div>
              <UserCheck className="w-8 h-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>النشاط الأخير</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-gray-500">
            لا توجد أنشطة حديثة
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Camps Management Page
function CampsPage() {
  const [camps, setCamps] = useState([]);
  const [showAddCamp, setShowAddCamp] = useState(false);
  const [activeTab, setActiveTab] = useState('list');

  useEffect(() => {
    fetchCamps();
  }, []);

  const fetchCamps = async () => {
    try {
      const response = await axios.get(`${API}/camps`);
      setCamps(response.data);
    } catch (error) {
      console.error('Failed to fetch camps:', error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">إدارة المخيمات</h1>
        <Button onClick={() => setShowAddCamp(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          إضافة مخيم جديد
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="list">قائمة المخيمات</TabsTrigger>
          <TabsTrigger value="add">إضافة مخيم</TabsTrigger>
        </TabsList>

        <TabsContent value="list">
          <Card>
            <CardContent className="p-6">
              <div className="grid gap-4">
                {camps.map((camp) => (
                  <div key={camp.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <h3 className="font-semibold">{camp.name}</h3>
                      <p className="text-sm text-gray-600">{camp.location}</p>
                      <p className="text-sm text-gray-500">
                        السكان: {camp.current_population} / {camp.capacity}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Badge variant={camp.status === 'active' ? 'default' : 'secondary'}>
                        {camp.status === 'active' ? 'نشط' : 'غير نشط'}
                      </Badge>
                    </div>
                  </div>
                ))}
                {camps.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    لا توجد مخيمات مسجلة
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="add">
          <AddCampForm onSuccess={() => { fetchCamps(); setActiveTab('list'); }} />
        </TabsContent>
      </Tabs>

      {showAddCamp && (
        <AddCampModal onClose={() => setShowAddCamp(false)} onSuccess={fetchCamps} />
      )}
    </div>
  );
}

// Add Camp Form Component
function AddCampForm({ onSuccess }) {
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    latitude: '',
    longitude: '',
    capacity: '',
    manager_name: '',
    contact_phone: '',
    description: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/camps`, {
        ...formData,
        latitude: parseFloat(formData.latitude),
        longitude: parseFloat(formData.longitude),
        capacity: parseInt(formData.capacity)
      });
      onSuccess();
    } catch (error) {
      console.error('Failed to create camp:', error);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>إضافة مخيم جديد</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name">اسم المخيم</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                required
              />
            </div>
            <div>
              <Label htmlFor="location">الموقع</Label>
              <Input
                id="location"
                value={formData.location}
                onChange={(e) => setFormData({...formData, location: e.target.value})}
                required
              />
            </div>
            <div>
              <Label htmlFor="latitude">خط العرض</Label>
              <Input
                id="latitude"
                type="number"
                step="any"
                value={formData.latitude}
                onChange={(e) => setFormData({...formData, latitude: e.target.value})}
                required
              />
            </div>
            <div>
              <Label htmlFor="longitude">خط الطول</Label>
              <Input
                id="longitude"
                type="number"
                step="any"
                value={formData.longitude}
                onChange={(e) => setFormData({...formData, longitude: e.target.value})}
                required
              />
            </div>
            <div>
              <Label htmlFor="capacity">السعة القصوى</Label>
              <Input
                id="capacity"
                type="number"
                value={formData.capacity}
                onChange={(e) => setFormData({...formData, capacity: e.target.value})}
                required
              />
            </div>
            <div>
              <Label htmlFor="manager_name">اسم المدير</Label>
              <Input
                id="manager_name"
                value={formData.manager_name}
                onChange={(e) => setFormData({...formData, manager_name: e.target.value})}
                required
              />
            </div>
            <div>
              <Label htmlFor="contact_phone">رقم الهاتف</Label>
              <Input
                id="contact_phone"
                value={formData.contact_phone}
                onChange={(e) => setFormData({...formData, contact_phone: e.target.value})}
                required
              />
            </div>
          </div>
          <div>
            <Label htmlFor="description">الوصف</Label>
            <Input
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
            />
          </div>
          <Button type="submit" className="w-full">
            إضافة المخيم
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

// Other page components (simplified for length)
function RefugeesPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>إدارة النازحين والعائلات</CardTitle>
      </CardHeader>
      <CardContent>
        <p>صفحة إدارة النازحين والعائلات قيد التطوير...</p>
      </CardContent>
    </Card>
  );
}

function StatisticsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>الإحصائيات والتقارير</CardTitle>
      </CardHeader>
      <CardContent>
        <p>صفحة الإحصائيات والتقارير قيد التطوير...</p>
      </CardContent>
    </Card>
  );
}

function MapPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>الخريطة التفاعلية</CardTitle>
      </CardHeader>
      <CardContent>
        <p>الخريطة التفاعلية قيد التطوير...</p>
      </CardContent>
    </Card>
  );
}

function SettingsPage() {
  const { user } = React.useContext(AuthContext);
  
  if (user?.role !== 'admin') {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-center text-gray-500">ليس لديك صلاحية للوصول إلى الإعدادات</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>إعدادات النظام</CardTitle>
      </CardHeader>
      <CardContent>
        <p>صفحة إعدادات النظام قيد التطوير...</p>
      </CardContent>
    </Card>
  );
}

// Modal component (placeholder)
function AddCampModal({ onClose, onSuccess }) {
  return null; // Simplified for now
}

export default App;