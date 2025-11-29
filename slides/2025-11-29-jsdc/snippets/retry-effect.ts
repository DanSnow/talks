// snippets/retry-effect.ts
import { Effect, Schedule } from 'effect'

function simulateApiCall(attempt: number): Effect.Effect<string, Error> {
  return Effect.gen(function* () {
    const isSuccess = Math.random() > 0.6 // Simulate 40% chance of success
    yield* Effect.sleep(200 * attempt) // Increase delay with each attempt

    if (isSuccess) {
      console.log(`Attempt ${attempt}: Effect API call successful!`)
      return `User profile data (attempt ${attempt})`
    } else {
      console.log(`Attempt ${attempt}: Effect API call failed.`)
      return yield* Effect.fail(new Error(`Failed to fetch user profile on attempt ${attempt}`))
    }
  })
}

function fetchUserProfileWithEffectRetry(): Effect.Effect<string, Error> {
  return simulateApiCall(1).pipe(
    Effect.retry({
      times: 3, // Total attempts will be 1 (initial) + 3 (retries) = 4
      schedule: Schedule.exponential('500 millis'),
    }),
  )
}

// Example usage (for demonstration, not part of the slide snippet)
/*
(async () => {
  console.log('--- Effect Retry Example ---');
  try {
    const profile = await Effect.runPromise(fetchUserProfileWithEffectRetry());
    console.log('Final result:', profile);
  } catch (error) {
    console.error('Effect Retry failed after all attempts:', error.message);
  }
})();
*/
