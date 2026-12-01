import { mockOperation } from '@/api';
import { getMockProfile, updateMockProfile, type UserProfile } from '@/modules/auth';
export const getProfile = (userId: string): Promise<UserProfile> =>
    mockOperation('profile.get', () => getMockProfile(userId));
export const updateProfile = (userId: string, username: string): Promise<UserProfile> =>
    mockOperation('profile.update', () => updateMockProfile(userId, username));
