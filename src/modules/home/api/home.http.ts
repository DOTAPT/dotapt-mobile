import { getPatches } from '@/modules/patches/api/patches.api';
import type { HomeSummary } from './home.api';
export async function getHomeSummary(): Promise<HomeSummary> {
    const patches = await getPatches();
    const now = Date.now();
    const latest = patches
        .filter((p) => Number.isFinite(Date.parse(p.releaseDate)) && Date.parse(p.releaseDate) <= now)
        .sort((a, b) => Date.parse(b.releaseDate) - Date.parse(a.releaseDate))[0];
    return {
        patch: latest?.version ?? null,
        daysSincePatch: latest ? Math.floor((now - Date.parse(latest.releaseDate)) / 86400000) : null,
        daysUntilTournament: null,
        tournament: null,
    };
}
