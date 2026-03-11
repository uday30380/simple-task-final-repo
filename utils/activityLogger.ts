import { db } from './firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export type ActivityType =
    | 'LOGIN'
    | 'LOGOUT'
    | 'TASK_CREATE'
    | 'TASK_COMPLETE'
    | 'TASK_DELETE'
    | 'PROFILE_UPDATE'
    | 'CHALLENGE_PROGRESS'
    | 'NOTE_CREATE';

export interface ActivityLog {
    userId: string;
    type: ActivityType;
    description: string;
    metadata?: Record<string, unknown>;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    timestamp: any;
}

export const logUserActivity = async (
    userId: string,
    type: ActivityType,
    description: string,
    metadata: Record<string, unknown> = {}
) => {
    if (!userId) return;

    try {
        await addDoc(collection(db, 'user_activities'), {
            userId,
            type,
            description,
            metadata,
            timestamp: serverTimestamp()
        });
    } catch (error) {
        console.error("Failed to log activity:", error);
        // We don't want to break the app if logging fails, so we just log the error
    }
};
