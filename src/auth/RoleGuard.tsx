import React from 'react';
import { Button, Result } from 'antd';
import { useNavigate } from 'react-router';
import { useAuth } from './authcontext';
import type { UserRole } from '../types';

interface RoleGuardProps {
  roles: UserRole[];
  children: React.ReactNode;
}

const RoleGuard: React.FC<RoleGuardProps> = ({ roles, children }) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  if (!user || !roles.includes(user.role as UserRole)) {
    return (
      <Result
        status="403"
        title="403 — Access Denied"
        subTitle="You do not have permission to view this page."
        extra={
          <Button type="primary" onClick={() => navigate('/')}>
            Back to Warehouse Map
          </Button>
        }
      />
    );
  }

  return <>{children}</>;
};

export default RoleGuard;
