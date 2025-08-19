import React from 'react';
import {
  Box,
  Typography,
  Button,
  Chip,
  Paper,
  Divider,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  AccessTime as AccessTimeIcon,
  CompareArrows as CompareIcon,
  History as HistoryIcon,
  Publish as PublishIcon,
} from '@mui/icons-material';

interface PromptToolbarProps {
  promptName: string;
  isSubmitted: boolean;
  lastSavedTime: string;
  freeCompareMode?: boolean;
  onBack: () => void;
  onEnterFreeCompareMode: () => void;
  onViewVersionHistory: () => void;
  onSubmitNewVersion: () => void;
}

const PromptToolbar: React.FC<PromptToolbarProps> = ({
  promptName,
  isSubmitted,
  lastSavedTime,
  freeCompareMode = false,
  onBack,
  onEnterFreeCompareMode,
  onViewVersionHistory,
  onSubmitNewVersion,
}) => {
  return (
    <Paper
      sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '12px 24px',
        mb: 3,
        borderRadius: 2,
        border: '1px solid #e2e8f0',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
        backgroundColor: '#ffffff',
      }}
    >
      {/* 左侧区域 */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        {/* 返回按钮 */}
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={onBack}
          variant="outlined"
          size="small"
          sx={{
            borderColor: '#d1d5db',
            color: '#6b7280',
            '&:hover': {
              borderColor: '#9ca3af',
              backgroundColor: '#f9fafb',
            },
          }}
        >
          返回
        </Button>

        <Divider orientation="vertical" flexItem sx={{ mx: 1 }} />

        {/* Prompt 名称 */}
        <Typography
          variant="h6"
          sx={{
            fontWeight: 600,
            color: '#1e293b',
            fontSize: '1.1rem',
          }}
        >
          {promptName}
        </Typography>

        {/* 提交状态指示器 */}
        <Chip
          label={isSubmitted ? '已提交' : '修改未提交'}
          size="small"
          color={isSubmitted ? 'success' : 'warning'}
          sx={{
            fontWeight: 500,
            fontSize: '0.75rem',
          }}
        />

        {/* 草稿保存时间 */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <AccessTimeIcon sx={{ fontSize: 16, color: '#6b7280' }} />
          <Typography
            variant="body2"
            sx={{
              color: '#6b7280',
              fontSize: '0.8rem',
            }}
          >
            上次保存：{lastSavedTime}
          </Typography>
        </Box>
      </Box>

      {/* 右侧操作按钮 */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Button
          startIcon={<CompareIcon />}
          onClick={onEnterFreeCompareMode}
          variant={freeCompareMode ? "contained" : "outlined"}
          size="small"
          sx={{
            borderColor: freeCompareMode ? '#1e293b' : '#d1d5db',
            backgroundColor: freeCompareMode ? '#1e293b' : 'transparent',
            color: freeCompareMode ? 'white' : '#374151',
            '&:hover': {
              borderColor: '#9ca3af',
              backgroundColor: freeCompareMode ? '#0f172a' : '#f9fafb',
            },
          }}
        >
          {freeCompareMode ? '退出对比模式' : '进入自由对比模式'}
        </Button>

        <Button
          startIcon={<HistoryIcon />}
          onClick={onViewVersionHistory}
          variant="outlined"
          size="small"
          sx={{
            borderColor: '#d1d5db',
            color: '#374151',
            '&:hover': {
              borderColor: '#9ca3af',
              backgroundColor: '#f9fafb',
            },
          }}
        >
          版本记录
        </Button>

        <Button
          startIcon={<PublishIcon />}
          onClick={onSubmitNewVersion}
          variant="contained"
          size="small"
          sx={{
            backgroundColor: '#1e293b',
            color: 'white',
            fontWeight: 600,
            '&:hover': {
              backgroundColor: '#0f172a',
            },
            '&:disabled': {
              backgroundColor: '#9ca3af',
            },
          }}
        >
          提交新版本
        </Button>
      </Box>
    </Paper>
  );
};

export default PromptToolbar;
