#!/usr/bin/env node

// 清理 ESLint 警告的脚本
const fs = require('fs');
const path = require('path');

// 清理 DifyStandardWorkflowEditor.tsx 中未使用的导入
const workflowEditorPath = './src/components/Workflow/DifyStandardWorkflowEditor.tsx';
const workflowEditorContent = fs.readFileSync(workflowEditorPath, 'utf8');

// 移除未使用的导入
const cleanedContent = workflowEditorContent
  .replace(/\s*List,?\n/g, '')
  .replace(/\s*ListItem,?\n/g, '')
  .replace(/\s*ListItemText,?\n/g, '')
  .replace(/\s*Divider,?\n/g, '')
  .replace(/\s*Switch,?\n/g, '')
  .replace(/\s*FormControl,?\n/g, '')
  .replace(/\s*InputLabel,?\n/g, '')
  .replace(/\s*Select,?\n/g, '')
  .replace(/\s*MenuItem,?\n/g, '')
  .replace(/\s*Accordion,?\n/g, '')
  .replace(/\s*AccordionSummary,?\n/g, '')
  .replace(/\s*AccordionDetails,?\n/g, '')
  .replace(/\s*Card,?\n/g, '')
  .replace(/\s*CardContent,?\n/g, '')
  .replace(/\s*Avatar,?\n/g, '')
  .replace(/\s*Tabs,?\n/g, '')
  .replace(/\s*Tab,?\n/g, '')
  .replace(/\s*Badge,?\n/g, '')
  .replace(/\s*useTheme,?\n/g, '')
  .replace(/\s*Slider,?\n/g, '')
  .replace(/\s*FormControlLabel,?\n/g, '')
  .replace(/\s*Checkbox,?\n/g, '')
  .replace(/\s*AddIcon,?\n/g, '')
  .replace(/\s*ZoomInIcon,?\n/g, '')
  .replace(/\s*ZoomOutIcon,?\n/g, '')
  .replace(/\s*TimelineIcon,?\n/g, '')
  .replace(/\s*TuneIcon,?\n/g, '');

console.log('清理 DifyStandardWorkflowEditor.tsx 未使用的导入...');
fs.writeFileSync(workflowEditorPath, cleanedContent);

console.log('清理完成！');