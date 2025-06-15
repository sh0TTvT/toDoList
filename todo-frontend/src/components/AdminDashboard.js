import React, { useState, useEffect, useRef } from 'react';
import { Layout, Table, Button, Alert, Modal, Form, Input, Switch, Space, Tag, Typography, Spin } from 'antd';
import { useNavigate } from 'react-router-dom';
import UserService from '../services/UserService';
import AuthService from '../services/AuthService';
import { 
  EditOutlined, 
  DeleteOutlined, 
  UserOutlined, 
  MailOutlined, 
  IdcardOutlined, 
  SearchOutlined 
} from '@ant-design/icons';

const { Content } = Layout;
const { Title } = Typography;

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [editForm] = Form.useForm();
  const [searchText, setSearchText] = useState('');
  const [searchedColumn, setSearchedColumn] = useState('');
  const searchInput = useRef(null);
  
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

  const handleSearch = (selectedKeys, confirm, dataIndex) => {
    confirm();
    setSearchText(selectedKeys[0]);
    setSearchedColumn(dataIndex);
  };

  const handleReset = (clearFilters) => {
    clearFilters();
    setSearchText('');
  };

  const getColumnSearchProps = (dataIndex, displayName) => ({
    filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }) => (
      <div style={{ padding: 8 }}>
        <Input
          ref={searchInput}
          placeholder={`搜索 ${displayName}`}
          value={selectedKeys[0]}
          onChange={e => setSelectedKeys(e.target.value ? [e.target.value] : [])}
          onPressEnter={() => handleSearch(selectedKeys, confirm, dataIndex)}
          style={{ marginBottom: 8, display: 'block' }}
        />
        <Space>
          <Button
            type="primary"
            onClick={() => handleSearch(selectedKeys, confirm, dataIndex)}
            icon={<SearchOutlined />}
            size="small"
            style={{ width: 90 }}
          >
            搜索
          </Button>
          <Button onClick={() => clearFilters && handleReset(clearFilters)} size="small" style={{ width: 90 }}>
            重置
          </Button>
        </Space>
      </div>
    ),
    filterIcon: filtered => <SearchOutlined style={{ color: filtered ? '#1890ff' : undefined }} />,
    onFilter: (value, record) =>
      record[dataIndex]
        ? record[dataIndex].toString().toLowerCase().includes(value.toLowerCase())
        : '',
    onFilterDropdownOpenChange: visible => {
      if (visible) {
        setTimeout(() => searchInput.current?.select(), 100);
      }
    },
  });
  
  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', sorter: (a, b) => a.id - b.id },
    { title: '用户名', dataIndex: 'username', key: 'username', ...getColumnSearchProps('username', '用户名') },
    { title: '电子邮箱', dataIndex: 'email', key: 'email', ...getColumnSearchProps('email', '电子邮箱') },
    { title: '姓名', dataIndex: 'fullName', key: 'fullName', ...getColumnSearchProps('fullName', '姓名') },
    { 
      title: '角色', 
      dataIndex: 'role', 
      key: 'role', 
      filters: [
        { text: '管理员', value: 'ROLE_ADMIN' },
        { text: '用户', value: 'ROLE_USER' },
      ],
      onFilter: (value, record) => record.role.indexOf(value) === 0,
      render: role => {
        const roleText = role === 'ROLE_ADMIN' ? '管理员' : '用户';
        const color = role === 'ROLE_ADMIN' ? 'gold' : 'blue';
        return <Tag color={color}>{roleText}</Tag>;
      }
    },
    { 
      title: '状态', 
      dataIndex: 'enabled', 
      key: 'enabled', 
      filters: [
        { text: '激活', value: true },
        { text: '禁用', value: false },
      ],
      onFilter: (value, record) => record.enabled === value,
      render: enabled => <Tag color={enabled ? 'success' : 'error'}>{enabled ? '激活' : '禁用'}</Tag> 
    },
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
        
        {error && <Alert message={error} type="error" showIcon closable onClose={() => setError('')} style={{ marginBottom: 24 }} />}
        
        <Spin spinning={loading} tip="正在加载用户列表...">
            <Table columns={columns} dataSource={users} rowKey="id" />
        </Spin>
      </div>

      <Modal
        title="编辑用户"
        open={isEditModalVisible}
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