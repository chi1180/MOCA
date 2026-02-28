import type { Point } from "./api.points.types";

export type SidebarMode = "add" | "edit" | "delete";

export interface SidebarContentProps {
  mode: SidebarMode;
  editPoint?: Point | null;
  deletingPoint?: Point | null;
  onSubmit: () => void;
  onCancel: () => void;
  isDeleting?: boolean;
}

export interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  mode: SidebarMode;
  title: string;
  children: React.ReactNode;
}
