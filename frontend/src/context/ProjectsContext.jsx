/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiGet } from '../utils/api';

const ProjectsContext = createContext(null);

export function ProjectsProvider({ children }) {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let active = true;

        apiGet('/projects')
            .then((res) => {
                if (!active) return;
                setProjects(res.data || []);
                setError('');
            })
            .catch((err) => {
                if (active) setError(err.message || 'Unable to load projects.');
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, []);

    const refresh = useCallback(async () => {
        setError('');
        try {
            const res = await apiGet('/projects');
            const data = res.data || [];
            setProjects(data);
            return data;
        } catch (err) {
            setError(err.message || 'Unable to load projects.');
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    const value = useMemo(
        () => ({ projects, loading, error, refresh, setProjects }),
        [projects, loading, error, refresh]
    );

    return <ProjectsContext.Provider value={value}>{children}</ProjectsContext.Provider>;
}

export function useProjects() {
    const ctx = useContext(ProjectsContext);
    if (!ctx) throw new Error('useProjects must be used within a ProjectsProvider');
    return ctx;
}
