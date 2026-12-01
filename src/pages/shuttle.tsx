import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Button,
  Card,
  Descriptions,
  Progress,
  Spin,
  Tag,
  Typography,
} from 'antd';
import { ReloadOutlined, RobotOutlined } from '@ant-design/icons';
import apiClient from '../api/client';
import type { ShuttleInfo } from '../types';

const { Title } = Typography;

/**
 * Maps each database shuttle status to an Ant Design Tag color
 * so operators can distinguish state visually at a glance.
 */
const STATUS_TAG_COLOR: Record<ShuttleInfo['status'], string> = {
  idle: 'blue',
  active: 'green',
  maintenance: 'orange',
};

/**
 * ShuttlePage (DB-Backed)
 *
 * Accessible to all authenticated roles (Admin, Auditor, Technician).
 * Fetches the shuttle's identifier, operational status, and battery
 * percentage from `GET /api/shuttle/` backed by the Django database.
 */
const ShuttlePage: React.FC = () => {
  const [shuttle, setShuttle] = useState<ShuttleInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * Queries the backend for the current shuttle record.
   * Wrapped in useCallback so it can be reused by both useEffect and the Refresh button.
   */
  const fetchShuttle = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiClient.get<ShuttleInfo>('/shuttle/');
      setShuttle(res.data);
      setError(null);
    } catch {
      setError('Unable to load shuttle status from API.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch shuttle status once when the component mounts.
  useEffect(() => {
    fetchShuttle();
  }, [fetchShuttle]);

  // Highlight low battery (<= 20%) in red using Ant Design's 'exception' progress state.
  const getBatteryStatus = (pct: number) => {
    return pct <= 20 ? 'exception' : 'active';
  };

  return (
    <Card style={{ maxWidth: 640, margin: '0 auto' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 16,
        }}
      >
        <Title level={4} style={{ margin: 0 }}>
          <RobotOutlined style={{ marginRight: 8 }} />
          Shuttle Status
        </Title>
        <Button icon={<ReloadOutlined />} onClick={fetchShuttle}>
          Refresh
        </Button>
      </div>

      {error && (
        <Alert
          type="warning"
          showIcon
          title={error}
          style={{ marginBottom: 16 }}
        />
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin size="large" />
        </div>
      ) : shuttle ? (
        <Descriptions bordered column={1}>
          <Descriptions.Item label="Shuttle Identifier">
            <strong>{shuttle.identifier}</strong>
          </Descriptions.Item>
          <Descriptions.Item label="Status">
            <Tag color={STATUS_TAG_COLOR[shuttle.status] || 'default'}>
              {shuttle.status.toUpperCase()}
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Battery Level">
            <Progress
              percent={shuttle.battery_percentage}
              status={getBatteryStatus(shuttle.battery_percentage)}
              style={{ maxWidth: 320 }}
            />
          </Descriptions.Item>
        </Descriptions>
      ) : (
        <Alert type="info" title="No shuttle data available." showIcon />
      )}
    </Card>
  );
};

export default ShuttlePage;
