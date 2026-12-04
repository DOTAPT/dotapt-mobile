import { env, ApiError, isEmptyScenario, mockOperation } from '@/api';
import * as remote from './builds.http';

import type { BuildDetails, BuildSummary } from '../types/build';

const names = ['Quas-Wex Roamer', 'Exort Damage Carry', 'Fast Aghanim Support'];
const mockGetHeroBuilds = (heroId: number): Promise<BuildSummary[]> =>
    mockOperation('builds.list', () =>
        isEmptyScenario()
            ? []
            : names.map((name, index) => ({
                  id: `${heroId}:${index + 1}`,
                  heroId,
                  name: heroId === 74 ? name : ['Основная сборка', 'Урон и контроль', 'Командная игра'][index],
                  winRate: [52.4, 50.8, 49.1][index],
                  patch: '7.36c',
              })),
    );
const mockGetBuild = (id: string): Promise<BuildDetails> =>
    mockOperation('builds.details', () => {
        const [heroText, buildText] = id.split(':');
        const heroId = Number(heroText),
            index = Number(buildText) - 1;
        if (!Number.isInteger(heroId) || index < 0 || index > 2 || !Number.isInteger(index))
            throw new ApiError('Сборка не найдена.', 'not-found');
        return {
            id,
            heroId,
            name: `Сборка ${index + 1}`,
            winRate: 52.4,
            patch: '7.36c',
            items: isEmptyScenario()
                ? []
                : [
                      { id: 'boots', name: 'Boots of Speed', image: require('@/assets/images/items/boots.png') },
                      {
                          id: 'witch_blade',
                          name: 'Witch Blade',
                          image: require('@/assets/images/items/witch_blade.png'),
                      },
                      {
                          id: 'hand_of_midas',
                          name: 'Hand of Midas',
                          image: require('@/assets/images/items/hand_of_midas.png'),
                      },
                      {
                          id: 'force_staff',
                          name: 'Force Staff',
                          image: require('@/assets/images/items/force_staff.png'),
                      },
                      {
                          id: 'ultimate_scepter',
                          name: 'Aghanim’s Scepter',
                          image: require('@/assets/images/items/ultimate_scepter.png'),
                      },
                      { id: 'orchid', name: 'Orchid Malevolence', image: require('@/assets/images/items/orchid.png') },
                  ],
            abilities:
                heroId !== 74 || isEmptyScenario()
                    ? []
                    : [
                          {
                              name: 'Quas',
                              key: 'Q',
                              image: require('@/assets/images/abilities/invoker_quas.png'),
                              levels: [1, 3, 5, 7, 9],
                          },
                          {
                              name: 'Wex',
                              key: 'W',
                              image: require('@/assets/images/abilities/invoker_wex.png'),
                              levels: [2, 4, 8, 11],
                          },
                          {
                              name: 'Exort',
                              key: 'E',
                              image: require('@/assets/images/abilities/invoker_exort.png'),
                              levels: [10, 13, 14],
                          },
                          {
                              name: 'Invoke',
                              key: 'R',
                              image: require('@/assets/images/abilities/invoker_invoke.png'),
                              levels: [6, 12, 18],
                          },
                      ],
            talents:
                heroId !== 74 || isEmptyScenario()
                    ? []
                    : [
                          { level: 10, left: '+50 к урону от Chaos Meteor', right: '+10 к урону', selected: 'left' },
                          {
                              level: 15,
                              left: '+1 дух от Forge Spirit',
                              right: '+50 к скорости атаки',
                              selected: 'right',
                          },
                          {
                              level: 20,
                              left: '+30% к урону от заклинаний',
                              right: 'Усиленный Ice Wall',
                              selected: 'left',
                          },
                          {
                              level: 25,
                              left: 'Радиальный Deafening Blast',
                              right: 'Дополнительные эффекты сфер',
                              selected: 'right',
                          },
                      ],
        };
    });

export const getHeroBuilds = env.useMockApi ? mockGetHeroBuilds : remote.getHeroBuilds;

export const getBuild = env.useMockApi ? mockGetBuild : remote.getBuild;
