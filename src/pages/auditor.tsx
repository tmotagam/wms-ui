import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Button,
  Card,
  Col,
  Input,
  Row,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { ReloadOutlined, SearchOutlined } from '@ant-design/icons';
import apiClient from '../api/client';
import type {
  CurrentOccupancyStats,
  OccupancySnapshot,
  Pallet,
} from '../types';

const { Title } = Typography;

/**
 * AuditorPage
 * Read-only dashboard for Auditors and Admins.
 * Displays current occupancy statistics, a 7-day historical occupancy table
 * (no charts), and a searchable/sortable table of all pallets in stock.
 */
const AuditorPage: React.FC = () => {
  const [stats, setStats] = useState<CurrentOccupancyStats | null>(null);
  const [history, setHistory] = useState<OccupancySnapshot[]>([]);
  const [pallets, setPallets] = useState<Pallet[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      const [currentRes, historyRes, palletsRes] = await Promise.all([
        apiClient.get<CurrentOccupancyStats>('/dashboard/current/'),
        apiClient.get<OccupancySnapshot[]>('/dashboard/history/'),
        apiClient.get<Pallet[]>('/dashboard/pallets/'),
      ]);
      setStats(currentRes.data);
      setHistory(historyRes.data);
      setPallets(palletsRes.data);
      setError(null);
    } catch {
      setError('Unable to load auditor dashboard data from API.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const filteredPallets = pallets.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      p.pallet_number.toLowerCase().includes(q) ||
      p.barcode.toLowerCase().includes(q) ||
      p.item_name.toLowerCase().includes(q) ||
      (p.location_label ?? '').toLowerCase().includes(q)
    );
  });

  const historyColumns: ColumnsType<OccupancySnapshot> = [
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      sorter: (a, b) => a.date.localeCompare(b.date),
    },
    {
      title: 'Occupied Locations',
      dataIndex: 'occupied_count',
      key: 'occupied_count',
      render: (val: number) => <Tag color="error">{val} / 24</Tag>,
      sorter: (a, b) => a.occupied_count - b.occupied_count,
    },
    {
      title: 'Free Locations',
      dataIndex: 'free_count',
      key: 'free_count',
      render: (val: number) => <Tag color="success">{val} / 24</Tag>,
      sorter: (a, b) => a.free_count - b.free_count,
    },
    {
      title: 'Occupancy %',
      key: 'occupancy_pct',
      render: (_, record) => {
        const total = record.occupied_count + record.free_count || 24;
        return `${Math.round((record.occupied_count / total) * 100)}%`;
      },
    },
  ];

  const palletColumns: ColumnsType<Pallet> = [
    {
      title: 'Location',
      dataIndex: 'location_label',
      key: 'location_label',
      render: (val?: string) => <Tag color="blue">{val || '—'}</Tag>,
      sorter: (a, b) =>
        (a.location_label ?? '').localeCompare(b.location_label ?? ''),
    },
    {
      title: 'Pallet Number',
      dataIndex: 'pallet_number',
      key: 'pallet_number',
      sorter: (a, b) => a.pallet_number.localeCompare(b.pallet_number),
    },
    {
      title: 'Barcode',
      dataIndex: 'barcode',
      key: 'barcode',
    },
    {
      title: 'Item / Product',
      dataIndex: 'item_name',
      key: 'item_name',
      sorter: (a, b) => a.item_name.localeCompare(b.item_name),
    },
    {
      title: 'Quantity',
      dataIndex: 'quantity',
      key: 'quantity',
      sorter: (a, b) => a.quantity - b.quantity,
    },
    {
      title: 'Loaded At',
      dataIndex: 'loaded_at',
      key: 'loaded_at',
      render: (val: string) => new Date(val).toLocaleString(),
      sorter: (a, b) =>
        new Date(a.loaded_at).getTime() - new Date(b.loaded_at).getTime(),
    },
  ];

  const occupiedCount = stats?.occupied_count ?? 0;
  const freeCount = stats?.free_count ?? 24;
  const totalStorage = stats?.total_storage ?? 24;

  return (
    <Space orientation="vertical" size="large" style={{ width: '100%' }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <Title level={4} style={{ margin: 0 }}>
          Auditor Dashboard (Read-Only)
        </Title>
        <Button icon={<ReloadOutlined />} onClick={fetchDashboardData}>
          Refresh
        </Button>
      </div>

      {error && <Alert type="warning" showIcon title={error} />}

      {/* Current Occupancy Stats */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="Occupied Storage Locations"
              value={occupiedCount}
              suffix={`/ ${totalStorage}`}
              styles={{ content: { color: '#cf1322' } }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="Free Storage Locations"
              value={freeCount}
              suffix={`/ ${totalStorage}`}
              styles={{ content: { color: '#389e0d' } }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="Pallets Currently in Stock"
              value={pallets.length}
            />
          </Card>
        </Col>
      </Row>

      {/* 7-Day Historical Occupancy Table (no charts) */}
      <Card title="Past 7 Days — Daily Occupancy History">
        <Table<OccupancySnapshot>
          rowKey="date"
          columns={historyColumns}
          dataSource={history}
          loading={loading}
          pagination={false}
          scroll={{ x: 500 }}
        />
      </Card>

      {/* Current Pallets in Stock Table */}
      <Card
        title="Current Pallets in Warehouse"
        extra={
          <Input
            placeholder="Search pallet, barcode, item, location"
            prefix={<SearchOutlined />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            allowClear
            style={{ width: 260, maxWidth: '100%' }}
          />
        }
      >
        <Table<Pallet>
          rowKey="id"
          columns={palletColumns}
          dataSource={filteredPallets}
          loading={loading}
          scroll={{ x: 680 }}
          pagination={{ pageSize: 10 }}
        />
      </Card>
    </Space>
  );
};

export default AuditorPage;
