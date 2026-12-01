import React, { useState } from 'react';
import {
  AppstoreOutlined,
  BarChartOutlined,
  LogoutOutlined,
  MenuOutlined,
  RobotOutlined,
} from '@ant-design/icons';
import { Button, Drawer, Layout, Menu, Space, Tag, Typography } from 'antd';
import type { MenuProps } from 'antd';
import { Outlet, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../auth/authcontext';

const { Header, Content } = Layout;
const { Text } = Typography;

/**
 * NavBar
 * Main authenticated layout shell:
 * - Renders a role-filtered horizontal Menu on desktop and a Drawer menu on mobile.
 * - Shows the logged-in username, role tag, and Logout button.
 * - Renders the active child route inside <Outlet />.
 */
const NavBar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const role = user?.role;

  const menuItems: MenuProps['items'] = [
    {
      key: '/',
      icon: <AppstoreOutlined />,
      label: 'Warehouse',
    },
    {
      key: '/shuttle',
      icon: <RobotOutlined />,
      label: 'Shuttle',
    },
    ...(role === 'admin' || role === 'auditor'
      ? [
        {
          key: '/audit',
          icon: <BarChartOutlined />,
          label: 'Audit',
        },
      ]
      : []),
  ];

  const handleMenuClick: MenuProps['onClick'] = (e) => {
    navigate(e.key);
    setDrawerOpen(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header
        style={{
          backgroundColor: '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 16px',
          borderBottom: '1px solid #f0f0f0',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, flex: 1, minWidth: 0 }}>
          <Button
            type="text"
            icon={<MenuOutlined />}
            onClick={() => setDrawerOpen(true)}
            className="mobile-menu-btn"
            aria-label="Open navigation menu"
            style={{ display: 'none' }}
          />
          <Text strong style={{ fontSize: 16, whiteSpace: 'nowrap' }}>
            WMS
          </Text>
          <Menu
            mode="horizontal"
            selectedKeys={[location.pathname]}
            items={menuItems}
            onClick={handleMenuClick}
            style={{ flex: 1, borderBottom: 'none', minWidth: 0 }}
          />
        </div>

        <Space size="small">
          {user && (
            <>
              <Text type="secondary" style={{ fontSize: 13 }}>
                {user.username}
              </Text>
              <Tag color="geekblue">{user.role.toUpperCase()}</Tag>
            </>
          )}
          <Button
            size="small"
            icon={<LogoutOutlined />}
            onClick={handleLogout}
          >
            Logout
          </Button>
        </Space>
      </Header>

      <Drawer
        title="Navigation"
        placement="left"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      >
        <Menu
          mode="vertical"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={handleMenuClick}
          style={{ borderInlineEnd: 'none' }}
        />
      </Drawer>

      <Content style={{ padding: '16px', maxWidth: 1200, width: '100%', margin: '0 auto' }}>
        <Outlet />
      </Content>
    </Layout>
  );
};

export default NavBar;
