import { beforeEach, expect, test } from '@jest/globals';
import { useDraftStore } from '@/modules/counterpicks/store/draft.store';
beforeEach(() => useDraftStore.getState().reset());
test('состав ограничен пятью различными героями', () => {
    [1, 1, 2, 3, 4, 5, 6].forEach((id) => useDraftStore.getState().select(id));
    expect(useDraftStore.getState().selectedIds).toEqual([1, 2, 3, 4, 5]);
});
test('сброс не позволяет позднему ответу восстановить результат', () => {
    useDraftStore.getState().select(1);
    const requestId = useDraftStore.getState().begin();
    useDraftStore.getState().reset();
    useDraftStore.getState().resolve(requestId);
    expect(useDraftStore.getState().resultIds).toBeNull();
    expect(useDraftStore.getState().selectedIds).toEqual([]);
});
test('старое завершение не сбрасывает загрузку нового запроса', () => {
    useDraftStore.getState().select(1);
    const previous = useDraftStore.getState().begin();
    useDraftStore.getState().remove(1);
    useDraftStore.getState().select(2);
    const current = useDraftStore.getState().begin();
    useDraftStore.getState().reject(previous, new Error('старый запрос'));
    useDraftStore.getState().resolve(previous);
    expect(useDraftStore.getState().loading).toBe(true);
    useDraftStore.getState().resolve(current);
    expect(useDraftStore.getState().resultIds).toEqual([2]);
    expect(useDraftStore.getState().error).toBeNull();
});
