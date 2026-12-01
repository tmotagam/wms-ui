export type UserRole = 'admin' | 'auditor' | 'technician';

export interface User {
  id: number;
  username: string;
  role: UserRole;
  email?: string;
  is_active: boolean;
  date_joined?: string;
}

export interface CreateUserPayload {
  username: string;
  password: string;
  role: UserRole;
  email?: string;
}

export interface UpdateUserPayload {
  role?: UserRole;
  email?: string;
  is_active?: boolean;
}

export interface Pallet {
  id: number;
  pallet_number: string;
  barcode: string;
  item_name: string;
  quantity: number;
  loaded_at: string;
  location_label?: string;
}

export interface StorageLocation {
  id: number;
  label: string; // e.g., "A1" .. "E5"
  is_transfer_point: boolean;
  pallet: Pallet | null;
}

export interface LoadPalletPayload {
  pallet_number: string;
  barcode: string;
  item_name: string;
  quantity: number;
  destination: string;
}

export interface ShuttleInfo {
  id: number;
  identifier: string;
  status: 'idle' | 'active' | 'maintenance';
  battery_percentage: number;
}

export interface OccupancySnapshot {
  id?: number;
  date: string;
  occupied_count: number;
  free_count: number;
  recorded_at?: string;
}

export interface CurrentOccupancyStats {
  occupied_count: number;
  free_count: number;
  total_storage: number;
}
