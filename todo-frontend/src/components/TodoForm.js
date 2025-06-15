import React from 'react';
import { Form, Input, Button, Row, Col } from 'antd';
import { PlusOutlined } from '@ant-design/icons';

const TodoForm = ({ onAddTodo }) => {
  const [form] = Form.useForm();

  const onFinish = (values) => {
    if (!values.name || !values.name.trim()) {
      return;
    }
    
    onAddTodo({
      name: values.name,
      category: values.category || '默认',
      complete: false
    });
    
    form.resetFields();
  };

  return (
    <Form
      form={form}
      layout="inline"
      onFinish={onFinish}
      style={{ display: 'flex', gap: '8px' }}
    >
      <Form.Item
        name="name"
        rules={[{ required: true, message: '请输入任务名称!' }]}
        style={{ flex: 1 }}
      >
        <Input placeholder="输入任务名称" />
      </Form.Item>
      
      <Form.Item
        name="category"
        style={{ flex: 1 }}
      >
        <Input placeholder="输入任务分类 (可选)" />
      </Form.Item>
      
      <Form.Item>
        <Button type="primary" htmlType="submit" icon={<PlusOutlined />}>
          添加任务
        </Button>
      </Form.Item>
    </Form>
  );
};

export default TodoForm; 