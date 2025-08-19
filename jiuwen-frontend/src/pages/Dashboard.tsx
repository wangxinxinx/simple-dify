import React from 'react';
import {
  Typography,
  Grid,
  Card,
  CardContent,
  Box,
  Button,
  Chip,
  LinearProgress,
} from '@mui/material';
import {
  SmartToy as AgentIcon,
  AccountTree as WorkflowIcon,
  Analytics as AnalyticsIcon,
  Add as AddIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();

  const stats = [
    { title: '智能体', count: 12, icon: <AgentIcon />, color: '#1e293b' },
    { title: '工作流', count: 8, icon: <WorkflowIcon />, color: '#334155' },
    { title: '今日调用', count: 1256, icon: <AnalyticsIcon />, color: '#475569' },
  ];

  const recentAgents = [
    { name: '客服助手', type: '对话型', status: '运行中', usage: 85 },
    { name: '文档分析', type: '分析型', status: '运行中', usage: 92 },
    { name: '代码生成器', type: '生成型', status: '暂停', usage: 67 },
  ];

  const recentWorkflows = [
    { name: '内容审核流程', nodes: 8, status: '活跃', lastRun: '2小时前' },
    { name: '数据处理管道', nodes: 12, status: '活跃', lastRun: '30分钟前' },
    { name: '邮件自动化', nodes: 6, status: '草稿', lastRun: '昨天' },
  ];

  return (
    <Box>
      {/* 页面头部 */}
      <Box sx={{ 
        mb: 4,
        background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)',
        borderRadius: 3,
        p: 4,
        color: 'white',
        position: 'relative',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23ffffff" fill-opacity="0.1"%3E%3Cpath d="m36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
        },
      }}>
        <Box sx={{ position: 'relative', zIndex: 1 }}>
          <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 1 }}>
            欢迎回到 Jiuwen
          </Typography>
          <Typography variant="h6" sx={{ opacity: 0.9 }}>
            AI 应用开发平台 - 让智能体和工作流为您工作
          </Typography>
        </Box>
      </Box>
      
      {/* 统计卡片 */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {stats.map((stat, index) => (
          <Grid item xs={12} sm={6} md={4} key={index}>
            <Card sx={{ 
              height: '100%', 
              background: `linear-gradient(135deg, ${stat.color}15 0%, ${stat.color}05 100%)`,
              border: `1px solid ${stat.color}20`,
              position: 'relative',
              overflow: 'hidden',
            }}>
              <Box sx={{
                position: 'absolute',
                top: -20,
                right: -20,
                width: 80,
                height: 80,
                borderRadius: '50%',
                background: `${stat.color}10`,
              }} />
              <CardContent sx={{ p: 3, position: 'relative', zIndex: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Box sx={{ 
                    color: stat.color, 
                    fontSize: 40,
                    mr: 2,
                    p: 1,
                    borderRadius: 2,
                    backgroundColor: `${stat.color}15`,
                  }}>
                    {stat.icon}
                  </Box>
                  <Box>
                    <Typography variant="h4" sx={{ fontWeight: 'bold', color: stat.color, mb: 0.5 }}>
                      {stat.count.toLocaleString()}
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 600, color: 'text.primary' }}>
                      {stat.title}
                    </Typography>
                  </Box>
                </Box>
                <Box sx={{ 
                  height: 4,
                  borderRadius: 2,
                  backgroundColor: `${stat.color}20`,
                  position: 'relative',
                  overflow: 'hidden',
                }}>
                  <Box sx={{
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    height: '100%',
                    width: '70%',
                    backgroundColor: stat.color,
                    borderRadius: 2,
                  }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        {/* 最近的智能体 */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                  最近的智能体
                </Typography>
                <Button
                  startIcon={<AddIcon />}
                  variant="outlined"
                  size="small"
                  onClick={() => navigate('/agents')}
                >
                  新建
                </Button>
              </Box>
              {recentAgents.map((agent, index) => (
                <Box key={index} sx={{ mb: 2, p: 2, border: '1px solid #e0e0e0', borderRadius: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                      {agent.name}
                    </Typography>
                    <Chip
                      label={agent.status}
                      color={agent.status === '运行中' ? 'success' : 'default'}
                      size="small"
                    />
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    类型: {agent.type}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                      使用率:
                    </Typography>
                    <LinearProgress
                      variant="determinate"
                      value={agent.usage}
                      sx={{ flexGrow: 1, height: 6, borderRadius: 3 }}
                    />
                    <Typography variant="body2" color="text.secondary">
                      {agent.usage}%
                    </Typography>
                  </Box>
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>

        {/* 最近的工作流 */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                  最近的工作流
                </Typography>
                <Button
                  startIcon={<AddIcon />}
                  variant="outlined"
                  size="small"
                  onClick={() => navigate('/workflows')}
                >
                  新建
                </Button>
              </Box>
              {recentWorkflows.map((workflow, index) => (
                <Box key={index} sx={{ mb: 2, p: 2, border: '1px solid #e0e0e0', borderRadius: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                      {workflow.name}
                    </Typography>
                    <Chip
                      label={workflow.status}
                      color={workflow.status === '活跃' ? 'success' : 'default'}
                      size="small"
                    />
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    节点数: {workflow.nodes}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    最后运行: {workflow.lastRun}
                  </Typography>
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;