import React, { useState, useEffect } from 'react';
import { Layout, Card, Typography, Button, Form, Input, Spin, Alert, Descriptions, Row, Col, message, Space, Modal } from 'antd';
import { EditOutlined, SaveOutlined, UserOutlined, MailOutlined, IdcardOutlined, LockOutlined, KeyOutlined } from '@ant-design/icons';
import UserService from '../services/UserService';

const { Content } = Layout;
const { Title, Text } = Typography;

const UserProfile = () => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [isEditing, setIsEditing] = useState(false);
    const [isPasswordModalVisible, setIsPasswordModalVisible] = useState(false);
    const [form] = Form.useForm();
    const [passwordForm] = Form.useForm();

    useEffect(() => {
        fetchUserData();
    }, []);

    const fetchUserData = () => {
        setLoading(true);
        UserService.getCurrentUser()
            .then(response => {
                if(response.data.code === 200) {
                    setUser(response.data.data);
                    form.setFieldsValue(response.data.data);
                } else {
                    setError(response.data.message || '获取用户信息失败');
                }
                setLoading(false);
            })
            .catch(err => {
                setError('获取用户信息时出错');
                setLoading(false);
            });
    };

    const handleUpdate = async (values) => {
        setLoading(true);
        try {
            const response = await UserService.updateCurrentUser(values);
            if (response.data.code === 200) {
                setUser(response.data.data);
                setIsEditing(false);
                message.success('用户信息更新成功!');
            } else {
                setError(response.data.message || '更新失败');
                message.error(response.data.message || '更新失败');
            }
        } catch (err) {
            setError('更新用户信息时出错');
            message.error('更新用户信息时出错');
        } finally {
            setLoading(false);
        }
    };

    const handlePasswordChange = async (values) => {
        setLoading(true);
        try {
            await UserService.changeCurrentUserPassword(values);
            message.success('密码修改成功!');
            setIsPasswordModalVisible(false);
            passwordForm.resetFields();
        } catch (err) {
            const errorMessage = err.response?.data?.message || '密码修改失败，请重试';
            message.error(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Content style={{ padding: '0 50px', marginTop: '24px' }}>
            <div style={{ background: '#fff', padding: 24, minHeight: 280, borderRadius: '8px' }}>
                <Row justify="center">
                    <Col xs={24} sm={20} md={16} lg={12} xl={10}>
                        <Spin spinning={loading}>
                            <div>
                                <Title level={2} style={{ textAlign: 'center', marginBottom: '24px' }}>用户中心</Title>
                                {error && <Alert message={error} type="error" showIcon closable onClose={() => setError('')} style={{ marginBottom: 24 }} />}
                                
                                {user && (
                                    <Card>
                                        {!isEditing ? (
                                            <>
                                                <Descriptions bordered column={1}>
                                                    <Descriptions.Item label="用户名">
                                                        <UserOutlined style={{ marginRight: 8 }} />{user.username}
                                                    </Descriptions.Item>
                                                    <Descriptions.Item label="全名">
                                                        <IdcardOutlined style={{ marginRight: 8 }} />{user.fullName}
                                                    </Descriptions.Item>
                                                    <Descriptions.Item label="电子邮箱">
                                                        <MailOutlined style={{ marginRight: 8 }} />{user.email}
                                                    </Descriptions.Item>
                                                     <Descriptions.Item label="角色">
                                                        <Text>{user.role === 'ROLE_ADMIN' ? '管理员' : '普通用户'}</Text>
                                                    </Descriptions.Item>
                                                </Descriptions>
                                                <Space style={{ marginTop: 16, float: 'right' }}>
                                                    <Button
                                                        icon={<KeyOutlined />}
                                                        onClick={() => setIsPasswordModalVisible(true)}
                                                    >
                                                        修改密码
                                                    </Button>
                                                    <Button
                                                        type="primary"
                                                        icon={<EditOutlined />}
                                                        onClick={() => setIsEditing(true)}
                                                    >
                                                        编辑
                                                    </Button>
                                                </Space>
                                            </>
                                        ) : (
                                            <Form form={form} layout="vertical" onFinish={handleUpdate} initialValues={user}>
                                                <Form.Item label="用户名">
                                                    <Input value={user.username} prefix={<UserOutlined />} disabled />
                                                </Form.Item>
                                                <Form.Item name="fullName" label="全名" rules={[{ required: true, message: '请输入您的全名!' }]}>
                                                    <Input prefix={<IdcardOutlined />} />
                                                </Form.Item>
                                                <Form.Item name="email" label="电子邮箱" rules={[{ required: true, message: '请输入您的电子邮箱!' }, { type: 'email', message: '请输入有效的电子邮箱地址!' }]}>
                                                    <Input prefix={<MailOutlined />} />
                                                </Form.Item>
                                                <Form.Item>
                                                    <Space style={{ float: 'right' }}>
                                                        <Button onClick={() => setIsEditing(false)}>取消</Button>
                                                        <Button type="primary" htmlType="submit" icon={<SaveOutlined />}>
                                                            保存
                                                        </Button>
                                                    </Space>
                                                </Form.Item>
                                            </Form>
                                        )}
                                    </Card>
                                )}
                            </div>
                        </Spin>
                    </Col>
                </Row>
            </div>

            <Modal
                title="修改密码"
                visible={isPasswordModalVisible}
                onCancel={() => setIsPasswordModalVisible(false)}
                footer={null}
            >
                <Spin spinning={loading}>
                    <div>
                        <Form form={passwordForm} layout="vertical" onFinish={handlePasswordChange}>
                            <Form.Item
                                name="oldPassword"
                                label="旧密码"
                                rules={[{ required: true, message: '请输入您的旧密码!' }]}
                            >
                                <Input.Password 
                                    prefix={<LockOutlined />} 
                                    placeholder="旧密码"
                                    autoComplete="current-password"
                                />
                            </Form.Item>
                            <Form.Item
                                name="newPassword"
                                label="新密码"
                                rules={[
                                    { required: true, message: '请输入您的新密码!' },
                                    { min: 6, message: '密码长度至少为6个字符!' }
                                ]}
                                hasFeedback
                            >
                                <Input.Password 
                                    prefix={<LockOutlined />} 
                                    placeholder="新密码"
                                    autoComplete="new-password"
                                />
                            </Form.Item>
                            <Form.Item
                                name="confirmNewPassword"
                                label="确认新密码"
                                dependencies={['newPassword']}
                                hasFeedback
                                rules={[
                                    { required: true, message: '请确认您的新密码!' },
                                    ({ getFieldValue }) => ({
                                        validator(_, value) {
                                            if (!value || getFieldValue('newPassword') === value) {
                                                return Promise.resolve();
                                            }
                                            return Promise.reject(new Error('两次输入的新密码不一致!'));
                                        },
                                    }),
                                ]}
                            >
                                <Input.Password 
                                    prefix={<LockOutlined />} 
                                    placeholder="确认新密码"
                                    autoComplete="new-password"
                                />
                            </Form.Item>
                            <Form.Item>
                                <Button type="primary" htmlType="submit" style={{ width: '100%' }}>
                                    确认修改
                                </Button>
                            </Form.Item>
                        </Form>
                    </div>
                </Spin>
            </Modal>
        </Content>
    );
};

export default UserProfile; 