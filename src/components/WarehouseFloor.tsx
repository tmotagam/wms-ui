import React, { useCallback, useState } from 'react';
import {
  Alert,
  Button,
  Card,
  Descriptions,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Space,
  Spin,
  Typography,
  message,
} from 'antd';
import { ReloadOutlined } from '@ant-design/icons';
import apiClient from '../api/client';
import { useAuth } from '../auth/authcontext';
import WarehouseGrid from './WarehouseGrid';
import { usePolling } from '../hooks/usePolling';
import type { LoadPalletPayload, StorageLocation } from '../types';

const { Title, Text } = Typography;

interface WarehouseFloorProps {
  /** Override whether load/unload actions are enabled. Defaults to admin/technician role check. */
  canOperate?: boolean;
  title?: string;
  pollIntervalMs?: number;
}

/**
 * WarehouseFloor
 * Smart wrapper around WarehouseGrid that manages:
 * 1. Fetching locations from `/api/warehouse/locations/` and polling every 5s.
 * 2. Opening the Pallet Details modal when an occupied cell is clicked.
 * 3. Handling Load (via A1) and Unload actions when `canOperate` is true
 *    (enabled for Admin and Technician roles, read-only for Auditor).
 */
const WarehouseFloor: React.FC<WarehouseFloorProps> = ({
  canOperate,
  title = 'Warehouse Floor Map (5×5)',
  pollIntervalMs = 5000,
}) => {
  const { user } = useAuth();
  const hasOperateAccess =
    canOperate !== undefined
      ? canOperate
      : user?.role === 'admin' || user?.role === 'technician';

  const [locations, setLocations] = useState<StorageLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedLocation, setSelectedLocation] = useState<StorageLocation | null>(null);
  const [loadModalOpen, setLoadModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form] = Form.useForm<LoadPalletPayload>();

  const fetchLocations = useCallback(async () => {
    try {
      const res = await apiClient.get<StorageLocation[]>('/warehouse/locations/');
      setLocations(res.data);
      setError(null);
    } catch {
      setError('Unable to reach warehouse API. Retrying automatically every 5s.');
    } finally {
      setLoading(false);
    }
  }, []);

  usePolling(fetchLocations, pollIntervalMs);

  const freeLocations = locations.filter(
    (loc) => !loc.is_transfer_point && loc.pallet === null
  );
  const occupiedCount = locations.filter(
    (loc) => !loc.is_transfer_point && loc.pallet !== null
  ).length;
  const freeCount = freeLocations.length;

  const handleSelectLocation = (loc: StorageLocation) => {
    if (loc.is_transfer_point) {
      message.info('A1 is the transient transfer point where pallets enter and leave.');
      return;
    }

    if (loc.pallet) {
      setSelectedLocation(loc);
      return;
    }

    if (hasOperateAccess) {
      form.resetFields();
      form.setFieldsValue({ destination: loc.label, quantity: 1 });
      setLoadModalOpen(true);
    } else {
      message.info(`${loc.label} is currently free.`);
    }
  };

  const handleLoadSubmit = async (values: LoadPalletPayload) => {
    setSubmitting(true);
    try {
      await apiClient.post('/warehouse/load/', values);
      message.success(`Pallet ${values.pallet_number} loaded to ${values.destination}`);
      setLoadModalOpen(false);
      form.resetFields();
      await fetchLocations();
    } catch (err: unknown) {
      const apiErr = err as { response?: { data?: { detail?: string } } };
      message.error(apiErr.response?.data?.detail || 'Failed to load pallet.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUnload = async (label: string) => {
    setSubmitting(true);
    try {
      await apiClient.post(`/warehouse/unload/${label}/`);
      message.success(`Pallet unloaded from ${label} via A1.`);
      setSelectedLocation(null);
      await fetchLocations();
    } catch (err: unknown) {
      const apiErr = err as { response?: { data?: { detail?: string } } };
      message.error(apiErr.response?.data?.detail || 'Failed to unload pallet.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
          marginBottom: 16,
        }}
      >
        <div>
          <Title level={4} style={{ margin: 0 }}>
            {title}
          </Title>
          <Text type="secondary">
            Occupied: {occupiedCount} / 24 &nbsp;|&nbsp; Free: {freeCount} / 24
          </Text>
        </div>

        <Space wrap>
          <Button icon={<ReloadOutlined />} onClick={fetchLocations}>
            Refresh
          </Button>
        </Space>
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
        <div style={{ textAlign: 'center', padding: 48 }}>
          <Spin size="large" />
        </div>
      ) : (
        <WarehouseGrid
          locations={locations}
          selectedLabel={selectedLocation?.label}
          onSelectLocation={handleSelectLocation}
        />
      )}

      {/* Occupied Location / Pallet Details Modal */}
      <Modal
        title={`Location ${selectedLocation?.label} — Pallet Details`}
        open={Boolean(selectedLocation)}
        onCancel={() => setSelectedLocation(null)}
        mask={{ closable: false }}
        keyboard={false}
        closable={false}
        footer={
          hasOperateAccess && selectedLocation
            ? [
              <Button key="close" onClick={() => setSelectedLocation(null)}>
                Close
              </Button>,
              <Popconfirm
                key="unload"
                title="Unload pallet?"
                description={`Return pallet ${selectedLocation.pallet?.pallet_number} to A1 and remove from stock?`}
                onConfirm={() => handleUnload(selectedLocation.label)}
                okText="Yes, Unload"
                cancelText="Cancel"
              >
                <Button type="primary" danger loading={submitting}>
                  Unload Pallet
                </Button>
              </Popconfirm>,
            ]
            : [
              <Button key="close" onClick={() => setSelectedLocation(null)}>
                Close
              </Button>,
            ]
        }
      >
        {selectedLocation?.pallet && (
          <Descriptions bordered column={1} size="small">
            <Descriptions.Item label="Pallet Number">
              {selectedLocation.pallet.pallet_number}
            </Descriptions.Item>
            <Descriptions.Item label="Barcode">
              {selectedLocation.pallet.barcode}
            </Descriptions.Item>
            <Descriptions.Item label="Item / Product">
              {selectedLocation.pallet.item_name}
            </Descriptions.Item>
            <Descriptions.Item label="Quantity">
              {selectedLocation.pallet.quantity}
            </Descriptions.Item>
            <Descriptions.Item label="Loaded At">
              {new Date(selectedLocation.pallet.loaded_at).toLocaleString()}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>

      {/* Load Pallet Dialog */}
      <Modal
        title="Load Pallet (via A1 Transfer Point)"
        open={loadModalOpen}
        onCancel={() => setLoadModalOpen(false)}
        mask={{ closable: false }}
        keyboard={false}
        closable={false}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleLoadSubmit}
          initialValues={{ quantity: 1 }}
        >
          <Form.Item
            label="Pallet Number"
            name="pallet_number"
            rules={[{ required: true, message: 'Pallet number is required' }]}
          >
            <Input placeholder="e.g. PLT-1001" />
          </Form.Item>

          <Form.Item
            label="Barcode"
            name="barcode"
            rules={[{ required: true, message: 'Barcode is required' }]}
          >
            <Input placeholder="e.g. 8901234567890" />
          </Form.Item>

          <Form.Item
            label="Item / Product Name"
            name="item_name"
            rules={[{ required: true, message: 'Item name is required' }]}
          >
            <Input placeholder="e.g. Steel Bearings" />
          </Form.Item>

          <Form.Item
            label="Quantity"
            name="quantity"
            rules={[
              { required: true, message: 'Quantity is required' },
              { type: 'number', min: 1, message: 'Quantity must be at least 1' },
            ]}
          >
            <InputNumber min={1} style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            label="Destination Storage Location"
            name="destination"
          >
            <Input
              disabled
              placeholder="Select a free location"
            />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setLoadModalOpen(false)}>Cancel</Button>
              <Button type="primary" htmlType="submit" loading={submitting}>
                Confirm Load
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

export default WarehouseFloor;
