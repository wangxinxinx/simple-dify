#!/bin/bash

# Dify Frontend 部署脚本
echo "🚀 开始部署 Dify Frontend..."

# 安装依赖
echo "📦 安装依赖..."
npm install

# 构建项目
echo "🔨 构建项目..."
npm run build

# 检查构建是否成功
if [ $? -eq 0 ]; then
    echo "✅ 构建成功！"
    
    # 可选：启动静态服务器
    echo "🌐 启动静态服务器..."
    echo "您可以运行以下命令启动服务器："
    echo "  npm install -g serve"
    echo "  serve -s build -l 3000"
    echo ""
    echo "或者运行开发服务器："
    echo "  npm start"
    echo ""
    echo "📱 应用功能："
    echo "  • 仪表板 - 系统概览和统计"
    echo "  • 智能体开发 - 创建和管理AI智能体"
    echo "  • 工作流编排 - 可视化工作流编辑器"
    echo "  • 聊天测试 - 智能体对话测试"
    echo "  • 模板中心 - 预制模板库"
    echo "  • 系统设置 - 配置管理"
    echo ""
    echo "🎉 部署完成！"
else
    echo "❌ 构建失败，请检查错误信息"
    exit 1
fi