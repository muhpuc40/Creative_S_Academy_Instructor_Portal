// Data from the Laravel instructor API (/api/v1/instructor/...).

/** GET /devices: a signed-in device (Settings > Devices). */
export type Device = {
  id: number;
  device_name: string | null;
  platform: string | null;
  browser: string | null;
  ip_address: string | null;
  /** "Dhaka, Bangladesh"; null for a local address or when unknown */
  location: string | null;
  last_used_at: string | null;
  is_current: boolean;
};
