export type UserRole = 'super_admin' | 'org_admin' | 'end_user';
export type UserStatus = 'active' | 'suspended' | 'deleted';
export type OrgStatus = 'active' | 'suspended';
export type AddressCategory = 'home' | 'office' | 'delivery_point' | 'other';
export type NotificationType = 'address_shared' | 'org_invite' | 'admin_action' | 'system';
export type SearchResultType = 'address' | 'user' | 'route';

export type AuditAction =
  | 'ADDRESS_CREATED' | 'ADDRESS_UPDATED' | 'ADDRESS_DELETED'
  | 'USER_INVITED' | 'USER_SUSPENDED' | 'ROLE_CHANGED'
  | 'LOGIN' | 'LOGIN_FAILED' | 'ROUTE_SIMULATED'
  | 'ORG_CREATED' | 'ORG_SUSPENDED' | 'ORG_DELETED'
  | 'USER_DELETED' | 'SETTINGS_UPDATED' | 'USER_IMPERSONATED';

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  orgId: string;
  orgName: string;
  avatarUrl: string | null;
  status: UserStatus;
  addressCount: number;
  lastActive: string;
  createdAt: string;
}

export interface Address {
  id: string;
  code: string;
  name: string;
  category: AddressCategory;
  description: string;
  lat: number;
  lng: number;
  region: string;
  reverseGeocodedAddress: string;
  userId: string;
  userName: string;
  orgId: string;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Route {
  id: string;
  name: string;
  originLat: number;
  originLng: number;
  originName: string;
  destinationId: string;
  destinationName: string;
  coordinates: [number, number][];
  distanceKm: number;
  estimatedMinutes: number;
  qualityScore: number;
  userId: string;
  createdAt: string;
}

export interface Organization {
  id: string;
  name: string;
  logoUrl: string | null;
  ownerId: string;
  ownerName: string;
  primaryRegion: string;
  addressCodePrefix: string;
  userCount: number;
  addressCount: number;
  status: OrgStatus;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  action: AuditAction;
  resourceType: string;
  resourceId: string;
  resourceName: string;
  ipAddress: string;
  orgId: string;
  orgName: string;
  details: string;
}

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface SearchResult {
  type: SearchResultType;
  id: string;
  title: string;
  subtitle: string;
}

export interface OrgSettings {
  name: string;
  logoUrl: string | null;
  primaryRegion: string;
  addressCodePrefix: string;
}

export interface SystemSettings {
  maintenanceMode: boolean;
  newSignupsEnabled: boolean;
  googleSsoEnabled: boolean;
  addressCodeFormat: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface OrgDashboardStats {
  totalUsers: number;
  totalAddresses: number;
  addressesThisMonth: number;
  activeRoutes: number;
  addressesOverTime: { date: string; count: number }[];
  userActivityHeatmap: { day: string; hour: number; count: number }[];
  topUsers: { userId: string; userName: string; addressCount: number }[];
}

export interface PlatformDashboardStats {
  totalOrganizations: number;
  totalUsers: number;
  totalAddresses: number;
  loginsToday: number;
  orgGrowth: { date: string; count: number }[];
  addressCreation: { date: string; count: number }[];
}

export interface AddressQuery {
  page?: number;
  limit?: number;
  search?: string;
  category?: AddressCategory;
  userId?: string;
  dateFrom?: string;
  dateTo?: string;
  /** Pass 'org' to search all addresses within the user's org (e.g. route planner) */
  scope?: 'org';
}

export interface OrgUserQuery {
  page?: number;
  limit?: number;
  search?: string;
  role?: UserRole;
  status?: 'active' | 'suspended';
}

export interface AuditQuery {
  page?: number;
  limit?: number;
  userId?: string;
  action?: string;
  orgId?: string;
  dateFrom?: string;
  dateTo?: string;
}
