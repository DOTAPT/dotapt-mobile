import { create } from 'zustand';
type DraftState = {
    selectedIds: number[];
    resultIds: number[] | null;
    requestId: number;
    loading: boolean;
    error: unknown;
    select: (id: number) => void;
    remove: (id: number) => void;
    reset: () => void;
    begin: () => number;
    resolve: (id: number) => void;
    reject: (id: number, error: unknown) => void;
};
export const useDraftStore = create<DraftState>((set, get) => ({
    selectedIds: [],
    resultIds: null,
    requestId: 0,
    loading: false,
    error: null,
    select: (id) =>
        set((state) =>
            state.selectedIds.length >= 5 || state.selectedIds.includes(id)
                ? state
                : {
                      selectedIds: [...state.selectedIds, id],
                      resultIds: null,
                      requestId: state.requestId + 1,
                      error: null,
                      loading: false,
                  },
        ),
    remove: (id) =>
        set((state) => ({
            selectedIds: state.selectedIds.filter((entry) => entry !== id),
            resultIds: null,
            requestId: state.requestId + 1,
            error: null,
            loading: false,
        })),
    reset: () =>
        set((state) => ({
            selectedIds: [],
            resultIds: null,
            requestId: state.requestId + 1,
            error: null,
            loading: false,
        })),
    begin: () => {
        const requestId = get().requestId + 1;
        set({ requestId, resultIds: null, loading: true, error: null });
        return requestId;
    },
    resolve: (id) => {
        if (id === get().requestId) set({ resultIds: [...get().selectedIds], loading: false, error: null });
    },
    reject: (id, error) => {
        if (id === get().requestId) set({ error, loading: false });
    },
}));
