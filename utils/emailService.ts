import emailjs from '@emailjs/browser';
import { Task, UserData } from '../types';

// TODO: Replace with your actual EmailJS credentials
const SERVICE_ID = 'service_0rl6wrq';
const TEMPLATE_ID = 'template_rw6ybek';
const PUBLIC_KEY = 'y67tP94L4UpM4hv_a';

export const initEmail = () => {
    emailjs.init(PUBLIC_KEY);
};

export const sendTaskCreatedEmail = async (task: Task, user: UserData) => {
    if (!user.email) return;

    try {
        await emailjs.send(SERVICE_ID, TEMPLATE_ID, {
            to_email: user.email,
            to_name: user.displayName || 'User',
            subject: 'New Task Created',
            message: `You have successfully created a new task: "${task.text}".`,
            task_status: 'Created',
            task_deadline: task.dueDate ? new Date(task.dueDate as any).toLocaleDateString() : 'No Deadline'
        });
        console.log('Task Created Email sent successfully');
    } catch (error) {
        console.error('Failed to send Task Created Email:', error);
    }
};

export const sendTaskCompletedEmail = async (task: Task, user: UserData) => {
    if (!user.email) return;

    // Check if missed deadline
    const isLate = task.dueDate && new Date() > new Date(task.dueDate as any);
    const timeliness = isLate ? 'Completed Late' : 'Completed On Time';

    try {
        await emailjs.send(SERVICE_ID, TEMPLATE_ID, {
            to_email: user.email,
            to_name: user.displayName || 'User',
            subject: 'Task Completed',
            message: `Great job! You have completed the task: "${task.text}".`,
            task_status: timeliness,
            task_deadline: task.dueDate ? new Date(task.dueDate as any).toLocaleDateString() : 'No Deadline'
        });
        console.log('Task Completed Email sent successfully');
    } catch (error) {
        console.error('Failed to send Task Completed Email:', error);
    }
};

export const sendDeadlineMissedEmail = async (task: Task, user: UserData) => {
    if (!user.email) return;

    try {
        await emailjs.send(SERVICE_ID, TEMPLATE_ID, {
            to_email: user.email,
            to_name: user.displayName || 'User',
            subject: 'Deadline Missed',
            message: `Attention! The deadline for your task "${task.text}" has passed. Please address this immediately.`,
            task_status: 'Overdue',
            task_deadline: task.dueDate ? new Date(task.dueDate as any).toLocaleDateString() : 'Unknown'
        });
        console.log('Deadline Missed Email sent successfully');
    } catch (error) {
        console.error('Failed to send Deadline Missed Email:', error);
    }
};

export const sendWelcomeEmail = async (user: UserData) => {
    if (!user.email) return;

    try {
        await emailjs.send(SERVICE_ID, TEMPLATE_ID, {
            to_email: user.email,
            to_name: user.displayName || 'User',
            subject: 'Welcome to SimpleTasks! Ready to level up? 🚀',
            message: `Welcome to SimpleTasks! Here, productivity isn't just about getting things done—it's about rewarding your progress. Every task you complete earns you XP. Head over to your Kanban Board and create your first task!`,
            task_status: 'Account Created',
            task_deadline: new Date().toLocaleDateString()
        });
        console.log('Welcome Email sent successfully');
    } catch (error) {
        console.error('Failed to send Welcome Email:', error);
    }
};

export const sendOnboardingDay2Email = async (user: UserData) => {
    if (!user.email) return;

    try {
        await emailjs.send(SERVICE_ID, TEMPLATE_ID, {
            to_email: user.email,
            to_name: user.displayName || 'User',
            subject: 'How to Level Up Fast in SimpleTasks ⚡',
            message: `You've been with us for 2 days! Let's talk about leveling up. Completing daily tasks earns you consistent XP. The more you play, the higher you climb. Log in today to claim your daily points.`,
            task_status: 'Onboarding - XP Guide',
            task_deadline: new Date().toLocaleDateString()
        });
        console.log('Day 2 Onboarding Email sent successfully');
    } catch (error) {
        console.error('Failed to send Day 2 Onboarding Email:', error);
    }
};

export const sendOnboardingDay5Email = async (user: UserData) => {
    if (!user.email) return;

    try {
        await emailjs.send(SERVICE_ID, TEMPLATE_ID, {
            to_email: user.email,
            to_name: user.displayName || 'User',
            subject: 'Are you ready for a 21-Day Challenge? 🏆',
            message: `It's Day 5 of your journey! Have you joined a 21-Day Challenge yet? Challenges are the fastest way to earn massive XP boosts and build lasting habits. Go to the Challenges tab to start one now.`,
            task_status: 'Onboarding - Challenge',
            task_deadline: new Date().toLocaleDateString()
        });
        console.log('Day 5 Onboarding Email sent successfully');
    } catch (error) {
        console.error('Failed to send Day 5 Onboarding Email:', error);
    }
};

export const sendPendingTaskNudgeEmail = async (user: UserData, pendingCount: number, randomTaskTitle: string) => {
    if (!user.email) return;

    try {
        await emailjs.send(SERVICE_ID, TEMPLATE_ID, {
            to_email: user.email,
            to_name: user.displayName || 'User',
            subject: 'You have tasks waiting for you! ⏳',
            message: `Just a quick heads-up! We noticed you left a few tasks hanging on your Kanban board. You currently have ${pendingCount} tasks waiting. For example: "${randomTaskTitle}". Claim your XP today!`,
            task_status: `${pendingCount} Tasks Pending`,
            task_deadline: 'Action Required'
        });
        console.log('Pending Task Nudge sent successfully to', user.email);
    } catch (error) {
        console.error('Failed to send Pending Task Nudge:', error);
    }
};

export const sendFocusTaskCompletedEmail = async (task: Task, user: UserData) => {
    if (!user.email) return;

    try {
        await emailjs.send(SERVICE_ID, TEMPLATE_ID, {
            to_email: user.email,
            to_name: user.displayName || 'User',
            subject: 'Focus Session Goal Achieved',
            message: `You stayed focused and crushed your goal: "${task.text}". Keep up the momentum!`,
            task_status: 'Focus Complete',
            task_deadline: new Date().toLocaleDateString()
        });
        console.log('Focus Task Email sent successfully');
    } catch (error) {
        console.error('Failed to send Focus Task Email:', error);
    }
};

export const sendCertificateEmail = async (user: UserData, certificateTitle: string, level: number) => {
    if (!user.email) return;

    try {
        await emailjs.send(SERVICE_ID, TEMPLATE_ID, {
            to_email: user.email,
            to_name: user.displayName || 'User',
            subject: `Certificate Earned: ${certificateTitle}`,
            message: `Congratulations! You have earned the "${certificateTitle}" (Level ${level}) certificate for your outstanding productivity.`,
            task_status: 'Certificate Earned',
            task_deadline: `Issued: ${new Date().toLocaleDateString()}`
        });
        console.log('Certificate Email sent successfully');
    } catch (error) {
        console.error('Failed to send Certificate Email:', error);
    }
};
