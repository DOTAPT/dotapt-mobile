import { ApiError, publicHttpClient } from '@/api';
import type { Hero } from '../types/hero';
export type HeroDto = {
    id: number;
    name: string;
    image_url: string | null;
    roles?: string[];
    attribute: string | null;
    attack_type: string | null;
};
const attributes: Record<string, Hero['attribute']> = {
    str: 'Сила',
    agi: 'Ловкость',
    int: 'Интеллект',
    all: 'Универсальный',
};
const roles: Record<string, string> = {
    Carry: 'Керри',
    Support: 'Поддержка',
    Nuker: 'Маг',
    Disabler: 'Контроль',
    Jungler: 'Лесник',
    Durable: 'Танк',
    Escape: 'Побег',
    Pusher: 'Пушер',
    Initiator: 'Инициатор',
};
function mapHero(hero: HeroDto): Hero {
    return {
        id: hero.id,
        name: hero.name,
        slug: String(hero.id),
        image: hero.image_url ?? undefined,
        attribute: attributes[hero.attribute ?? ''] ?? 'Нет данных',
        roles: (hero.roles ?? []).map((role) => roles[role] ?? role).join(' / ') || 'Нет данных',
        attack:
            hero.attack_type === 'Melee' ? 'Ближний бой' : hero.attack_type === 'Ranged' ? 'Дальний бой' : 'Нет данных',
    };
}
export async function getHeroes(): Promise<Hero[]> {
    const { data } = await publicHttpClient.get<{ heroes: HeroDto[] }>('/heroes');
    if (!Array.isArray(data.heroes)) throw new ApiError('Сервер вернул некорректный каталог.', 'configuration');
    return data.heroes.map(mapHero);
}
export async function searchHeroes(name: string): Promise<Hero[]> {
    const { data } = await publicHttpClient.get<{ heroes: HeroDto[] }>('/heroes/search', {
        params: { name: name.trim() },
    });
    return data.heroes.map(mapHero);
}
export async function getHero(id: number): Promise<Hero> {
    const hero = (await getHeroes()).find((entry) => entry.id === id);
    if (!hero) throw new ApiError('Герой не найден.', 'not-found');
    return hero;
}
