import React, { useState, useEffect } from 'react';
import { db } from '../../utils/firebase';
import { collection, onSnapshot } from 'firebase/firestore';
import Analytics from './Analytics';
import { UserData, Task } from '../../types';

const AnalyticsPage: React.FC = () => {
    const [users, setUsers] = useState<UserData[]>([]);
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const qUsers = collection(db, 'users');
        const qTasks = collection(db, 'tasks');

        const unsubUsers = onSnapshot(qUsers, (snap) => {
            setUsers(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as UserData)));
        });

        const unsubTasks = onSnapshot(qTasks, (snap) => {
            setTasks(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Task)));
            setLoading(false);
        });

        return () => {
            unsubUsers();
            unsubTasks();
        };
    }, []);

    if (loading) return <div className="p-8 text-center text-slate-500">Loading analytics...</div>;

    return (
        <Analytics
            users={users}
            metrics={{ totalTasks: tasks.length }}
        />
    );
};

export default AnalyticsPage;
