// The notification bell (Laravel /api/v1/{panel}/notifications).

export type PanelNotification = {
  id: string;
  /** welcome | approved | rejected | suspended | reactivated (anything new shows a bell) */
  kind: string;
  title: string;
  body: string;
  /** a path in this panel, e.g. /settings */
  url: string;
  read: boolean;
  created_at: string;
};

export type NotificationPage = { data: PanelNotification[]; unread: number; next_page: number | null };
