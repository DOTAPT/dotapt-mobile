export type Hero = {
    id: number;
    name: string;
    slug: string;
    attribute: 'Сила' | 'Ловкость' | 'Интеллект' | 'Универсальный';
    roles: string;
    attack: string;
    image: number;
};
