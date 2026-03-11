import { db } from '../utils/firebase';
import { collection, addDoc } from 'firebase/firestore';
import { Task } from '../types';

export const seedTasks = async (userId: string) => {
    const now = Date.now();
    const day = 24 * 60 * 60 * 1000;

    const tasks: Partial<Task>[] = [
        {
            text: "Review Implementation Plan",
            completed: false,
            createdAt: now,
            dueDate: now + day,
            priority: 'medium',
            categoryId: 'Work',
            recurrence: 'none',
            userId: userId,
            subtasks: []
        },
        {
            text: "Buy Groceries",
            completed: false,
            createdAt: now - day,
            dueDate: now + day,
            priority: 'high',
            categoryId: 'Personal',
            recurrence: 'weekly',
            userId: userId,
            subtasks: [
                { id: '1', text: 'Milk', completed: false },
                { id: '2', text: 'Eggs', completed: true }
            ]
        },
        {
            text: "Study React Hooks",
            completed: false,
            createdAt: now - (2 * day),
            priority: 'medium',
            categoryId: 'Study',
            recurrence: 'none',
            userId: userId,
            subtasks: []
        },
        {
            text: "Pay Bills",
            completed: true,
            createdAt: now - (5 * day),
            priority: 'high',
            categoryId: 'Personal',
            recurrence: 'monthly',
            userId: userId,
            subtasks: []
        },
        {
            text: "Gym Session",
            completed: false,
            createdAt: now,
            priority: 'low',
            categoryId: 'Personal',
            recurrence: 'daily',
            userId: userId,
            subtasks: []
        }
    ];

    try {
        const tasksCollection = collection(db, 'tasks');
        for (const task of tasks) {
            await addDoc(tasksCollection, task);
        }
        console.log("Seeding complete!");
    } catch (error) {
        console.error("Error seeding tasks:", error);
    }
};
