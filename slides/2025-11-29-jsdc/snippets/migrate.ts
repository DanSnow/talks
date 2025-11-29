import { Array, Effect, pipe, Schema } from 'effect'

function isOnServer(localId: string): boolean {
  return false
}

function saveRecord(localId: string, state: 'start' | 'error' | 'success') {}

const arrayOfData: { localId: string; data: unknown }[] = []

// #region main
interface WithProgressRecordInput<T extends Schema.SchemaClass<any, any>> {
  schema: T
  uploadToServer: (localid: string, data: unknown) => Effect.Effect<void>
}

function withProgressRecord<T extends Schema.SchemaClass<any, any>>({
  schema,
  uploadToServer,
}: WithProgressRecordInput<T>): (localId: string, data: unknown) => Effect.Effect<void, Error> {
  const decodeData = Schema.decodeUnknown(schema)
  return (localId: string, data: unknown) =>
    Effect.gen(function* () {
      const validData = yield* decodeData(data)

      if (isOnServer(localId)) {
        return
      }

      saveRecord(localId, 'start')
      try {
        yield* uploadToServer(localId, validData)
        saveRecord(localId, 'success')
      } catch (error) {
        saveRecord(localId, 'error')
        yield* Effect.fail(error)
      }
    })
}

const uploadToServer = withProgressRecord({
  schema: Schema.String,
  uploadToServer: (localid: string, data: unknown) => {
    console.log('uploaded', localid)
    return Effect.void
  },
})

pipe(
  arrayOfData,
  Array.map(({ localId, data }) => uploadToServer(localId, data)),
  Effect.allWith({ concurrency: 3, mode: 'either' }),
  Effect.runPromise,
)
// #endregion main
