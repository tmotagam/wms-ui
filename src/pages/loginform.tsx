import React, { useState } from 'react';
import { Button, Card, ConfigProvider, Flex, Form, Input, message } from 'antd';
import { useAuth } from '../auth/authcontext';
import { useNavigate } from 'react-router';

type FieldType = {
    username: string;
    password: string;
};

const LoginForm: React.FC = () => {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    const onFinish = async (values: FieldType) => {
        setLoading(true);
        try {
            await login(values.username, values.password);
            message.success('Login successful!');
            navigate('/');  // redirect to warehouse map after login
        } catch (err: any) {
            message.error(err.response?.data?.detail || 'Login failed. Check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Flex justify='center' align='center' gap={'large'} style={{ minHeight: '90vh' }}>
            <Card variant='borderless' title="Login for WMS" style={{ width: 300 }}>
                <ConfigProvider
                    theme={{
                        components: {
                            Form: {
                                itemMarginBottom: 35,
                            },
                        },
                    }}
                >
                    <Form
                        name="login"
                        labelCol={{ span: 8 }}
                        wrapperCol={{ span: 16 }}
                        style={{ maxWidth: 600 }}
                        onFinish={onFinish}
                        autoComplete='on'
                    >
                        <Form.Item<FieldType>
                            label="Username"
                            name="username"
                            rules={[{ required: true, message: 'Please input your username!' }]}
                        >
                            <Input autoComplete="username" />
                        </Form.Item>

                        <Form.Item<FieldType>
                            label="Password"
                            name="password"
                            rules={[{ required: true, message: 'Please input your password!' }]}
                        >
                            <Input.Password autoComplete="current-password" />
                        </Form.Item>

                        <Form.Item label={null}>
                            <Button type="primary" htmlType="submit" loading={loading}>
                                Login
                            </Button>
                        </Form.Item>
                    </Form>
                </ConfigProvider>
            </Card>
        </Flex>
    );
};

export default LoginForm;