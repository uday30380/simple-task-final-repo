import { db } from './firebase';
import { doc, updateDoc } from 'firebase/firestore';

export const processPayment = async (amount: number): Promise<boolean> => {
    // Simulate API delay
    return new Promise((resolve) => {
        setTimeout(() => {
            // Always succeed for mock
            console.log(`Processing mock payment of $${amount}`);
            resolve(true);
        }, 2000);
    });
};

export const upgradeUserPlan = async (userId: string) => {
    try {
        const userRef = doc(db, 'users', userId);
        await updateDoc(userRef, {
            role: 'pro',
            plan: 'premium',
            updatedAt: Date.now()
        });
        return true;
    } catch (error) {
        console.error("Error upgrading user:", error);
        throw error;
    }
};
