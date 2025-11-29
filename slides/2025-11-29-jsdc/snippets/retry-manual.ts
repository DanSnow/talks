// snippets/retry-manual.ts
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

async function fetchUserProfileWithManualRetry(maxRetries: number, delayMs: number): Promise<string> {
  let lastError: Error | undefined
  for (let i = 0; i <= maxRetries; i++) {
    try {
      const result = await simulateApiCall(i + 1)
      return result
    } catch (error) {
      lastError = error as Error
      console.log(`Retrying in ${delayMs}ms...`)
      await new Promise((resolve) => setTimeout(resolve, delayMs))
    }
  }
  throw lastError
}

// Example usage (for demonstration, not part of the slide snippet)
/*
(async () => {
  console.log('--- Manual Retry Example ---');
  try {
    const profile = await fetchUserProfileWithManualRetry(3, 500);
    console.log('Final result:', profile);
  } catch (error) {
    console.error('Manual Retry failed after all attempts:', error.message);
  }
})();
*/
