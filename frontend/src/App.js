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
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './components/ui/select';
import { Textarea } from './components/ui/textarea';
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
  AlertCircle,
  Edit,
  Trash2,
  Download,
  Filter,
  Eye,
  Calendar,
  Phone,
  Mail,
  MapPin as Location,
  Activity,
  TrendingUp,
  PieChart
} from 'lucide-react';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  BarElement, 
  Title, 
  Tooltip, 
  Legend,
  ArcElement 
} from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

// Fix Leaflet default markers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjUiIGhlaWdodD0iNDEiIHZpZXdCb3g9IjAgMCAyNSA0MSIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTEyLjUgMEMxOS40IDAgMjUgNS42IDI1IDEyLjVDMjUgMTkuNCAxMi41IDQwIDEyLjUgNDBDMTIuNSA0MCAwIDE5LjQgMCAxMi41QzAgNS42IDUuNiAwIDEyLjUgMFoiIGZpbGw9IiNEQzI2MjYiLz4KPGNpcmNsZSBjeD0iMTIuNSIgY3k9IjEyLjUiIHI9IjYiIGZpbGw9IndoaXRlIi8+Cjwvc3ZnPgo=',
  iconUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjUiIGhlaWdodD0iNDEiIHZpZXdCb3g9IjAgMCAyNSA0MSIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTEyLjUgMEMxOS40IDAgMjUgNS42IDI1IDEyLjVDMjUgMTkuNCAxMi41IDQwIDEyLjUgNDBDMTIuNSA0MCAwIDE5LjQgMCAxMi41QzAgNS42IDUuNiAwIDEyLjUgMFoiIGZpbGw9IiNEQzI2MjYiLz4KPGNpcmNsZSBjeD0iMTIuNSIgY3k9IjEyLjUiIHI9IjYiIGZpbGw9IndoaXRlIi8+Cjwvc3ZnPgo=',
  shadowUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDEiIGhlaWdodD0iNDEiIHZpZXdCb3g9IjAgMCA0MSA0MSIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGVsbGlwc2UgY3g9IjIwLjUiIGN5PSIzNC41IiByeD0iMTMiIHJ5PSI2LjUiIGZpbGw9ImJsYWNrIiBmaWxsLW9wYWNpdHk9IjAuMiIvPgo8L3N2Zz4K'
});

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
                onClick={() => window.open('https://storymaps.arcgis.com', '_blank')}
                className="gap-2"
              >
                <ExternalLink className="w-4 h-4" />
                Story Map
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.open('https://powerbi.microsoft.com', '_blank')}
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
  const [recentActivity, setRecentActivity] = useState([]);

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
    return (
      <div className="space-y-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="animate-pulse bg-gray-200 dark:bg-gray-700 h-32 rounded-lg"></div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="card-hover stats-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">إجمالي المخيمات</p>
                <p className="text-3xl font-bold text-blue-600">{stats.total_camps}</p>
                <p className="text-xs text-green-600 mt-1">+2 هذا الشهر</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                <Building2 className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="card-hover stats-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">إجمالي النازحين</p>
                <p className="text-3xl font-bold text-green-600">{stats.total_refugees}</p>
                <p className="text-xs text-green-600 mt-1">+15 هذا الأسبوع</p>
              </div>
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
                <Users className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="card-hover stats-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">المخيمات النشطة</p>
                <p className="text-3xl font-bold text-orange-600">{stats.active_camps}</p>
                <p className="text-xs text-orange-600 mt-1">نسبة الإشغال 85%</p>
              </div>
              <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900 rounded-full flex items-center justify-center">
                <Activity className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="card-hover stats-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">إجمالي العائلات</p>
                <p className="text-3xl font-bold text-purple-600">{stats.total_families}</p>
                <p className="text-xs text-purple-600 mt-1">متوسط 4 أفراد</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-full flex items-center justify-center">
                <UserCheck className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="card-hover">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg flex items-center gap-2">
              <Plus className="w-5 h-5" />
              إجراءات سريعة
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button className="w-full justify-start" variant="outline">
              <Building2 className="w-4 h-4 mr-2" />
              إضافة مخيم جديد
            </Button>
            <Button className="w-full justify-start" variant="outline">
              <UserPlus className="w-4 h-4 mr-2" />
              تسجيل نازح
            </Button>
            <Button className="w-full justify-start" variant="outline">
              <Download className="w-4 h-4 mr-2" />
              تصدير تقرير
            </Button>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              اتجاهات الأسبوع
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm">تسجيلات جديدة</span>
                <span className="text-green-600 font-semibold">+23%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">انتقالات المخيمات</span>
                <span className="text-blue-600 font-semibold">+12%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">الاستفادة من الخدمات</span>
                <span className="text-purple-600 font-semibold">+8%</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              تنبيهات النظام
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                <AlertCircle className="w-4 h-4 text-yellow-600 mt-0.5" />
                <div className="text-sm">
                  <p className="font-medium">مخيم الأمل اقترب من الامتلاء</p>
                  <p className="text-gray-600 dark:text-gray-400">نسبة الإشغال: 95%</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <AlertCircle className="w-4 h-4 text-blue-600 mt-0.5" />
                <div className="text-sm">
                  <p className="font-medium">تحديث بيانات المخيم مطلوب</p>
                  <p className="text-gray-600 dark:text-gray-400">3 مخيمات تحتاج تحديث</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-5 h-5" />
            النشاط الأخير
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center gap-4 p-4 border rounded-lg">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm font-medium">تم تسجيل عائلة جديدة في مخيم السلام</p>
                <p className="text-xs text-gray-500">منذ 5 دقائق</p>
              </div>
            </div>
            <div className="flex items-center gap-4 p-4 border rounded-lg">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm font-medium">تم تحديث بيانات مخيم النور</p>
                <p className="text-xs text-gray-500">منذ 15 دقيقة</p>
              </div>
            </div>
            <div className="flex items-center gap-4 p-4 border rounded-lg">
              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm font-medium">تم إنشاء تقرير إحصائي جديد</p>
                <p className="text-xs text-gray-500">منذ 30 دقيقة</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Enhanced Camps Management Page
function CampsPage() {
  const [camps, setCamps] = useState([]);
  const [activeTab, setActiveTab] = useState('list');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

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

  const filteredCamps = camps.filter(camp => {
    const matchesSearch = camp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         camp.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || camp.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">إدارة المخيمات</h1>
        <Button onClick={() => setActiveTab('add')} className="gap-2">
          <Plus className="w-4 h-4" />
          إضافة مخيم جديد
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="list">قائمة المخيمات</TabsTrigger>
          <TabsTrigger value="add">إضافة مخيم</TabsTrigger>
          <TabsTrigger value="statistics">إحصائيات المخيمات</TabsTrigger>
          <TabsTrigger value="management">الإدارة المتقدمة</TabsTrigger>
        </TabsList>

        <TabsContent value="list" className="space-y-4">
          {/* Search and Filter */}
          <div className="flex gap-4">
            <div className="flex-1">
              <Input
                placeholder="البحث في المخيمات..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
              />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="تصفية حسب الحالة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع الحالات</SelectItem>
                <SelectItem value="active">نشط</SelectItem>
                <SelectItem value="inactive">غير نشط</SelectItem>
                <SelectItem value="full">ممتلئ</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Camps Grid */}
          <div className="grid gap-6">
            {filteredCamps.map((camp) => (
              <Card key={camp.id} className="card-hover">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                          <Building2 className="w-6 h-6 text-blue-600" />
                        </div>
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{camp.name}</h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-1 mt-1">
                            <Location className="w-4 h-4" />
                            {camp.location}
                          </p>
                          <div className="flex items-center gap-4 mt-3">
                            <div className="text-sm">
                              <span className="text-gray-500">السكان: </span>
                              <span className="font-semibold">{camp.current_population} / {camp.capacity}</span>
                            </div>
                            <div className="text-sm">
                              <span className="text-gray-500">المدير: </span>
                              <span className="font-medium">{camp.manager_name}</span>
                            </div>
                            <div className="text-sm">
                              <span className="text-gray-500">الهاتف: </span>
                              <span className="font-medium">{camp.contact_phone}</span>
                            </div>
                          </div>
                          <div className="mt-3">
                            <div className="flex items-center gap-2 mb-2">
                              <span className="text-sm text-gray-500">معدل الإشغال:</span>
                              <span className="text-sm font-medium">
                                {Math.round((camp.current_population / camp.capacity) * 100)}%
                              </span>
                            </div>
                            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                              <div 
                                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                                style={{ width: `${Math.min((camp.current_population / camp.capacity) * 100, 100)}%` }}
                              ></div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={camp.status === 'active' ? 'default' : 
                                    camp.status === 'full' ? 'destructive' : 'secondary'}>
                        {camp.status === 'active' ? 'نشط' : 
                         camp.status === 'full' ? 'ممتلئ' : 'غير نشط'}
                      </Badge>
                      <Button variant="outline" size="sm">
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button variant="outline" size="sm">
                        <Edit className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            {filteredCamps.length === 0 && (
              <Card>
                <CardContent className="p-8 text-center">
                  <Building2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">لا توجد مخيمات تطابق معايير البحث</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="add">
          <AddCampForm onSuccess={() => { fetchCamps(); setActiveTab('list'); }} />
        </TabsContent>

        <TabsContent value="statistics">
          <CampStatistics camps={camps} />
        </TabsContent>

        <TabsContent value="management">
          <CampManagement camps={camps} onUpdate={fetchCamps} />
        </TabsContent>
      </Tabs>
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
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(`${API}/camps`, {
        ...formData,
        latitude: parseFloat(formData.latitude),
        longitude: parseFloat(formData.longitude),
        capacity: parseInt(formData.capacity)
      });
      onSuccess();
      setFormData({
        name: '',
        location: '',
        latitude: '',
        longitude: '',
        capacity: '',
        manager_name: '',
        contact_phone: '',
        description: ''
      });
    } catch (error) {
      console.error('Failed to create camp:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>إضافة مخيم جديد</CardTitle>
        <CardDescription>
          أدخل جميع البيانات المطلوبة لتسجيل مخيم نزوح جديد في النظام
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="form-group">
              <Label htmlFor="name" className="form-label">اسم المخيم *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="form-input"
                placeholder="مثال: مخيم الأمل"
                required
              />
            </div>
            <div className="form-group">
              <Label htmlFor="location" className="form-label">الموقع *</Label>
              <Input
                id="location"
                value={formData.location}
                onChange={(e) => setFormData({...formData, location: e.target.value})}
                className="form-input"
                placeholder="المدينة، المحافظة"
                required
              />
            </div>
            <div className="form-group">
              <Label htmlFor="latitude" className="form-label">خط العرض *</Label>
              <Input
                id="latitude"
                type="number"
                step="any"
                value={formData.latitude}
                onChange={(e) => setFormData({...formData, latitude: e.target.value})}
                className="form-input"
                placeholder="32.123456"
                required
              />
            </div>
            <div className="form-group">
              <Label htmlFor="longitude" className="form-label">خط الطول *</Label>
              <Input
                id="longitude"
                type="number"
                step="any"
                value={formData.longitude}
                onChange={(e) => setFormData({...formData, longitude: e.target.value})}
                className="form-input"
                placeholder="35.123456"
                required
              />
            </div>
            <div className="form-group">
              <Label htmlFor="capacity" className="form-label">السعة القصوى *</Label>
              <Input
                id="capacity"
                type="number"
                value={formData.capacity}
                onChange={(e) => setFormData({...formData, capacity: e.target.value})}
                className="form-input"
                placeholder="1000"
                required
              />
            </div>
            <div className="form-group">
              <Label htmlFor="manager_name" className="form-label">اسم المدير *</Label>
              <Input
                id="manager_name"
                value={formData.manager_name}
                onChange={(e) => setFormData({...formData, manager_name: e.target.value})}
                className="form-input"
                placeholder="محمد أحمد"
                required
              />
            </div>
            <div className="form-group">
              <Label htmlFor="contact_phone" className="form-label">رقم الهاتف *</Label>
              <Input
                id="contact_phone"
                value={formData.contact_phone}
                onChange={(e) => setFormData({...formData, contact_phone: e.target.value})}
                className="form-input"
                placeholder="+970 59 123 4567"
                required
              />
            </div>
          </div>
          <div className="form-group">
            <Label htmlFor="description" className="form-label">الوصف</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              className="form-input min-h-[100px]"
              placeholder="وصف المخيم والخدمات المتوفرة..."
            />
          </div>
          <Button type="submit" className="w-full h-12" disabled={loading}>
            {loading ? 'جاري الحفظ...' : 'إضافة المخيم'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

// Camp Statistics Component
function CampStatistics({ camps }) {
  const chartData = {
    labels: camps.slice(0, 5).map(camp => camp.name),
    datasets: [
      {
        label: 'عدد السكان',
        data: camps.slice(0, 5).map(camp => camp.current_population),
        backgroundColor: 'rgba(59, 130, 246, 0.5)',
        borderColor: 'rgba(59, 130, 246, 1)',
        borderWidth: 1,
      },
      {
        label: 'السعة القصوى',
        data: camps.slice(0, 5).map(camp => camp.capacity),
        backgroundColor: 'rgba(16, 185, 129, 0.5)',
        borderColor: 'rgba(16, 185, 129, 1)',
        borderWidth: 1,
      },
    ],
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>إحصائيات المخيمات</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-96">
            <Bar data={chartData} options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: {
                  position: 'top',
                },
                title: {
                  display: true,
                  text: 'مقارنة السكان والسعة للمخيمات'
                },
              },
            }} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Camp Management Component
function CampManagement({ camps, onUpdate }) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>الإدارة المتقدمة للمخيمات</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-500">قيد التطوير - إدارة متقدمة للمخيمات</p>
        </CardContent>
      </Card>
    </div>
  );
}

// Enhanced Refugees Page
function RefugeesPage() {
  const [refugees, setRefugees] = useState([]);
  const [camps, setCamps] = useState([]);
  const [activeTab, setActiveTab] = useState('list');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchRefugees();
    fetchCamps();
  }, []);

  const fetchRefugees = async () => {
    try {
      const response = await axios.get(`${API}/refugees`);
      setRefugees(response.data);
    } catch (error) {
      console.error('Failed to fetch refugees:', error);
    }
  };

  const fetchCamps = async () => {
    try {
      const response = await axios.get(`${API}/camps`);
      setCamps(response.data);
    } catch (error) {
      console.error('Failed to fetch camps:', error);
    }
  };

  const filteredRefugees = refugees.filter(refugee => 
    refugee.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    refugee.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    refugee.id_number.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">إدارة النازحين والعائلات</h1>
        <Button onClick={() => setActiveTab('add')} className="gap-2">
          <UserPlus className="w-4 h-4" />
          تسجيل نازح جديد
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="list">قائمة النازحين</TabsTrigger>
          <TabsTrigger value="add">تسجيل نازح</TabsTrigger>
          <TabsTrigger value="families">إدارة العائلات</TabsTrigger>
          <TabsTrigger value="search">البحث المتقدم</TabsTrigger>
        </TabsList>

        <TabsContent value="list" className="space-y-4">
          <div className="flex gap-4">
            <Input
              placeholder="البحث في النازحين..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1"
            />
            <Button variant="outline" className="gap-2">
              <Filter className="w-4 h-4" />
              تصفية
            </Button>
          </div>

          <div className="grid gap-4">
            {filteredRefugees.map((refugee) => (
              <Card key={refugee.id} className="card-hover">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
                        <Users className="w-6 h-6 text-green-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                          {refugee.first_name} {refugee.last_name}
                        </h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-3 text-sm">
                          <div>
                            <span className="text-gray-500">العمر: </span>
                            <span className="font-medium">{refugee.age} سنة</span>
                          </div>
                          <div>
                            <span className="text-gray-500">الجنسية: </span>
                            <span className="font-medium">{refugee.nationality}</span>
                          </div>
                          <div>
                            <span className="text-gray-500">رقم الهوية: </span>
                            <span className="font-medium">{refugee.id_number}</span>
                          </div>
                          <div>
                            <span className="text-gray-500">الجنس: </span>
                            <span className="font-medium">{refugee.gender === 'male' ? 'ذكر' : 'أنثى'}</span>
                          </div>
                        </div>
                        {refugee.phone && (
                          <div className="mt-2 text-sm">
                            <span className="text-gray-500">الهاتف: </span>
                            <span className="font-medium">{refugee.phone}</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">
                        {camps.find(camp => camp.id === refugee.camp_id)?.name || 'غير محدد'}
                      </Badge>
                      <Button variant="outline" size="sm">
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button variant="outline" size="sm">
                        <Edit className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="add">
          <AddRefugeeForm camps={camps} onSuccess={() => { fetchRefugees(); setActiveTab('list'); }} />
        </TabsContent>

        <TabsContent value="families">
          <FamilyManagement />
        </TabsContent>

        <TabsContent value="search">
          <AdvancedSearch />
        </TabsContent>
      </Tabs>
    </div>
  );
}

// Add Refugee Form
function AddRefugeeForm({ camps, onSuccess }) {
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    age: '',
    gender: '',
    nationality: '',
    id_number: '',
    camp_id: '',
    phone: '',
    medical_conditions: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(`${API}/refugees`, {
        ...formData,
        age: parseInt(formData.age)
      });
      onSuccess();
    } catch (error) {
      console.error('Failed to create refugee:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>تسجيل نازح جديد</CardTitle>
        <CardDescription>أدخل البيانات الشخصية للنازح</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="first_name">الاسم الأول *</Label>
              <Input
                id="first_name"
                value={formData.first_name}
                onChange={(e) => setFormData({...formData, first_name: e.target.value})}
                required
              />
            </div>
            <div>
              <Label htmlFor="last_name">اسم العائلة *</Label>
              <Input
                id="last_name"
                value={formData.last_name}
                onChange={(e) => setFormData({...formData, last_name: e.target.value})}
                required
              />
            </div>
            <div>
              <Label htmlFor="age">العمر *</Label>
              <Input
                id="age"
                type="number"
                value={formData.age}
                onChange={(e) => setFormData({...formData, age: e.target.value})}
                required
              />
            </div>
            <div>
              <Label htmlFor="gender">الجنس *</Label>
              <Select value={formData.gender} onValueChange={(value) => setFormData({...formData, gender: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="اختر الجنس" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">ذكر</SelectItem>
                  <SelectItem value="female">أنثى</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="nationality">الجنسية *</Label>
              <Input
                id="nationality"
                value={formData.nationality}
                onChange={(e) => setFormData({...formData, nationality: e.target.value})}
                required
              />
            </div>
            <div>
              <Label htmlFor="id_number">رقم الهوية *</Label>
              <Input
                id="id_number"
                value={formData.id_number}
                onChange={(e) => setFormData({...formData, id_number: e.target.value})}
                required
              />
            </div>
            <div>
              <Label htmlFor="camp_id">المخيم *</Label>
              <Select value={formData.camp_id} onValueChange={(value) => setFormData({...formData, camp_id: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="اختر المخيم" />
                </SelectTrigger>
                <SelectContent>
                  {camps.map(camp => (
                    <SelectItem key={camp.id} value={camp.id}>{camp.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="phone">رقم الهاتف</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
              />
            </div>
          </div>
          <div>
            <Label htmlFor="medical_conditions">الحالة الصحية</Label>
            <Textarea
              id="medical_conditions"
              value={formData.medical_conditions}
              onChange={(e) => setFormData({...formData, medical_conditions: e.target.value})}
              placeholder="أي حالات صحية خاصة..."
            />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'جاري الحفظ...' : 'تسجيل النازح'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

// Family Management Component
function FamilyManagement() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>إدارة العائلات</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-gray-500">قيد التطوير - إدارة العائلات</p>
      </CardContent>
    </Card>
  );
}

// Advanced Search Component
function AdvancedSearch() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>البحث المتقدم</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-gray-500">قيد التطوير - البحث المتقدم</p>
      </CardContent>
    </Card>
  );
}

// Enhanced Statistics Page
function StatisticsPage() {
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

  const chartData = {
    labels: stats.camp_populations.map(camp => camp.camp_name),
    datasets: [
      {
        label: 'عدد النازحين',
        data: stats.camp_populations.map(camp => camp.population),
        backgroundColor: [
          'rgba(59, 130, 246, 0.8)',
          'rgba(16, 185, 129, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(239, 68, 68, 0.8)',
          'rgba(139, 92, 246, 0.8)',
        ],
        borderWidth: 0,
      },
    ],
  };

  const genderData = {
    labels: ['ذكور', 'إناث'],
    datasets: [
      {
        data: [stats.gender_distribution.male, stats.gender_distribution.female],
        backgroundColor: ['rgba(59, 130, 246, 0.8)', 'rgba(236, 72, 153, 0.8)'],
        borderWidth: 0,
      },
    ],
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.text('تقرير إحصائيات المخيمات', 20, 20);
    doc.text(`إجمالي المخيمات: ${stats.total_camps}`, 20, 40);
    doc.text(`إجمالي النازحين: ${stats.total_refugees}`, 20, 50);
    doc.text(`المخيمات النشطة: ${stats.active_camps}`, 20, 60);
    doc.save('camp-statistics.pdf');
  };

  const exportToExcel = () => {
    const ws = XLSX.utils.json_to_sheet(stats.camp_populations);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Camp Statistics');
    XLSX.writeFile(wb, 'camp-statistics.xlsx');
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">الإحصائيات والتقارير</h1>
        <div className="flex gap-2">
          <Button onClick={exportToPDF} variant="outline" className="gap-2">
            <Download className="w-4 h-4" />
            تصدير PDF
          </Button>
          <Button onClick={exportToExcel} variant="outline" className="gap-2">
            <Download className="w-4 h-4" />
            تصدير Excel
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="chart-container">
          <CardHeader>
            <CardTitle>توزيع النازحين حسب المخيمات</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <Bar data={chartData} options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { display: false },
                },
              }} />
            </div>
          </CardContent>
        </Card>

        <Card className="chart-container">
          <CardHeader>
            <CardTitle>توزيع النازحين حسب الجنس</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <Pie data={genderData} options={{
                responsive: true,
                maintainAspectRatio: false,
              }} />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>تقرير مفصل</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center p-4 border rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{stats.total_camps}</div>
                <div className="text-sm text-gray-500">إجمالي المخيمات</div>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <div className="text-2xl font-bold text-green-600">{stats.total_refugees}</div>
                <div className="text-sm text-gray-500">إجمالي النازحين</div>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <div className="text-2xl font-bold text-orange-600">{stats.total_capacity}</div>
                <div className="text-sm text-gray-500">إجمالي السعة</div>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <div className="text-2xl font-bold text-purple-600">
                  {Math.round((stats.total_refugees / stats.total_capacity) * 100)}%
                </div>
                <div className="text-sm text-gray-500">معدل الإشغال</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Interactive Map Page
function MapPage() {
  const [camps, setCamps] = useState([]);
  const [selectedCamp, setSelectedCamp] = useState(null);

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
        <h1 className="text-2xl font-bold">الخريطة التفاعلية للمخيمات</h1>
        <div className="flex gap-2">
          <Badge variant="outline" className="gap-2">
            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
            مخيمات نشطة
          </Badge>
          <Badge variant="outline" className="gap-2">
            <div className="w-3 h-3 bg-gray-400 rounded-full"></div>
            مخيمات غير نشطة
          </Badge>
        </div>
      </div>

      <Card className="map-container">
        <CardContent className="p-0">
          <MapContainer 
            center={[31.5, 35.0]} 
            zoom={8} 
            style={{ height: '500px', width: '100%' }}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />
            {camps.map((camp) => (
              <Marker 
                key={camp.id}
                position={[camp.latitude, camp.longitude]}
                eventHandlers={{
                  click: () => setSelectedCamp(camp)
                }}
              >
                <Popup>
                  <div className="p-2">
                    <h3 className="font-semibold text-lg">{camp.name}</h3>
                    <p className="text-sm text-gray-600">{camp.location}</p>
                    <div className="mt-2 space-y-1">
                      <p className="text-sm">
                        <strong>السكان:</strong> {camp.current_population} / {camp.capacity}
                      </p>
                      <p className="text-sm">
                        <strong>المدير:</strong> {camp.manager_name}
                      </p>
                      <p className="text-sm">
                        <strong>الهاتف:</strong> {camp.contact_phone}
                      </p>
                      <Badge 
                        variant={camp.status === 'active' ? 'default' : 'secondary'}
                        className="text-xs"
                      >
                        {camp.status === 'active' ? 'نشط' : 'غير نشط'}
                      </Badge>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </CardContent>
      </Card>

      {selectedCamp && (
        <Card>
          <CardHeader>
            <CardTitle>تفاصيل المخيم المحدد</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-xl font-semibold">{selectedCamp.name}</h3>
                <p className="text-gray-600 mt-1">{selectedCamp.location}</p>
                <div className="mt-4 space-y-2">
                  <p><strong>السعة:</strong> {selectedCamp.capacity} شخص</p>
                  <p><strong>السكان الحاليون:</strong> {selectedCamp.current_population} شخص</p>
                  <p><strong>المدير:</strong> {selectedCamp.manager_name}</p>
                  <p><strong>الهاتف:</strong> {selectedCamp.contact_phone}</p>
                </div>
              </div>
              <div>
                <h4 className="font-semibold mb-2">معدل الإشغال</h4>
                <div className="w-full bg-gray-200 rounded-full h-4 mb-2">
                  <div 
                    className="bg-blue-600 h-4 rounded-full"
                    style={{ width: `${Math.min((selectedCamp.current_population / selectedCamp.capacity) * 100, 100)}%` }}
                  ></div>
                </div>
                <p className="text-sm text-gray-600">
                  {Math.round((selectedCamp.current_population / selectedCamp.capacity) * 100)}% من السعة القصوى
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// Settings Page
function SettingsPage() {
  const { user } = React.useContext(AuthContext);
  const [users, setUsers] = useState([]);
  const [activeTab, setActiveTab] = useState('users');

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchUsers();
    }
  }, [user]);

  const fetchUsers = async () => {
    try {
      const response = await axios.get(`${API}/users`);
      setUsers(response.data);
    } catch (error) {
      console.error('Failed to fetch users:', error);
    }
  };
  
  if (user?.role !== 'admin') {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <AlertCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">ليس لديك صلاحية للوصول إلى الإعدادات</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">إعدادات النظام</h1>
      
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="users">إدارة المستخدمين</TabsTrigger>
          <TabsTrigger value="system">إعدادات النظام</TabsTrigger>
          <TabsTrigger value="security">الأمان</TabsTrigger>
        </TabsList>

        <TabsContent value="users">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>المستخدمون</CardTitle>
                <Button className="gap-2">
                  <UserPlus className="w-4 h-4" />
                  إضافة مستخدم جديد
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {users.map((user) => (
                  <div key={user.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <h3 className="font-semibold">{user.full_name}</h3>
                      <p className="text-sm text-gray-600">{user.email}</p>
                      <Badge variant={user.role === 'admin' ? 'default' : 'secondary'} className="mt-1">
                        {user.role === 'admin' ? 'مدير' : 'مستخدم'}
                      </Badge>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button variant="outline" size="sm" className="text-red-600">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="system">
          <Card>
            <CardHeader>
              <CardTitle>إعدادات النظام العامة</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-500">قيد التطوير - إعدادات النظام</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle>إعدادات الأمان</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-500">قيد التطوير - إعدادات الأمان</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default App;