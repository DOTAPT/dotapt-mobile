import { publicHttpClient } from '@/api';
import type { Patch } from './patches.api';
type PatchDto = { id: number; version: string; release_date: string; details_url: string | null };
const mapPatch = (patch: PatchDto): Patch => ({
    id: String(patch.id),
    version: patch.version,
    releaseDate: patch.release_date,
    detailsUrl: patch.details_url,
});
export async function getPatches(): Promise<Patch[]> {
    return (await publicHttpClient.get<{ patches: PatchDto[] }>('/patches')).data.patches.map(mapPatch);
}
export async function getPatch(id: string): Promise<Patch> {
    return mapPatch((await publicHttpClient.get<PatchDto>('/patches/' + encodeURIComponent(id))).data);
}
