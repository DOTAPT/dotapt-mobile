import { env, ApiError, isEmptyScenario, mockOperation } from '@/api';
import * as remote from './patches.http';

export type Patch = { id: string; version: string; releaseDate: string; detailsUrl: string | null };
const patches: Patch[] = [
    { id: 'demo-736c', version: '7.36c', releaseDate: '2024-06-24', detailsUrl: 'https://www.dota2.com/patches/7.36c' },
    { id: 'demo-736b', version: '7.36b', releaseDate: '2024-06-05', detailsUrl: 'https://www.dota2.com/patches/7.36b' },
];
const mockGetPatches = (): Promise<Patch[]> => mockOperation('patches.list', () => (isEmptyScenario() ? [] : patches));
const mockGetPatch = (id: string): Promise<Patch> =>
    mockOperation('patches.details', () => {
        const patch = patches.find((entry) => entry.id === id);
        if (!patch) throw new ApiError('Патч не найден.', 'not-found');
        return patch;
    });

export const getPatches = env.useMockApi ? mockGetPatches : remote.getPatches;

export const getPatch = env.useMockApi ? mockGetPatch : remote.getPatch;
