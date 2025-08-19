import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Snackbar,
} from '@mui/material';
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon, Search as SearchIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

interface Prompt {
  id: string;
  name: string;
  description: string;
  content: string;
  updatedAt: string;
}

const mockPrompts: Prompt[] = [
  {
    id: '1',
    name: '客服问候',
    description: '用于客服机器人开场白',
    content: '您好，请问有什么可以帮您？',
    updatedAt: '2024-06-01 10:00',
  },
  {
    id: '2',
    name: '技术支持',
    description: '技术支持场景的标准回复',
    content: '请详细描述您的技术问题，我们会尽快协助您。',
    updatedAt: '2024-06-02 09:30',
  },
];

const PromptDevelopment: React.FC = () => {
  const [prompts, setPrompts] = useState<Prompt[]>(mockPrompts);
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [editPrompt, setEditPrompt] = useState<Prompt | null>(null);
  const [form, setForm] = useState<Partial<Prompt>>({ name: '', description: '', content: '' });
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string }>({ open: false, message: '' });
  const navigate = useNavigate();

  const filteredPrompts = prompts.filter(
    (p) =>
      p.name.includes(search) ||
      p.description.includes(search) ||
      p.content.includes(search)
  );

  const handleOpen = (prompt?: Prompt) => {
    if (prompt) {
      setEditPrompt(prompt);
      setForm(prompt);
    } else {
      setEditPrompt(null);
      setForm({ name: '', description: '', content: '' });
    }
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setEditPrompt(null);
    setForm({ name: '', description: '', content: '' });
  };

  const handleSave = () => {
    if (!form.name || !form.content) {
      setSnackbar({ open: true, message: '名称和内容不能为空' });
      return;
    }
    if (editPrompt) {
      setPrompts((prev) =>
        prev.map((p) =>
          p.id === editPrompt.id
            ? { ...p, ...form, updatedAt: new Date().toLocaleString() }
            : p
        )
      );
      setSnackbar({ open: true, message: '修改成功' });
    } else {
      setPrompts((prev) => [
        {
          id: Date.now().toString(),
          name: form.name!,
          description: form.description || '',
          content: form.content!,
          updatedAt: new Date().toLocaleString(),
        },
        ...prev,
      ]);
      setSnackbar({ open: true, message: '创建成功' });
    }
    handleClose();
  };

  const handleDelete = (id: string) => {
    setPrompts((prev) => prev.filter((p) => p.id !== id));
    setSnackbar({ open: true, message: '删除成功' });
  };

  const handleRowClick = (promptId: string) => {
    navigate(`/prompt/${promptId}`);
  };

  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1e293b' }} gutterBottom>
        Prompt开发
      </Typography>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <TextField
          size="small"
          placeholder="搜索Prompt..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          InputProps={{ startAdornment: <SearchIcon sx={{ mr: 1 }} /> }}
          sx={{ width: 300 }}
        />
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpen()}
          sx={{ fontWeight: 600, borderRadius: 2 }}
        >
          新建Prompt
        </Button>
      </Box>
      <Paper>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>名称</TableCell>
                <TableCell>描述</TableCell>
                <TableCell>内容</TableCell>
                <TableCell>更新时间</TableCell>
                <TableCell align="right">操作</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredPrompts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ color: '#64748b' }}>
                    暂无数据
                  </TableCell>
                </TableRow>
              ) : (
                filteredPrompts.map((prompt) => (
                  <TableRow 
                    key={prompt.id} 
                    hover 
                    onClick={() => handleRowClick(prompt.id)}
                    sx={{ 
                      cursor: 'pointer',
                      '&:hover': {
                        backgroundColor: '#f8fafc'
                      }
                    }}
                  >
                    <TableCell>{prompt.name}</TableCell>
                    <TableCell>{prompt.description}</TableCell>
                    <TableCell sx={{ maxWidth: 300, whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>{prompt.content}</TableCell>
                    <TableCell>{prompt.updatedAt}</TableCell>
                    <TableCell align="right">
                      <IconButton 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpen(prompt);
                        }} 
                        size="small" 
                        color="primary"
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton 
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/prompt/${prompt.id}`);
                        }} 
                        size="small" 
                        color="info"
                      >
                        <span style={{fontSize:16, fontWeight:600}}>详情</span>
                      </IconButton>
                      <IconButton 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(prompt.id);
                        }} 
                        size="small" 
                        color="error"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>{editPrompt ? '编辑Prompt' : '新建Prompt'}</DialogTitle>
        <DialogContent>
          <TextField
            label="名称"
            fullWidth
            margin="normal"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            required
          />
          <TextField
            label="描述"
            fullWidth
            margin="normal"
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />
          <TextField
            label="内容"
            fullWidth
            margin="normal"
            value={form.content}
            onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
            multiline
            minRows={4}
            required
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>取消</Button>
          <Button onClick={handleSave} variant="contained">保存</Button>
        </DialogActions>
      </Dialog>
      <Snackbar
        open={snackbar.open}
        autoHideDuration={2000}
        onClose={() => setSnackbar({ open: false, message: '' })}
        message={snackbar.message}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      />
    </Box>
  );
};

export default PromptDevelopment;
