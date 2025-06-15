import React, { useState, useEffect } from 'react';
import { Layout, Table, Button, Alert, Modal, Form, Input, Switch, Space, Tag, Typography, Spin } from 'antd';
import { useNavigate } from 'react-router-dom';
import UserService from '../services/UserService';
import AuthService from '../services/AuthService';
import { EditOutlined, DeleteOutlined, UserOutlined, MailOutlined, IdcardOutlined } from '@ant-design/icons';

const { Content } = Layout;
const { Title } = Typography;

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [editForm] = Form.useForm();
  
  const navigate = useNavigate();

  useEffect(() => {
    if (!AuthService.isAdmin()) {
      navigate('/login');
      return;
    }
    loadUsers();
  }, [navigate]);

  const loadUsers = () => {
    setLoading(true);
    UserService.getAllUsers()
      .then(response => {
        if (response.data && response.data.data) {
          setUsers(response.data.data);
        }
        setLoading(false);
      })
      .catch(error => {
        setError('获取用户列表失败: ' + (error.response?.data?.message || error.message || '未知错误'));
        setLoading(false);
      });
  };

  const handleEditClick = (user) => {
    setEditingUser(user);
    editForm.setFieldsValue({
      email: user.email || '',
      fullName: user.fullName || '',
      enabled: user.enabled,
    });
    setIsEditModalVisible(true);
  };

  const handleDelete = (userId) => {
     Modal.confirm({
      title: '确认删除',
      content: '您确定要删除该用户吗？此操作不可撤销。',
      okText: '删除',
      okType: 'danger',
      cancelText: '取消',
      onOk: () => {
        UserService.deleteUser(userId)
          .then(() => {
            loadUsers();
          })
          .catch(err => {
            setError('删除用户失败: ' + (err.response?.data?.message || err.message));
          });
      },
    });
  };

  const handleEdit = async () => {
    if (!editingUser) return;

    try {
        const values = await editForm.validateFields();
        const updatedUser = { ...editingUser, ...values };
        await UserService.updateUser(editingUser.id, updatedUser);
        setIsEditModalVisible(false);
        loadUsers();
    } catch (error) {
       setError('更新用户失败: ' + (error.response?.data?.message || error.message));
    }
  };
  
  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', sorter: (a, b) => a.id - b.id },
    { title: '用户名', dataIndex: 'username', key: 'username', sorter: (a, b) => a.username.localeCompare(b.username) },
    { title: '电子邮箱', dataIndex: 'email', key: 'email' },
    { title: '姓名', dataIndex: 'fullName', key: 'fullName' },
    { title: '角色', dataIndex: 'role', key: 'role', render: role => <Tag color={role === 'ROLE_ADMIN' ? 'gold' : 'blue'}>{role}</Tag> },
    { title: '状态', dataIndex: 'enabled', key: 'enabled', render: enabled => <Tag color={enabled ? 'success' : 'error'}>{enabled ? '激活' : '禁用'}</Tag> },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space size="middle">
          <Button type="primary" icon={<EditOutlined />} onClick={() => handleEditClick(record)}>编辑</Button>
          {record.role !== 'ROLE_ADMIN' && (
            <Button type="primary" danger icon={<DeleteOutlined />} onClick={() => handleDelete(record.id)}>删除</Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <Content style={{ padding: '0 50px', marginTop: '24px' }}>
      <div style={{ background: '#fff', padding: 24, minHeight: 280, borderRadius: '8px' }}>
        <Title level={2} style={{ textAlign: 'center', marginBottom: '24px' }}>管理员控制面板</Title>
        
        {error && <Alert message={error} type="danger" showIcon closable onClose={() => setError('')} style={{ marginBottom: 24 }} />}
        
        <Spin spinning={loading} tip="正在加载用户列表...">
            <Table columns={columns} dataSource={users} rowKey="id" />
        </Spin>
      </div>

      <Modal
        title="编辑用户"
        visible={isEditModalVisible}
        onOk={handleEdit}
        onCancel={() => setIsEditModalVisible(false)}
        okText="保存"
        cancelText="取消"
      >
        <Form form={editForm} layout="vertical" name="editUserForm">
            <Form.Item label="用户名">
                <Input value={editingUser?.username} prefix={<UserOutlined />} disabled />
            </Form.Item>
            <Form.Item name="email" label="电子邮箱" rules={[{ type: 'email', message: '请输入有效的电子邮箱!'}]}>
                <Input prefix={<MailOutlined />} />
            </Form.Item>
            <Form.Item name="fullName" label="姓名" rules={[{ required: true, message: '请输入姓名!'}]}>
                <Input prefix={<IdcardOutlined />} />
            </Form.Item>
            <Form.Item name="enabled" label="账户状态" valuePropName="checked">
                <Switch checkedChildren="激活" unCheckedChildren="禁用" />
            </Form.Item>
        </Form>
      </Modal>
    </Content>
  );
};

export default AdminDashboard; 