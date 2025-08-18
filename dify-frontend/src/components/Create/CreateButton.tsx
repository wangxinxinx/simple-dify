import React, { useState } from 'react';
import {
  Fab,
  SpeedDial,
  SpeedDialAction,
  SpeedDialIcon,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Avatar,
  Chip,
} from '@mui/material';
import {
  Add as AddIcon,
  SmartToy as AgentIcon,
  AccountTree as WorkflowIcon,
  Close as CloseIcon,
  AutoAwesome as MagicIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

interface CreateOption {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  path: string;
  type: 'agent' | 'workflow';
  features: string[];
}

const CreateButton: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const navigate = useNavigate();

  const createOptions: CreateOption[] = [
    {
      id: 'agent',
      title: '创建智能体',
      description: '构建专业的AI智能体，处理对话、分析和生成任务',
      icon: <AgentIcon />,
      color: '#2196f3',
      path: '/agents',
      type: 'agent',
      features: ['自然语言对话', '智能分析', '内容生成', '多模型支持'],
    },
    {
      id: 'workflow',
      title: '创建工作流',
      description: '设计自动化工作流程，连接多个AI服务和工具',
      icon: <WorkflowIcon />,
      color: '#4caf50',
      path: '/workflows',
      type: 'workflow',
      features: ['可视化编辑', '拖拽操作', '多节点连接', '自动执行'],
    },
  ];

  const handleSpeedDialClick = () => {
    setDialogOpen(true);
    setOpen(false);
  };

  const handleCreateOption = (option: CreateOption) => {
    setDialogOpen(false);
    navigate(option.path);
    // 可以传递参数来直接打开创建对话框
    setTimeout(() => {
      // 触发对应页面的创建功能
      const event = new CustomEvent('openCreateDialog', { 
        detail: { type: option.type } 
      });
      window.dispatchEvent(event);
    }, 100);
  };

  const speedDialActions = [
    {
      icon: <AgentIcon />,
      name: '智能体',
      onClick: () => handleCreateOption(createOptions[0]),
    },
    {
      icon: <WorkflowIcon />,
      name: '工作流',
      onClick: () => handleCreateOption(createOptions[1]),
    },
  ];

  return (
    <>
      {/* 悬浮创建按钮 */}
      <SpeedDial
        ariaLabel="创建新项目"
        sx={{ 
          position: 'fixed', 
          bottom: 24, 
          right: 24,
          '& .MuiFab-primary': {
            background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)',
            boxShadow: '0 3px 15px 2px rgba(33, 203, 243, .3)',
          }
        }}
        icon={<SpeedDialIcon icon={<AddIcon />} openIcon={<CloseIcon />} />}
        onClose={() => setOpen(false)}
        onOpen={() => setOpen(true)}
        open={open}
        direction="up"
      >
        {speedDialActions.map((action) => (
          <SpeedDialAction
            key={action.name}
            icon={action.icon}
            tooltipTitle={action.name}
            onClick={action.onClick}
            sx={{
              '& .MuiFab-primary': {
                backgroundColor: action.name === '智能体' ? '#2196f3' : '#4caf50',
                '&:hover': {
                  backgroundColor: action.name === '智能体' ? '#1976d2' : '#388e3c',
                },
              },
            }}
          />
        ))}
      </SpeedDial>

      {/* 创建选择对话框 */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
          },
        }}
      >
        <DialogTitle sx={{ textAlign: 'center', pb: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
            <MagicIcon sx={{ color: '#2196f3', fontSize: 28 }} />
            <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#1976d2' }}>
              创建新项目
            </Typography>
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            选择您要创建的项目类型
          </Typography>
        </DialogTitle>
        
        <DialogContent sx={{ pt: 2 }}>
          <Grid container spacing={3}>
            {createOptions.map((option) => (
              <Grid item xs={12} md={6} key={option.id}>
                <Card
                  sx={{
                    height: '100%',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    border: '2px solid transparent',
                    background: 'rgba(255, 255, 255, 0.9)',
                    backdropFilter: 'blur(10px)',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: '0 8px 25px rgba(0,0,0,0.15)',
                      border: `2px solid ${option.color}`,
                    },
                  }}
                  onClick={() => handleCreateOption(option)}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <Avatar
                        sx={{
                          bgcolor: option.color,
                          width: 56,
                          height: 56,
                          mr: 2,
                          boxShadow: `0 4px 14px ${option.color}40`,
                        }}
                      >
                        {option.icon}
                      </Avatar>
                      <Box>
                        <Typography variant="h6" sx={{ fontWeight: 'bold', color: option.color }}>
                          {option.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {option.type === 'agent' ? 'AI 智能体' : '自动化流程'}
                        </Typography>
                      </Box>
                    </Box>
                    
                    <Typography variant="body1" sx={{ mb: 2, lineHeight: 1.6 }}>
                      {option.description}
                    </Typography>
                    
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {option.features.map((feature, index) => (
                        <Chip
                          key={index}
                          label={feature}
                          size="small"
                          sx={{
                            backgroundColor: `${option.color}15`,
                            color: option.color,
                            fontWeight: 500,
                          }}
                        />
                      ))}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </DialogContent>
        
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button
            onClick={() => setDialogOpen(false)}
            sx={{ 
              color: 'text.secondary',
              '&:hover': { backgroundColor: 'rgba(0,0,0,0.04)' }
            }}
          >
            取消
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default CreateButton;