import React, { useState } from 'react';
import { Form, Input, Button, Card, Alert, Select, Spin, Row, Col } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined, IdcardOutlined } from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';
import AuthService from '../services/AuthService';

const { Option } = Select;

const Register = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [successful, setSuccessful] = useState(false);
  const navigate = useNavigate();

  const onFinish = (values) => {
    const { username, email, password, fullName, role } = values;
    
    setMessage('');
    setSuccessful(false);
    setLoading(true);

    const registerMethod = role === 'ROLE_ADMIN' 
      ? AuthService.registerAdmin 
      : AuthService.register;

    registerMethod(username, email, password, fullName)
      .then(response => {
        if (response.data.code === 200) {
          setMessage(role === 'ROLE_ADMIN' ? '管理员注册成功！' : '用户注册成功！您现在可以登录了');
          setSuccessful(true);
          setLoading(false);
          setTimeout(() => {
            navigate('/login');
          }, 2000);
        } else {
          setMessage(response.data.message || '注册失败，请稍后再试');
          setSuccessful(false);
          setLoading(false);
        }
      })
      .catch(error => {
        const resMessage = (error.response && error.response.data && error.response.data.message) || error.message || error.toString();
        setMessage(resMessage);
        setSuccessful(false);
        setLoading(false);
      });
  };

  return (
    <Row justify="center" align="middle" style={{ minHeight: '80vh', paddingTop: '20px', paddingBottom: '20px' }}>
      <Col>
        <Card style={{ width: 450, boxShadow: '0 4px 8px rgba(0,0,0,0.1)' }}>
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <h2>账号注册</h2>
          </div>
          
          <Spin spinning={loading}>
            {message && (
              <Alert message={message} type={successful ? "success" : "error"} showIcon style={{ marginBottom: 24 }} />
            )}

            <Form
              form={form}
              name="register"
              onFinish={onFinish}
              initialValues={{ role: 'ROLE_USER' }}
              scrollToFirstError
              layout="vertical"
            >
              <Form.Item
                name="role"
                label="账号类型"
                rules={[{ required: true, message: '请选择账号类型!' }]}
              >
                <Select>
                  <Option value="ROLE_USER">普通用户</Option>
                  <Option value="ROLE_ADMIN">管理员</Option>
                </Select>
              </Form.Item>

              <Form.Item
                name="username"
                label="用户名"
                rules={[{ required: true, message: '请输入您的用户名!', whitespace: true }]}
              >
                <Input prefix={<UserOutlined />} placeholder="用户名" />
              </Form.Item>
              
              <Form.Item
                name="fullName"
                label="全名"
                rules={[{ required: true, message: '请输入您的全名!', whitespace: true }]}
              >
                <Input prefix={<IdcardOutlined />} placeholder="全名" />
              </Form.Item>

              <Form.Item
                name="email"
                label="电子邮箱"
                rules={[{ type: 'email', message: '输入的电子邮箱格式无效!' }]}
              >
                <Input prefix={<MailOutlined />} placeholder="电子邮箱 (可选)" />
              </Form.Item>

              <Form.Item
                name="password"
                label="密码"
                rules={[{ required: true, message: '请输入您的密码!' }, { min: 6, message: '密码长度至少为6个字符!' }]}
                hasFeedback
              >
                <Input.Password prefix={<LockOutlined />} placeholder="密码" />
              </Form.Item>

              <Form.Item
                name="confirm"
                label="确认密码"
                dependencies={['password']}
                hasFeedback
                rules={[
                  { required: true, message: '请确认您的密码!' },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (!value || getFieldValue('password') === value) {
                        return Promise.resolve();
                      }
                      return Promise.reject(new Error('两次输入的密码不一致!'));
                    },
                  }),
                ]}
              >
                <Input.Password prefix={<LockOutlined />} placeholder="确认密码" />
              </Form.Item>

              <Form.Item>
                <Button type="primary" htmlType="submit" style={{ width: '100%' }}>
                  注册
                </Button>
              </Form.Item>
              
              <div style={{ textAlign: 'center' }}>
                已有账号？ <Link to="/login">立即登录</Link>
              </div>
            </Form>
          </Spin>
        </Card>
      </Col>
    </Row>
  );
};

export default Register; 