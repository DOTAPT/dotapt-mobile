import { httpClient, userRequest } from '@/api';
import type { UserProfile } from '@/modules/auth';
type ProfileDto = { id: number; username: string; email: string };
const mapProfile = (profile: ProfileDto): UserProfile => ({ ...profile, id: String(profile.id) });
export async function getProfile(userId: string): Promise<UserProfile> {
    return mapProfile((await httpClient.get<ProfileDto>('/profile', userRequest(userId))).data);
}
export async function updateProfile(userId: string, username: string): Promise<UserProfile> {
    return mapProfile(
        (await httpClient.patch<ProfileDto>('/profile', { username: username.trim() }, userRequest(userId))).data,
    );
}
