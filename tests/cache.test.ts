import { expect, jest, test } from '@jest/globals';
import { dehydrate } from '@tanstack/react-query';
import { queryClient, shouldPersistQuery } from '@/app/providers/queryClient';
test('свежий кэш устраняет повторный запрос, персональные данные не сохраняются на диск', async () => {
    queryClient.clear();
    const fetch = jest.fn(async () => ['Invoker']);
    await queryClient.fetchQuery({ queryKey: ['public', 'test-heroes'], queryFn: fetch });
    await queryClient.fetchQuery({ queryKey: ['public', 'test-heroes'], queryFn: fetch });
    expect(fetch).toHaveBeenCalledTimes(1);
    queryClient.setQueryData(['private', 'demo-1', 'profile'], { email: 'private@example.test' });
    const saved = dehydrate(queryClient, { shouldDehydrateQuery: shouldPersistQuery });
    expect(saved.queries.map((query) => query.queryKey)).toEqual([['public', 'test-heroes']]);
    queryClient.clear();
});
