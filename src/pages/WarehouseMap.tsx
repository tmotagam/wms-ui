import React from 'react';
import WarehouseFloor from '../components/WarehouseFloor';
import { Alert, Space } from 'antd';
import { useAuth } from '../auth/authcontext';

const WarehouseMap: React.FC = () => {
  const { user } = useAuth();
  const canoperate = user?.role === 'admin' || user?.role === 'technician'
  return (
    <Space orientation="vertical" size="middle" style={{ width: '100%' }}>
      {canoperate && (
        <Alert
          type="info"
          showIcon
          title="Operations"
          description="Click any green (Free) cell to store a pallet via transfer point A1. Click any red (Occupied) cell to inspect or unload a pallet."
        />
      )}
      <WarehouseFloor
        {...{ canOperate: canoperate }}
        title="Warehouse Floor Map (5×5)"
      />
    </Space>
  );
};

export default WarehouseMap;
