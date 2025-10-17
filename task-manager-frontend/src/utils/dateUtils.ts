import { format, parseISO, isPast, isToday, isTomorrow } from "date-fns";

export const formatDate = (dateString: string): string => {
  try {
    const date = parseISO(dateString);
    return format(date, "PPP");
  } catch {
    return dateString;
  }
};

export const formatDateTime = (dateString: string): string => {
  try {
    const date = parseISO(dateString);
    return format(date, "PPP p");
  } catch {
    return dateString;
  }
};

export const formatDateForInput = (dateString: string): string => {
  try {
    const date = parseISO(dateString);
    return format(date, "yyyy-MM-dd'T'HH:mm");
  } catch {
    return "";
  }
};

export const isOverdue = (dateString: string): boolean => {
  try {
    const date = parseISO(dateString);
    return isPast(date) && !isToday(date);
  } catch {
    return false;
  }
};

export const getDueDateLabel = (dateString: string): string => {
  try {
    const date = parseISO(dateString);

    if (isToday(date)) {
      return "Due today";
    }

    if (isTomorrow(date)) {
      return "Due tomorrow";
    }

    if (isOverdue(dateString)) {
      return "Overdue";
    }

    return `Due ${formatDate(dateString)}`;
  } catch {
    return "Invalid date";
  }
};
