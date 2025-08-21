import React, { useState, useEffect } from 'react';
import './TaskComponent.css';
import * as Y from 'yjs';
import { HocuspocusProvider } from '@hocuspocus/provider';

// 创建一个 Yjs 文档
const ydoc = new Y.Doc();

// 连接到 websocket provider
new HocuspocusProvider({
  url: "ws://127.0.0.1:1234",  // 后端WebSocket地址
  name: "example-document",    // 文档唯一标识
  document: ydoc,
});

// 获取或创建名为"tasks"的共享数组
const tasks = ydoc.getArray<string>("tasks");

const TaskComponent: React.FC = () => {
  const [tasksList, setTasksList] = useState<string[]>([]);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editingTaskTitle, setEditingTaskTitle] = useState('');

  // 监听任务数组变化
  useEffect(() => {
    // 初始加载数据
    setTasksList([...tasks.toArray()]);

    // 注册监听器
    const observer = () => {
      setTasksList([...tasks.toArray()]);
    };

    tasks.observe(observer);

    // 组件卸载时移除监听器
    return () => {
      tasks.unobserve(observer);
    };
  }, []);

  // 添加新任务
  const handleAddTask = () => {
    if (newTaskTitle.trim() !== '') {
      tasks.push([newTaskTitle]);
      setNewTaskTitle('');
    }
  };

  // 删除任务
  const handleDeleteTask = (index: number) => {
    tasks.delete(index, 1);
  };

  // 开始编辑任务
  const handleStartEditing = (index: number, title: string) => {
    setEditingIndex(index);
    setEditingTaskTitle(title);
  };

  // 取消编辑
  const handleCancelEditing = () => {
    setEditingIndex(null);
    setEditingTaskTitle('');
  };

  // 更新任务
  const handleUpdateTask = (index: number) => {
    if (editingTaskTitle.trim() !== '') {
      tasks.delete(index, 1);
      tasks.insert(index, [editingTaskTitle]);
      setEditingIndex(null);
      setEditingTaskTitle('');
    }
  };

  return (
    <div className="task-container">
      <h2>协同任务列表</h2>
      <div className="add-task-form">
        <input
          type="text"
          value={newTaskTitle}
          onChange={(e) => setNewTaskTitle(e.target.value)}
          placeholder="输入新任务"
          className="task-input"
        />
        <button onClick={handleAddTask} className="add-button">添加任务</button>
      </div>
      <ul className="task-list">
        {tasksList.map((task: string, index: number) => (
          <li key={index} className="task-item">
            {editingIndex === index ? (
              <>
                <input
                  type="text"
                  value={editingTaskTitle}
                  onChange={(e) => setEditingTaskTitle(e.target.value)}
                  className="edit-input"
                />
                <button onClick={() => handleUpdateTask(index)} className="update-button">更新</button>
                <button onClick={handleCancelEditing} className="cancel-button">取消</button>
              </>
            ) : (
              <>
                <span className="task-title">{task}</span>
                <button onClick={() => handleStartEditing(index, task)} className="edit-button">编辑</button>
                <button onClick={() => handleDeleteTask(index)} className="delete-button">删除</button>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default TaskComponent;