import React, { useState, useEffect } from 'react';
import { Layout, Menu, Button, Avatar, Typography, Space, Dropdown } from 'antd';
import { UserOutlined, LogoutOutlined, HomeOutlined, DashboardOutlined, ProfileOutlined } from '@ant-design/icons';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import AuthService from '../services/AuthService';

const { Header } = Layout;
const { Text } = Typography;

const Navbar = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [username, setUsername] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    AuthService.logout();
    setIsLoggedIn(false);
    setIsAdmin(false);
    setUsername('');
    navigate('/login');
    window.dispatchEvent(new Event('login-state-change'));
  };

  const userMenu = {
    items: [
      {
        key: 'profile',
        icon: <ProfileOutlined />,
        label: <Link to="/profile">用户中心</Link>,
      },
      {
        type: 'divider',
      },
      {
        key: 'logout',
        icon: <LogoutOutlined />,
        label: '退出登录',
        onClick: handleLogout,
      },
    ]
  };

  const checkLoginStatus = () => {
    const loggedIn = AuthService.isAuthenticated();
    setIsLoggedIn(loggedIn);
    
    if (loggedIn) {
      const user = AuthService.getCurrentUser();
      setUsername((user.user && user.user.username) || user.username);
      setIsAdmin(AuthService.isAdmin());
    } else {
      setIsAdmin(false);
      setUsername('');
    }
  };

  useEffect(() => {
    checkLoginStatus();
    
    const handleStateChange = () => checkLoginStatus();
    window.addEventListener('storage', handleStateChange);
    window.addEventListener('login-state-change', handleStateChange);

    return () => {
      window.removeEventListener('storage', handleStateChange);
      window.removeEventListener('login-state-change', handleStateChange);
    };
  }, [location.pathname]);

  const getSelectedKeys = () => {
    if (location.pathname.startsWith('/admin')) return ['/admin'];
    if (location.pathname.startsWith('/todos')) return ['/todos'];
    if (location.pathname.startsWith('/profile')) return ['/profile'];
    return [];
  }

  // 隐藏登录和注册页面的Navbar
  if (location.pathname === '/login' || location.pathname === '/register') {
    return null;
  }

  return (
    <Header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
            <Link to={isLoggedIn ? (isAdmin ? '/admin' : '/todos') : '/login'} style={{ color: 'white', fontSize: '20px', marginRight: '50px' }}>
                ToDoList
            </Link>
            <Menu theme="dark" mode="horizontal" selectedKeys={getSelectedKeys()}>
                {isLoggedIn && !isAdmin && (
                    <Menu.Item key="/todos" icon={<ProfileOutlined />}>
                        <Link to="/todos">我的待办</Link>
                    </Menu.Item>
                )}
                {isAdmin && (
                    <Menu.Item key="/admin" icon={<DashboardOutlined />}>
                        <Link to="/admin">管理面板</Link>
                    </Menu.Item>
                )}
                {isLoggedIn && (
                     <Menu.Item key="/profile" icon={<UserOutlined />}>
                        <Link to="/profile">用户中心</Link>
                    </Menu.Item>
                )}
            </Menu>
        </div>
        
        <Space>
            {isLoggedIn ? (
                <Dropdown menu={userMenu} placement="bottomRight">
                    <a onClick={(e) => e.preventDefault()}>
                        <Space style={{ cursor: 'pointer' }}>
                            <Avatar icon={<UserOutlined />} />
                            <Text style={{ color: 'white' }}>欢迎, </Text>
                            <Text style={{ color: 'white', fontWeight: 'bold', fontSize: '16px' }}>{username}</Text>
                        </Space>
                    </a>
                </Dropdown>
            ) : (
                <Menu theme="dark" mode="horizontal">
                    <Menu.Item key="/login">
                        <Link to="/login">登录</Link>
                    </Menu.Item>
                    <Menu.Item key="/register">
                        <Link to="/register">注册</Link>
                    </Menu.Item>
                </Menu>
            )}
        </Space>
    </Header>
  );
};

export default Navbar; 