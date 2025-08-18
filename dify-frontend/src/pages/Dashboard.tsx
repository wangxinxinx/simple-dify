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
    { title: '智能体', count: 12, icon: <AgentIcon />, color: '#1976d2' },
    { title: '工作流', count: 8, icon: <WorkflowIcon />, color: '#2e7d32' },
    { title: '今日调用', count: 1256, icon: <AnalyticsIcon />, color: '#ed6c02' },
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
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold', color: '#1976d2' }}>
        仪表板
      </Typography>
      
      {/* 统计卡片 */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {stats.map((stat, index) => (
          <Grid item xs={12} sm={6} md={4} key={index}>
            <Card sx={{ height: '100%', display: 'flex', alignItems: 'center', p: 2 }}>
              <Box sx={{ color: stat.color, mr: 2, fontSize: 40 }}>
                {stat.icon}
              </Box>
              <CardContent sx={{ p: 0 }}>
                <Typography variant="h4" sx={{ fontWeight: 'bold', color: stat.color }}>
                  {stat.count}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {stat.title}
                </Typography>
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