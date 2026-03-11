import { useEffect, useRef } from 'react';
import { Task } from '../types';
import { useSound } from './useSound';

export const useTaskReminders = (tasks: Task[]) => {
    const { play } = useSound();
    const notifiedTasks = useRef<Set<string>>(new Set());

    // Request permission on mount
    useEffect(() => {
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission();
        }
    }, []);

    // Check for due tasks every minute
    useEffect(() => {
        const checkDueTasks = () => {
            if (Notification.permission !== 'granted') return;

            const now = Date.now();
            tasks.forEach(task => {
                if (task.completed || !task.dueDate) return;

                const dueDate = typeof task.dueDate === 'number'
                    ? task.dueDate
                    : new Date(task.dueDate as string | number | Date).getTime(); // Fixed Type Error

                // Notify if due within the last minute (or just now) and not yet notified
                const timeDiff = now - dueDate;

                // Condition: Due time is passed, but not by more than 120 seconds (so we catch it exactly once when polling)
                if (timeDiff >= 0 && timeDiff < 120000 && !notifiedTasks.current.has(task.id)) {
                    // Send Notification
                    new Notification(`Task Due: ${task.text}`, {
                        body: `It's time to complete this task!`,
                        icon: '/logo.png', // Assuming public logo exists
                        tag: task.id // Prevent Duplicate notifications for same ID
                    });

                    // Play sound
                    play('pop');

                    // Mark as notified
                    notifiedTasks.current.add(task.id);
                }
            });
        };

        // Run immediately and then interval
        // interval 30s to likely catch the minute
        const intervalId = setInterval(checkDueTasks, 30000);

        return () => clearInterval(intervalId);
    }, [tasks, play]); // Re-run if tasks change to ensure we have latest data
};
