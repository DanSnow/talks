import { Effect } from 'effect'

// #region main
const fetchDetail = Effect.fn('fetchDetail')(function* (id: string) {
  const res = yield* Effect.tryPromise({
    try: () => fetch(`/items/${id}`),
    catch: (error) => error as Error,
  })
  const json = yield* Effect.tryPromise({
    try: () => res.json(),
    catch: (error) => error as Error,
  })
  return json
})
// #endregion main
