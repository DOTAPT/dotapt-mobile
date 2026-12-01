import { RootNavigator } from './navigation';
import { AppProviders } from './providers/AppProviders';

export const App = () => {
    return (
        <AppProviders>
            <RootNavigator />
        </AppProviders>
    );
};
