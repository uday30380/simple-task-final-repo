import { MouseEvent } from 'react';

export type Priority = 'low' | 'medium' | 'high' | 'critical';
export type View = 'home' | 'calendar' | 'focus' | 'why' | 'contact' | 'profile' | 'kanban' | 'healthChart' | 'activity' | 'studentChart' | 'certificate' | 'certificates' | 'connect' | 'challenge' | 'testimonials';
export type Category = 'Work' | 'Study' | 'Shopping' | 'Personal' | 'Other';
export type FilterType = 'all' | 'pending' | 'completed' | 'archived';

export interface UserStats {
  xp: number;
  level: number;
  streak: number;
  lastActive: number; // timestamp
  activityHistory?: Record<string, number>; // "YYYY-MM-DD": count
  hasSeenTutorial?: boolean;
  taskCount?: number;
}


export interface Attachment {
  id: string;
  name: string;
  type: string;
  data: string; // Base64
}

export interface SubTask {
  id: string;
  text: string;
  completed: boolean;
}

export type Recurrence = 'daily' | 'weekly' | 'monthly' | 'none' | 'custom';

export interface Task {
  id: string;
  text: string;
  completed: boolean;
  categoryId: string;
  createdAt: FirestoreTimestamp | number | null; // Firebase Timestamp or Date.now()
  userId: string;

  // New Fields for 20+ Features
  priority?: 'low' | 'medium' | 'high' | 'critical';
  subtasks?: SubTask[];
  attachments?: Attachment[];
  recurrence?: Recurrence;
  recurrenceCustom?: number; // Days
  tags?: string[];
  dueDate?: unknown; // Firebase Timestamp or Date
  startDate?: unknown; // Firebase Timestamp
  estimatedTime?: number; // Minutes
  actualTime?: number; // Minutes
  notes?: string;
  isArchived?: boolean;
  isTrash?: boolean;
  status?: 'todo' | 'in_progress' | 'done';
  myDayDate?: number; // Timestamp for "My Day" logic
  assignedTo?: string; // User ID
  deadlineNotified?: boolean; // For email automation
}

export interface FirestoreTimestamp {
  seconds: number;
  nanoseconds: number;
}

export interface Group {
  id: string;
  name: string;
  description?: string;
  createdBy: string;
  members: string[]; // Array of user IDs
  admins?: string[]; // Array of admin User IDs
  inviteCode: string;
  createdAt: FirestoreTimestamp | null;
}

export interface Comment {
  id: string;
  text: string;
  userId: string;
  userDisplayName?: string;
  createdAt: FirestoreTimestamp | null;
}

export interface IconProps {
  className?: string;
  size?: number;
  onClick?: (e: MouseEvent) => void;
}

export interface UserData {
  id: string;
  email?: string;
  displayName?: string;
  photoURL?: string;
  role?: 'free' | 'pro' | 'admin';
  plan?: string;
  createdAt?: unknown;
  taskCount?: number;
  completedTaskCount?: number; // Added for admin filtering
  hasSeenTutorial?: boolean;
}