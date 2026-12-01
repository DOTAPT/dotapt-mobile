import Svg, { Path } from 'react-native-svg';
import { colors } from '@/styles';

const paths = {
    home: 'M3 10 12 3l9 7v11h-6v-7H9v7H3Z',
    shield: 'M12 3 3 6v6c0 5 9 10 9 10s9-5 9-10V6Z',
    swords: 'm3 3 15 15m-4 0 4-4M7 3H3v4m18-4L6 18m0-4 4 4M17 3h4v4M3 21l3-3m12 0 3 3',
    user: 'M20 21v-2a8 8 0 0 0-16 0M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
    back: 'm14 5-7 7 7 7M7 12h14',
    chevron: 'm9 5 7 7-7 7',
    search: 'm21 21-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
    heart: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z',
    lock: 'M5 10h14v11H5ZM8 10V6a4 4 0 0 1 8 0v4',
    eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
    edit: 'm15 4 5 5M3 21l5-1L21 7a2 2 0 0 0-5-5L3 15Z',
    logout: 'M9 3H3v18h6m5-15 6 6-6 6M8 12h12',
    info: 'M12 11v6m0-10v1M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
    plus: 'M12 5v14M5 12h14',
    close: 'm6 6 12 12M6 18 18 6',
    calendar: 'M3 5h18v16H3ZM7 2v6m10-6v6M3 10h18m-14 4h2m4 0h2m-8 4h2m4 0h2',
    trophy: 'M7 3h10v6c0 6-10 6-10 0ZM7 6H3v3c0 3 4 3 4 3m10-6h4v3c0 3-4 3-4 3m-5 2v7m-5 0h10',
    check: 'm5 12 4 4L20 5',
    refresh: 'M20 7a9 9 0 1 0 1 8M20 2v6h-6',
    mail: 'M3 5h18v14H3Zm0 0 9 8 9-8',
    patch: 'M5 2h14v20H5Zm4 5h6M9 11h6M9 15h4',
} as const;

export type IconName = keyof typeof paths;
export const Icon = ({
    name,
    size = 22,
    color = colors.textSecondary,
    filled = false,
}: {
    name: IconName;
    size?: number;
    color?: string;
    filled?: boolean;
}) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path
            d={paths[name]}
            stroke={color}
            strokeWidth={1.6}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill={filled ? color : 'none'}
        />
    </Svg>
);
