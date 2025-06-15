import React, { useState, useEffect } from 'react';
import { Layout, Row, Col, Alert, Modal, Form, Input, Checkbox, Button, Spin, Typography, AutoComplete } from 'antd';
import TodoList from './TodoList';
import TodoForm from './TodoForm';
import TodoService from '../services/TodoService';

const { Content } = Layout;
const { Title } = Typography;

const TodoApp = () => {
  const [todos, setTodos] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [editingTodo, setEditingTodo] = useState(null);
  const [editForm] = Form.useForm();

  useEffect(() => {
    fetchTodos();
  }, []);

  const fetchTodos = async () => {
    try {
      setLoading(true);
      const response = await TodoService.getAllTodos();
      if (response.data && response.data.data) {
        const fetchedTodos = response.data.data || [];
        setTodos(fetchedTodos);
        const uniqueCategories = [...new Set(fetchedTodos.map(todo => todo.category).filter(Boolean))];
        setCategories(uniqueCategories);
      } else {
        setError('获取任务列表失败，API返回格式不符合预期');
      }
    } catch (err) {
      setError('获取任务列表失败，请稍后再试');
    } finally {
      setLoading(false);
    }
  };

  const handleAddTodo = async (todo) => {
    try {
      const response = await TodoService.createTodo(todo);
      if (response.data.code === 200) {
        const newTodo = response.data.data;
        setTodos([...todos, newTodo]);
        if (newTodo.category && !categories.includes(newTodo.category)) {
          setCategories([...categories, newTodo.category]);
        }
        setError(null);
      } else {
        setError('添加任务失败：' + response.data.message);
      }
    } catch (err) {
      setError('添加任务失败，请稍后再试');
    }
  };

  const handleUpdateTodo = async (id, updatedTodo) => {
    try {
      const response = await TodoService.updateTodo(id, updatedTodo);
      if (response.data.code === 200) {
        const updatedTodos = todos.map((t) => (t.id === id ? { ...t, ...updatedTodo } : t));
        setTodos(updatedTodos);
        if (updatedTodo.category && !categories.includes(updatedTodo.category)) {
          setCategories([...categories, updatedTodo.category]);
        }
        setError(null);
      } else {
        setError('更新任务失败：' + response.data.message);
      }
    } catch (err) {
      setError('更新任务失败，请稍后再试');
    }
  };

  const handleToggleComplete = async (id) => {
    const todo = todos.find(t => t.id === id);
    if (todo) {
      await handleUpdateTodo(id, { complete: !todo.complete });
    }
  };

  const handleDeleteTodo = async (id) => {
    try {
      const response = await TodoService.deleteTodo(id);
      if (response.data.code === 200) {
        setTodos(todos.filter(todo => todo.id !== id));
        setError(null);
      } else {
        setError('删除任务失败：' + response.data.message);
      }
    } catch (err) {
      setError('删除任务失败，请稍后再试');
    }
  };

  const handleEditTodo = (todo) => {
    setEditingTodo(todo);
    editForm.setFieldsValue({
      name: todo.name,
      category: todo.category || '',
      complete: todo.complete,
    });
    setIsEditModalVisible(true);
  };

  const handleSaveEdit = async () => {
    if (!editingTodo) return;
    try {
      const values = await editForm.validateFields();
      await handleUpdateTodo(editingTodo.id, values);
      setIsEditModalVisible(false);
      setEditingTodo(null);
    } catch (err) {
      // Form validation will throw an error if fields are invalid
    }
  };

  return (
    <Content style={{ padding: '0 50px', marginTop: '24px' }}>
      <div style={{ background: '#fff', padding: 24, minHeight: 280, borderRadius: '8px' }}>
        <Row justify="center" style={{ marginBottom: '24px' }}>
          <Col>
            <Title level={2}>我的待办事项</Title>
          </Col>
        </Row>
        
        {error && (
          <Row justify="center" style={{ marginBottom: '24px' }}>
            <Col span={12}>
              <Alert message={error} type="error" showIcon closable onClose={() => setError(null)} />
            </Col>
          </Row>
        )}
        
        <Row justify="center" style={{ marginBottom: '24px' }}>
          <Col span={16}>
            <TodoForm onAddTodo={handleAddTodo} categories={categories} />
          </Col>
        </Row>
        
        <Row justify="center">
          <Col span={20}>
            <Spin spinning={loading} tip="正在加载任务...">
              <TodoList 
                todos={todos} 
                onToggleComplete={handleToggleComplete}
                onDeleteTodo={handleDeleteTodo}
                onEditTodo={handleEditTodo}
              />
            </Spin>
          </Col>
        </Row>
      </div>

      <Modal
        title="编辑任务"
        visible={isEditModalVisible}
        onOk={handleSaveEdit}
        onCancel={() => setIsEditModalVisible(false)}
        okText="保存"
        cancelText="取消"
      >
        <Form form={editForm} layout="vertical" name="editTodoForm">
          <Form.Item
            name="name"
            label="任务名称"
            rules={[{ required: true, message: '请输入任务名称!' }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            name="category"
            label="任务分类"
          >
            <AutoComplete
              options={categories.map(cat => ({ value: cat }))}
              placeholder="选择或输入分类"
              filterOption={(inputValue, option) =>
                option.value.toUpperCase().indexOf(inputValue.toUpperCase()) !== -1
              }
            />
          </Form.Item>

          <Form.Item name="complete" valuePropName="checked">
            <Checkbox>标记为已完成</Checkbox>
          </Form.Item>
        </Form>
      </Modal>
    </Content>
  );
};

export default TodoApp; 