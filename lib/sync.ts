import { AppData } from '../types';

// This is a simulated cloud storage. In a real app, this would
// be replaced with calls to Firebase Firestore or a similar service.

let saveTimeout: number;

export const saveUserData = (userId: string, data: AppData): void => {
    clearTimeout(saveTimeout);
    saveTimeout = window.setTimeout(() => {
        try {
            console.log(`Simulating save to cloud for user: ${userId}`);
            localStorage.setItem(`userData_${userId}`, JSON.stringify(data));
        } catch (error) {
            console.error("Failed to save user data", error);
        }
    }, 500);
};

export const getUserData = async (userId: string): Promise<AppData | null> => {
    return new Promise((resolve) => {
        // Simulate network latency
        setTimeout(() => {
            try {
                console.log(`Simulating fetch from cloud for user: ${userId}`);
                const data = localStorage.getItem(`userData_${userId}`);
                resolve(data ? JSON.parse(data) : null);
            } catch (error) {
                console.error("Failed to get user data", error);
                resolve(null);
            }
        }, 300);
    });
};