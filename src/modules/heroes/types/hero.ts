export type Hero = {
    id: number;
    name: string;
    slug: string;
    attribute: 'Сила' | 'Ловкость' | 'Интеллект' | 'Универсальный' | 'Нет данных';
    roles: string;
    attack: string;
    image?: number | string;
};
