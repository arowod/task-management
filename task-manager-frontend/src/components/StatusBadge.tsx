import React from "react";
import { TaskStatus } from "../types/task";

interface StatusBadgeProps {
  status: TaskStatus;
}

const statusConfig = {
  [TaskStatus.PENDING]: {
    label: "Pending",
    className: "bg-gray-100 text-gray-800",
  },
  [TaskStatus.IN_PROGRESS]: {
    label: "In Progress",
    className: "bg-blue-100 text-blue-800",
  },
  [TaskStatus.COMPLETED]: {
    label: "Completed",
    className: "bg-green-100 text-green-800",
  },
  [TaskStatus.CANCELLED]: {
    label: "Cancelled",
    className: "bg-red-100 text-red-800",
  },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const config = statusConfig[status];

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.className}`}
    >
      {config.label}
    </span>
  );
};
