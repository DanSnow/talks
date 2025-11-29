import { Effect, Schedule, Schema } from 'effect'
import { HttpClient } from '@effect/platform'

// #region schema
const ItemDetailSchema = Schema.Struct({
  id: Schema.String,
  data: Schema.String,
  value: Schema.Number,
})
type ItemDetail = typeof ItemDetailSchema.Type
// #endregion schema

// #region main

const decodeItemDetail = Schema.decodeUnknown(ItemDetailSchema)

const fetchDetail = Effect.fn('fetchDetail')(function* (id: string) {
  const res = yield* HttpClient.get(`/items/${id}`)
  const json = yield* res.json
  const parsed: ItemDetail = yield* decodeItemDetail(json)
  return parsed
})
// #endregion main

// #region retry
fetchDetail('42').pipe(
  Effect.retry({
    times: 2,
    schedule: Schedule.exponential(100),
  }),
)
// #endregion retry
