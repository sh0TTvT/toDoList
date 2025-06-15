import React, { useState, useEffect } from 'react';
import { Form, Input, Button, Card, Alert, Spin, Row, Col } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';
import AuthService from '../services/AuthService';

const Login = () => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuthStatus = () => {
      if (AuthService.isAuthenticated()) {
        const user = AuthService.getCurrentUser();
        const isAdmin = (user && user.role === 'ROLE_ADMIN') || (user && user.user && user.user.role === 'ROLE_ADMIN');
        navigate(isAdmin ? '/admin' : '/todos');
      }
    };
    
    checkAuthStatus();
  }, [navigate]);

  const onFinish = (values) => {
    const { username, password } = values;
    setMessage('');
    setLoading(true);

    AuthService.login(username, password)
      .then(response => {
        if (response.code === 200) {
          const user = AuthService.getCurrentUser();
          
          if ((user && user.enabled === false) || 
              (user && user.user && user.user.enabled === false)) {
            setMessage('您的账户已被管理员禁用，请联系管理员解决');
            AuthService.logout();
            setLoading(false);
            return;
          }
          
          window.dispatchEvent(new Event('login-state-change'));
          
          const isAdmin = (user && user.role === 'ROLE_ADMIN') || (user && user.user && user.user.role === 'ROLE_ADMIN');
          navigate(isAdmin ? '/admin' : '/todos');
        } else {
          setMessage(response.message || '登录失败，请检查您的账号和密码');
          setLoading(false);
        }
      })
      .catch(error => {
        const resMessage = (error.response && error.response.data && error.response.data.message) || error.message || error.toString();
        setMessage(resMessage);
        setLoading(false);
      });
  };

  return (
    <Row justify="center" align="middle" style={{ minHeight: '80vh' }}>
      <Col>
        <Card style={{ width: 400, boxShadow: '0 4px 8px rgba(0,0,0,0.1)' }}>
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                <h2>登录</h2>
            </div>
            
            <Spin spinning={loading}>
                {message && (
                  <Alert message={message} type="error" showIcon style={{ marginBottom: 24 }} />
                )}

                <Form
                  name="normal_login"
                  initialValues={{ remember: true }}
                  onFinish={onFinish}
                >
                  <Form.Item
                    name="username"
                    rules={[{ required: true, message: '请输入您的用户名!' }]}
                  >
                    <Input prefix={<UserOutlined />} placeholder="用户名" />
                  </Form.Item>

                  <Form.Item
                    name="password"
                    rules={[{ required: true, message: '请输入您的密码!' }]}
                  >
                    <Input.Password prefix={<LockOutlined />} placeholder="密码" />
                  </Form.Item>

                  <Form.Item>
                    <Button type="primary" htmlType="submit" style={{ width: '100%' }}>
                      登录
                    </Button>
                  </Form.Item>

                  <div style={{ textAlign: 'center' }}>
                    还没有账号？ <Link to="/register">立即注册</Link>
                  </div>
                </Form>
            </Spin>
        </Card>
      </Col>
    </Row>
  );
};

export default Login; 