import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Layout, Spin } from 'antd';
import { Suspense, lazy } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { LoadingProvider } from './contexts/LoadingContext';
import HeaderComponent from './components/Header/Header';
import Footer from './components/Footer/Footer';
import './App.css';

const { Content } = Layout;

// Lazy load components for better performance
const Home = lazy(() => import('./pages/Home/Home'));
const Dashboard = lazy(() => import('./pages/Dashboard/Dashboard'));
const Tasks = lazy(() => import('./pages/Tasks/Tasks'));
const TimeTable = lazy(() => import('./pages/TimeTable/TimeTable'));
const About = lazy(() => import('./pages/About/About'));
const Login = lazy(() => import('./pages/Login/Login'));
const Register = lazy(() => import('./pages/Register/Register'));

// Navigation routes for Header component
export const navigationRoutes = [
  {
    key: '/',
    path: '/',
    label: 'Home',
  },
  {
    key: '/dashboard',
    path: '/dashboard',
    label: 'Dashboard',
  },
  {
    key: '/tasks',
    path: '/tasks',
    label: 'My Tasks',
  },
  {
    key: '/timetable',
    path: '/timetable',
    label: 'TimeTable',
  },
  {
    key: '/about',
    path: '/about',
    label: 'About',
  },
];

function App() {
  return (
    <AuthProvider>
      <LoadingProvider>
        <Router>
          <Layout className="layout">
            <HeaderComponent />
            <Content style={{ minHeight: 'calc(100vh - 128px)' }}>
              <Suspense fallback={
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'center', 
                  alignItems: 'center', 
                  minHeight: '400px' 
                }}>
                  <Spin size="large" />
                </div>
              }>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/tasks" element={<Tasks />} />
                  <Route path="/timetable" element={<TimeTable />} />
                  <Route path="/about" element={<About />} />
                  {/* Catch-all route for 404 */}
                  <Route path="*" element={<Home />} />
                </Routes>
              </Suspense>
            </Content>
            <Footer />
          </Layout>
        </Router>
      </LoadingProvider>
    </AuthProvider>
  );
}

export default App;