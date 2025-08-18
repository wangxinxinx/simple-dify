import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Layout from './components/Layout/Layout';
import Dashboard from './pages/Dashboard';
import AgentDevelopment from './pages/AgentDevelopment';
import WorkflowEditor from './pages/WorkflowEditor';
import Settings from './pages/Settings';
import ChatTest from './pages/ChatTest';
import Templates from './pages/Templates';
import './App.css';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
    background: {
      default: '#f5f5f5',
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/agents" element={<AgentDevelopment />} />
            <Route path="/workflows" element={<WorkflowEditor />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/chat" element={<ChatTest />} />
            <Route path="/templates" element={<Templates />} />
          </Routes>
        </Layout>
      </Router>
    </ThemeProvider>
  );
}

export default App;