export type TimelineStatus = "done" | "active" | "pending" | "error";

export interface TimelineItem {
  id?: string;
  title: string;
  description?: string;
  /** 时间戳，如 "2026-12-08 14:20"。 */
  time?: string;
  /** 审批人 / 操作人。 */
  actor?: string;
  status?: TimelineStatus;
  /** 自定义节点图标名，默认按 status 取。 */
  icon?: string;
}
