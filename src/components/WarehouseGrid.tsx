import React from 'react';
import { Card, Space, Tag, Tooltip, Typography } from 'antd';
import {
  CheckCircleOutlined,
  InboxOutlined,
  SwapOutlined,
} from '@ant-design/icons';
import type { StorageLocation } from '../types';

const { Text } = Typography;

const COLUMNS = ['A', 'B', 'C', 'D', 'E'] as const;
const ROWS = [1, 2, 3, 4, 5] as const;

interface WarehouseGridProps {
  locations: StorageLocation[];
  selectedLabel?: string | null;
  onSelectLocation: (location: StorageLocation) => void;
}

/**
 * WarehouseGrid
 * Pure presentational 5×5 grid component (columns A–E, rows 1–5).
 * - A1 is rendered as the transient transfer point (blue dashed border + Swap icon).
 * - Storage cells show green (FREE) or red (OCCUPIED) with both icon and text
 *   so state is never communicated by colour alone.
 * - Wrapped in a horizontal scroll container so it remains usable on mobile screens.
 */
const WarehouseGrid: React.FC<WarehouseGridProps> = ({
  locations,
  selectedLabel,
  onSelectLocation,
}) => {
  // Build a lookup map by label (e.g. "A1" -> StorageLocation)
  const locationMap = React.useMemo(() => {
    const map = new Map<string, StorageLocation>();
    for (const loc of locations) {
      map.set(loc.label.toUpperCase(), loc);
    }
    return map;
  }, [locations]);

  const getCellStyle = (loc: StorageLocation, isSelected: boolean): React.CSSProperties => {
    if (loc.is_transfer_point) {
      return {
        backgroundColor: '#e6f4ff',
        borderColor: isSelected ? '#0958d9' : '#1677ff',
        borderWidth: isSelected ? 2 : 1.5,
        borderStyle: 'dashed',
        cursor: 'pointer',
      };
    }

    if (loc.pallet) {
      // Occupied: red
      return {
        backgroundColor: '#fff1f0',
        borderColor: isSelected ? '#a8071a' : '#ff4d4f',
        borderWidth: isSelected ? 2 : 1.5,
        cursor: 'pointer',
      };
    }

    // Free: green
    return {
      backgroundColor: '#f6ffed',
      borderColor: isSelected ? '#237804' : '#52c41a',
      borderWidth: isSelected ? 2 : 1.5,
      cursor: 'pointer',
    };
  };

  return (
    <div>
      {/* Accessible Legend (colour + icon + text) */}
      <Space wrap size="middle" style={{ marginBottom: 16 }}>
        <Tag icon={<CheckCircleOutlined />} color="success">
          Free Storage
        </Tag>
        <Tag icon={<InboxOutlined />} color="error">
          Occupied Storage
        </Tag>
        <Tag icon={<SwapOutlined />} color="processing">
          A1 — Transfer Point (Entry / Exit)
        </Tag>
      </Space>

      {/* Responsive wrapper for narrow mobile screens */}
      <div style={{ overflowX: 'auto', paddingBottom: 8 }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '36px repeat(5, minmax(96px, 1fr))',
            gap: 8,
            minWidth: 540,
          }}
          role="grid"
          aria-label="Warehouse 5 by 5 floor grid"
        >
          {/* Top-left corner spacer */}
          <div />

          {/* Column Headers A-E */}
          {COLUMNS.map((col) => (
            <div
              key={`col-${col}`}
              style={{
                textAlign: 'center',
                fontWeight: 700,
                fontSize: 14,
                padding: '4px 0',
                color: '#595959',
              }}
            >
              {col}
            </div>
          ))}

          {/* Rows 1-5 */}
          {ROWS.map((row) => (
            <React.Fragment key={`row-${row}`}>
              {/* Row Header */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: 14,
                  color: '#595959',
                }}
              >
                {row}
              </div>

              {/* 5 Cells in this row */}
              {COLUMNS.map((col) => {
                const label = `${col}${row}`;
                const loc: StorageLocation = locationMap.get(label) ?? {
                  id: 0,
                  label,
                  is_transfer_point: label === 'A1',
                  pallet: null,
                };
                const isSelected = selectedLabel === label;
                const isOccupied = Boolean(loc.pallet);

                const tooltipTitle = loc.is_transfer_point
                  ? 'A1: Transfer Point (Pallets enter & leave here)'
                  : isOccupied
                    ? `${label}: ${loc.pallet?.item_name} (Qty: ${loc.pallet?.quantity})`
                    : `${label}: Free storage location`;

                return (
                  <Tooltip key={label} title={tooltipTitle}>
                    <Card
                      size="small"
                      hoverable
                      onClick={() => onSelectLocation(loc)}
                      style={{
                        ...getCellStyle(loc, isSelected),
                        minHeight: 88,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                      }}
                      styles={{
                        body: {
                          padding: '8px 10px',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          height: '100%',
                        },
                      }}
                      data-testid={`cell-${label}`}
                      aria-label={tooltipTitle}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                        }}
                      >
                        <Text strong style={{ fontSize: 14 }}>
                          {label}
                        </Text>
                        {loc.is_transfer_point ? (
                          <SwapOutlined style={{ color: '#1677ff', fontSize: 16 }} />
                        ) : isOccupied ? (
                          <InboxOutlined style={{ color: '#cf1322', fontSize: 16 }} />
                        ) : (
                          <CheckCircleOutlined style={{ color: '#389e0d', fontSize: 16 }} />
                        )}
                      </div>

                      <div style={{ marginTop: 6 }}>
                        {loc.is_transfer_point ? (
                          <Text type="secondary" style={{ fontSize: 11, fontWeight: 600 }}>
                            TRANSFER
                          </Text>
                        ) : isOccupied ? (
                          <>
                            <div
                              style={{
                                fontSize: 11,
                                fontWeight: 700,
                                color: '#cf1322',
                              }}
                            >
                              OCCUPIED
                            </div>
                            <Text
                              ellipsis
                              style={{ fontSize: 11, display: 'block', maxWidth: '100%' }}
                            >
                              {loc.pallet?.pallet_number}
                            </Text>
                          </>
                        ) : (
                          <div
                            style={{
                              fontSize: 11,
                              fontWeight: 700,
                              color: '#389e0d',
                            }}
                          >
                            FREE
                          </div>
                        )}
                      </div>
                    </Card>
                  </Tooltip>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};

export default WarehouseGrid;
