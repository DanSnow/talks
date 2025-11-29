import { Effect, Array, pipe, Schedule } from 'effect'

const queries: { q: string }[] = []
const searchService = {
  search: (query: { q: string }) => Effect.succeed({ hits: [] as { document: unknown }[], found: 0 }),
}

// #region main
Effect.all(
  Array.map(queries, (query) =>
    pipe(
      searchService.search(query),
      Effect.retry({
        times: 2,
        schedule: Schedule.fixed(500),
      }),
      Effect.orDie,
      Effect.map((res) => ({
        ...query,
        hitsPerPage: [res.hits?.map((hit) => hit.document) ?? []],
        total: res.found,
      })),
    ),
  ),
  { batching: true, concurrency: 'unbounded' },
)
// #endregion main
