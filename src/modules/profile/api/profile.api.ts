import { env, mockOperation } from '@/api';
import * as remote from './profile.http';

import { getMockProfile, updateMockProfile, type UserProfile } from '@/modules/auth';
const mockGetProfile = (userId: string): Promise<UserProfile> =>
    mockOperation('profile.get', () => getMockProfile(userId));
const mockUpdateProfile = (userId: string, username: string): Promise<UserProfile> =>
    mockOperation('profile.update', () => updateMockProfile(userId, username));

export const getProfile = env.useMockApi ? mockGetProfile : remote.getProfile;

export const updateProfile = env.useMockApi ? mockUpdateProfile : remote.updateProfile;
