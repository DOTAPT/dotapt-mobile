import { useEffect } from 'react';
import { RootNavigator } from './navigation';
import { AppProviders } from './providers/AppProviders';

export const App = () => {
    useEffect(() => {
        const startedAt = Date.now();

        fetch('https://dotapt-backend.onrender.com/api/patches')
            .then(async (response) => {
                console.log('[FETCH STATUS]', response.status);
                console.log('[FETCH TIME]', Date.now() - startedAt);
                console.log('[FETCH DATA]', await response.text());
            })
            .catch((error) => {
                console.log('[FETCH ERROR]', error);
            });
    }, []);

    return (
        <AppProviders>
            <RootNavigator />
        </AppProviders>
    );
};