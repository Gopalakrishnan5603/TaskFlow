/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiGet } from '../utils/api';

const TasksContext = createContext(null);

// Tasks assigned to the signed-in user. Used by the My Tasks views.
export function TasksProvider({ children }) {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchTasks = useCallback(async () => {
        // Include tasks assigned to the user and tasks they created for others.
        const res = await apiGet('/tasks?mine=true');
        return res.data || [];
    }, []);

    useEffect(() => {
        let active = true;

        fetchTasks()
            .then((data) => {
                if (!active) return;
                setTasks(data);
                setError('');
            })
            .catch((err) => {
                if (active) setError(err.message || 'Unable to load tasks.');
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [fetchTasks]);

    const refresh = useCallback(async () => {
        setError('');
        try {
            const data = await fetchTasks();
            setTasks(data);
            return data;
        } catch (err) {
            setError(err.message || 'Unable to load tasks.');
            throw err;
        } finally {
            setLoading(false);
        }
    }, [fetchTasks]);

    const value = useMemo(
        () => ({ tasks, loading, error, refresh, setTasks }),
        [tasks, loading, error, refresh]
    );

    return <TasksContext.Provider value={value}>{children}</TasksContext.Provider>;
}

export function useTasks() {
    const ctx = useContext(TasksContext);
    if (!ctx) throw new Error('useTasks must be used within a TasksProvider');
    return ctx;
}
