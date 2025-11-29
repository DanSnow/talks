// snippets/retry-p-retry.ts
import pRetry from 'p-retry'

function simulateApiCall(attempt: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const isSuccess = Math.random() > 0.6 // Simulate 40% chance of success
    setTimeout(() => {
      if (isSuccess) {
        console.log(`Attempt ${attempt}: API call successful!`)
        resolve(`User profile data (attempt ${attempt})`)
      } else {
        console.log(`Attempt ${attempt}: API call failed.`)
        reject(new Error(`Failed to fetch user profile on attempt ${attempt}`))
      }
    }, 200 * attempt) // Increase delay with each attempt
  })
}

async function fetchUserProfileWithPRetry(): Promise<string> {
  return pRetry(
    async (attempt) => {
      // p-retry's attempt count starts from 1
      const result = await simulateApiCall(attempt)
      return result
    },
    {
      retries: 3, // Total attempts will be 1 (initial) + 3 (retries) = 4
      minTimeout: 500, // Minimum delay between retries
      factor: 2, // Exponential backoff factor
      onFailedAttempt: (error) => {
        console.log(`p-retry: Attempt ${error.attemptNumber} failed. Retrying...`)
      },
    },
  )
}

// Example usage (for demonstration, not part of the slide snippet)
/*
(async () => {
  console.log('--- p-retry Example ---');
  try {
    const profile = await fetchUserProfileWithPRetry();
    console.log('Final result:', profile);
  } catch (error) {
    console.error('p-retry failed after all attempts:', error.message);
  }
})();
*/
