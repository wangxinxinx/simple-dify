import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Layout from './components/Layout/Layout';
import Dashboard from './pages/Dashboard';
import AgentDevelopment from './pages/AgentDevelopment';
import DifyStandardWorkflowEditor from './components/Workflow/DifyStandardWorkflowEditor';
import Settings from './pages/Settings';
import ChatTest from './pages/ChatTest';
import Templates from './pages/Templates';
import Login from './pages/Login';
import ProtectedRoute from './components/Auth/ProtectedRoute';
import { AuthProvider } from './contexts/AuthContext';
import './App.css';
import PromptDevelopment from './pages/PromptDevelopment';
import PromptWorkbench from './pages/PromptWorkbench';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1e293b',      // 深蓝灰色 - 商务主色
      light: '#475569',     // 中灰蓝
      dark: '#0f172a',      // 深色
    },
    secondary: {
      main: '#64748b',      // 中性灰色
      light: '#94a3b8',     // 浅灰
      dark: '#334155',      // 深灰
    },
    background: {
      default: '#f8fafc',   // 极浅灰背景
      paper: '#ffffff',     // 纯白卡片
    },
    text: {
      primary: '#0f172a',   // 深色文字
      secondary: '#64748b', // 中性灰文字
    },
    divider: '#e2e8f0',     // 分割线颜色
    grey: {
      50: '#f8fafc',
      100: '#f1f5f9',
      200: '#e2e8f0',
      300: '#cbd5e1',
      400: '#94a3b8',
      500: '#64748b',
      600: '#475569',
      700: '#334155',
      800: '#1e293b',
      900: '#0f172a',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h4: {
      fontWeight: 700,
      letterSpacing: '-0.025em',
    },
    h5: {
      fontWeight: 600,
      letterSpacing: '-0.025em',
    },
    h6: {
      fontWeight: 600,
      letterSpacing: '-0.025em',
    },
    button: {
      textTransform: 'none',
      fontWeight: 600,
    },
  },
  shape: {
    borderRadius: 12,
  },
  shadows: [
    'none',
    '0px 1px 3px rgba(0, 0, 0, 0.05)',
    '0px 4px 6px rgba(0, 0, 0, 0.05)',
    '0px 5px 15px rgba(0, 0, 0, 0.08)',
    '0px 10px 24px rgba(0, 0, 0, 0.08)',
    '0px 15px 35px rgba(0, 0, 0, 0.08)',
    '0px 20px 40px rgba(0, 0, 0, 0.08)',
    ...Array(18).fill('0px 25px 50px rgba(0, 0, 0, 0.1)'),
  ] as any,
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: '0px 1px 3px rgba(0, 0, 0, 0.05)',
          border: '1px solid #E2E8F0',
          '&:hover': {
            boxShadow: '0px 4px 6px rgba(0, 0, 0, 0.05)',
            transform: 'translateY(-1px)',
            transition: 'all 0.2s ease-in-out',
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          padding: '10px 20px',
        },
        contained: {
          boxShadow: '0px 1px 3px rgba(0, 0, 0, 0.1)',
          '&:hover': {
            boxShadow: '0px 4px 6px rgba(0, 0, 0, 0.15)',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
      },
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/*" element={
              <ProtectedRoute>
                <Layout>
                  <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/agents" element={<AgentDevelopment />} />
                    <Route path="/workflows" element={<DifyStandardWorkflowEditor />} />
                    <Route path="/settings" element={<Settings />} />
                    <Route path="/chat" element={<ChatTest />} />
                    <Route path="/templates" element={<Templates />} />
                    <Route path="/prompt" element={<PromptDevelopment />} />
                    <Route path="/prompt/:id" element={<PromptWorkbench />} />
                  </Routes>
                </Layout>
              </ProtectedRoute>
            } />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;