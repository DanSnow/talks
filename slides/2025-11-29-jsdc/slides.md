---
theme: ./theme
class: 'text-center text-xl'
highlighter: shiki
lineNumbers: false
fonts:
  sans: Roboto
  serif: Roboto Slab
  mono: Fira Code
layout: cover
transition: slide-left
twoslash: true
mdc: true
seoMeta:
  ogTitle: 使用 Effect 提升前端應用程式的穩定性與可維護性 - JSDC 2025
  ogDescription: 一起來探索 Effect 這個強大的函式庫，讓你的前端變得更加穩定與可靠， Effect 提供完整的 type-safety
    還有強大的錯誤處理、重試與流程控制功能，幫助你打造可靠的程式
  ogImage: /og_image.png
  twitterCard: summary_large_image
  twitterTitle: 使用 Effect 提升前端應用程式的穩定性與可維護性 - JSDC 2025
  twitterDescription: 一起來探索 Effect 這個強大的函式庫，讓你的前端變得更加穩定與可靠， Effect 提供完整的
    type-safety 還有強大的錯誤處理、重試與流程控制功能，幫助你打造可靠的程式
  twitterImage: /og_image.png
  twitterSite: dododavid006
---

# 使用 Effect 提升前端應用程式的穩定性與可維護性

"Things can always be wrong, let your system to prevent it"

<!--
Hi, 大家好啊，今天我想來聊的是 Effect 如何提升前端的穩定性與可維護性
-->

---
layout: image
image: /star-history.jpg
---

<!--
Effect 是近一年來成長快速的一個 TypeScript 的套件，可以看到在今年在 Github 上已經來到了 1 萬 2 千顆星，我們就一起來看 Effect 可以怎麼樣的幫助我們
-->

---
layout: two-cols
---

<div class="p-8">
  <img class="w-64 rounded-full aspect-square" src="/profile.jpg" />
</div>

<h2 class="text-2xl font-bold pl-18">David Peng</h2>

::right::

::div{.pt-32}

- Frontend Developer
- Work at MediaTek
- <tabler-brand-github /> [DanSnow](https://github.com/DanSnow)

::

<!--
在開始之前我先自我介紹，我是 David Peng ，是前端工程師，目前在聯發科工作，我的 Github 是 DanSnow ，有興趣可以去看看，我從去年開始使用 Effect 的，到目目前使用 Effect 已經有約兩年的時間
-->

---
layout: center
---

# Agenda

- **Type-Safe Error Handling**
- **Advanced Flow Control**
- **Real-World Applications**
- **Adoption & Best Practices**
- **Key Takeaways**

<!--
今天我們會討論到以下的主題
- 首先是錯誤處理，不過不是普通的錯誤處理，而是可以讓 TypeScript 的 type 盡可能幫助我們提前發現問題的錯誤處理，這會佔據這次的議程大部份的內容
- 再來是流程控制，這會有重試，並發等等，我們會一起來看 Effect 可以帶給我們什麼樣的好處
- 接著是一些實際的應用案例，還有導入後可能碰到的問題
-->

---
layout: section
---

# Type-Safe Error Handling

<!--
那我們就開始吧，來看 Effect 可以怎麼樣的處理錯誤
-->

---
layout: center
class: code-xl
---

# 你可以從這段 code 中找到多少可能的錯誤

```ts
async function fetchDetail(id: string) {
  const res = await fetch(`/items/${id}`)
  return await res.json()
}
```

<!--
首先，我們先來看這段程式碼各位可以重中找到多少可能發生的問題，各位可以拿起手機掃描畫面上的這個 QR code 來回答，或是直接回舉手都行，這邊我們稍等個一分鐘讓大家想想
-->

---
layout: center
---

# 讓我們來處理這些錯誤

```ts
function fetchDetail(id: string) {
  invariant(id.length > 0, 'id can not be empty string')
  invariant(id.match(/^\\d+$/), 'id must contains only number')
  let res: Response
  try {
    res = await fetch(`/items/${id}`)
  } catch (error) {
    throw new Error('Network Error', { cause: error })
  }
  if (res.status !== 200) {
    throw new Error('Status code is not success')
  }
  try {
    const json = await res.json()
    // we finally check all of the possible errors
    return json
  } catch (error) {
    throw new Error('json parse error', { cause: error })
  }
}
```

<!--
那麼我們來看一下實際有哪些可能的問題

[click] 首先，我們都知道，在 js 裡 type 其實不是那麼的可信任的，這邊我們輸入的參數可能不是一個正確格式的 id ，所以我們做一下檢查

[click] 再來，我們有可能發生網路錯誤，這個時候 `fetch` 會拋出錯誤，因此我們需要注意這種情況

[click] 接著， response 回來後，我們要檢查狀態碼，在使用 `fetch` 時，這個其實很常有人忘記，想說處理一下網路錯誤就好了，但一取資料，完了，沒取到， API 發生錯誤了

[click] 最後，我們在 parse json 這塊可能也有錯誤，這邊大家還記得不久前的 Cloudflare 大當機吧，所有使用了 Cloudflare 的網頁都 500 了，那時候所有人的 API 都不再是回傳 json ，而是顯示 500 錯誤的 html ，這時候萬一有人的網頁正好還開著，就會拿到這個 html 然後 parse 失敗

[click] 我們這樣的一段程式，其實就有 4 個地方可能有問題
-->

---
layout: two-cols
---

<h2>這樣會有什麼問題呢</h2>

```ts {*}{class: 'w-9/10'}
async function fetchDetail(id: string) {
  const res = await fetch(`/items/${id}`)
  return await res.json()
}
```

<div class="p-8">
<v-switch>
  <template #0>
    <ul class="invisible">
      <li>複雜度暴增了</li>
      <li>錯誤只在執行時才會被發現</li>
    </ul>
  </template>

  <template #1>
    <ul>
      <li>複雜度暴增了</li>
      <li class="invisible">錯誤只在執行時才會被發現</li>
    </ul>
  </template>

<template #2>

<ul>
<li>複雜度暴增了</li>
<li>錯誤只在執行時才會被發現</li>
</ul>
</template>
</v-switch>

</div>

::right::

```ts {*}{class: 'w-9/10'}
function fetchDetail(id: string) {
  invariant(id.length > 0, 'id can not be empty string')
  invairant(id.match(/^\\d+$/), 'id must contains only number')
  let res: Response
  try {
    res = fetch(`/items/${id}`)
  } catch (error) {
    throw new Error('Network Error', { cause: error })
  }
  if (res.status !== 200) {
    throw new Error('Status code is not success')
  }
  try {
    const json = await res.json()
    // we finally check all of the possible errors
    return json
  } catch (error) {
    throw new Error('json parse error', { cause: error })
  }
}
```

<!--
所以，我們這樣的程式有什麼問題呢

[click] 複雜度增加了，從原本左邊的 4 行短短的程式碼，變成了右邊的約 20 行的程式碼

[click] 再來，這些錯誤你可能要到執行時才會注意到他們

所以，我們有什麼方法解決這個問題嗎？
-->

---
layout: center
class: text-2xl
---

## Effect Type: 讓錯誤顯形 {.text-5xl!}

`Effect<A, E, R>`
- `A`: 結果
- `E`: 錯誤
- `R`: 需要的資源

<!--
這個時候就要來介紹我們的 Effect 

Effect 可以讓我們在型態上就看的到錯誤，它有三個泛型的參數，分別是 A E 還有 R
- A 代表的是結果
- E 就是我們目前關心的錯誤
- 而 R 代表的是需要的資源

我們實際看個圖來解釋
-->

---
layout: image
image: /effect-explain.png
---

<!--
想像 Effect 是一個食譜，它會告訴你該如何完成一樣料理，這就是你的程式。為了完成這個料理，你會需要有製作料理的環境，再來你的料理有可能會失敗，這就是你的程式的錯誤
-->

---
layout: image-bottom
image: /railway-annotated.png
---

# Railway-Oriented Programming

> 想像程式碼執行像鐵路，成功與錯誤各走專屬軌道。Effect 的 `Effect<A, E, R>` 類型，讓 `A` 走成功路徑，`E` 走錯誤路徑，確保錯誤不會亂入成功流程

<!--
剛剛我們提到了可能發生錯誤，而且 Effect 還幫我們把這個錯誤還紀錄在食譜上，透過這個方法，我們可以的明確的知道可能會發生的問題，就像這張圖中有三個檢查點，每個檢查點都有可能發生錯誤，而你這邊則有兩條軌道，正常執行的成功軌道跟發生錯誤的軌道， Effect 會確保一旦發生錯誤，你的程式的流程就會切換到代表錯誤的軌道上，使得你接下來不會意外的進入到異常的流程
-->

---
layout: center
class: "code-xl"
---

# 如何看見與處理錯誤

Effect 的錯誤類型 `E` 在型態上就可見，提醒你要處理潛在錯誤

使用 `Effect.catchAll` 捕獲所有錯誤並提供處理邏輯：

```ts twoslash 
import { Effect, pipe } from 'effect'

// ---cut---
const mightFail = Effect.fail(new Error('Something went wrong'))

const result = await pipe(
  mightFail,
  Effect.catchAll((error) =>
    Effect.succeed(`捕獲到錯誤: ${error.message}，並提供預設值`)),
  Effect.runPromise,
)

console.log(result) // => 捕獲到錯誤: Something went wrong，並提供預設值
```

<!--
所以在 Effect 裡面我們可以怎麼處理錯誤？

[click] 我們可以透過 Effect 的 catchAll 處理錯誤，這個就像我們平常的 try catch 一樣，不過不太一樣的是

[click] 這邊我們可以在 type 上看到發生什麼錯誤
-->

---
layout: center
class: "code-xl"
---

## 將原本的 function 用 Effect 改寫

```ts twoslash
import { Effect } from 'effect'

// ---cut---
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
```

現在的回傳值是 `Effect<any, Error>` ，我們可以看見可能會有的錯誤

::v-click
話說這邊的 `yield*` 是什麼？
::

<!--
再來我們將原本的程式使用 Effect 來改寫

[click] 我們使用 `tryPromise` 將原本的 fetch 的 Promise 轉換成 Effect

[click] 並且在 catch 中指定錯誤的型態

[click] 同樣的 parse json 也是

[click] 這時我們可以看到，現在的回傳值的 type 是 `Effect<any, Error>` ，我們可以在型態上就看見可能發生的錯誤了

[click] 話說到這邊我們先暫停一下，這邊的 `yield` 是什痛東西
-->

---
layout: center
class: "code-xl"
---

## Generator 與 yield\*：Effect 是如何執行的

`yield*` 會暫停執行，等待 Effect 完成，接著取得結果

```ts
const getNumber = Effect.gen(function* getNumber() {
  const num = yield* Effect.succeed(42) // 暫停，取得 42
  return num * 2 // 繼續執行，回傳 84
})

const result = Effect.runSync(getNumber)
console.log(result) // => 84
```

<!--
這邊要講到 generator ，在場有用過 generator 的人，可以舉個手嗎？

在 Effect 的程式中，我們很可能會很常的使用到 generator ， generator 的特性是

[click] 當它執行到這邊的 yield 時，我們的程式會暫停執行，並且將這個成功的 Effect 傳回去給 Effect 的執行環境處理，等到處理完後，你將可以拿到處理後的結果，也就是這邊的 `num`

[click] 之後我們可以繼續執行程式，使用我們拿回來的值

[click] 這段程式就是像這樣暫停，再繼續執行的
-->

---
layout: center
class: "code-xl"
---

## 為什麼用 Generator ?

可以用平常習慣的方法寫程式

```ts
const processUser = Effect.gen(function* (userId: string) {
  const user = yield* fetchUser(userId)

  if (user.isPremium) {
    return yield* getPremiumContent(user)
  } else {
    return yield* getFreeContent(user)
  }
})
```

<!--
所以為什麼要用 generator ，為的是讓我們可以使用平常已經習慣的方法寫程式

[click] 你看像這段程式中，除了剛剛提到比較特別的 yield 之外，我們還是可以使用一般的 if-else 來做條件判斷

[click] 這就是 Effect 中使用 generator 的好處
-->

---
layout: center
class: "code-xl"
---

## 處理 Effect 的錯誤

```ts twoslash
import { Effect, pipe } from 'effect'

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

// ---cut---
const result = await pipe(
  fetchDetail('123'),
  Effect.catchAll((error) => {
    console.error('Caught error:', error.message)
    return Effect.succeed('Fallback data due to error')
  }),
  Effect.runPromise,
)

console.log(result)
```

<!--
回到我們一開始的取得資料的範例，我們這邊就可以使用 `catchAll` 來捕捉我們範例中的錯誤並集中處理
-->

---
layout: center
---

# Promise 為什麼不夠？

::v-clicks

1.  **錯誤不明確**: JavaScript 和 Promise 無法明確標示可能發生的錯誤類型
2.  **API 設計**: `fetch` API 將網路錯誤與非 2xx 狀態碼分開，增加了錯誤處理的複雜性

::

<!--
到這邊，我相信大家應該都會有個疑問，這跟 try catch 又有什麼不同，我們用 Promise 又有什麼不好

[click] 首先， Promise 不會告訴你它會不會發生錯誤，這讓我們在程式中碰到的所有 promise ，我們都要假設它可能發生錯誤，再來它出錯了，這個錯誤是我們可以處理的嗎？我們如果不查文件是不是就不會知道？沒有被標出來的錯誤，讓我們需要依靠文件與經驗來判斷哪邊有出錯的可能性，就像一開始的範例一樣，我們處理了，才知道可能有這麼多種的錯誤

[click] 再來，這個跟 Promise 本身比較沒有關係，而是 API 設計上的問題， fetch 沒有將伺服器的錯誤視為一種需要拋出來的錯誤，這讓我們很容易不小心忽略，這也是為什麼常見的包裝 fetch 的套件都會選擇將非 200 系列的狀態碼視為錯誤的一個原因

話說，在場有人使用原生的 fetch 嗎？能舉手一下嗎？那有不是使用原生的 fetch 的人嗎？
-->

---
layout: center
class: code-xl
---

## 但 code 變複雜了？

我們只需要把錯誤處理包裝一下就可以了

```ts twoslash
import { Effect } from 'effect'
import { HttpClient } from '@effect/platform'

// ---cut---
const fetchDetail = Effect.fn('fetchDetail')(function* (id: `${number}`) {
  const res = yield* HttpClient.get(`/items/${id}`)
  const json = yield* res.json
  return json
})
```

::p{v-click}
那回傳值的 `any` 可以變成一個確定的型態嗎？
::

<!--
但改寫成 Effect 的 code 變的複雜了該怎麼辦法，其實我們只需要把錯誤處理包裝起來就行了

[click] 這是 Effect 提供的 API 之一，基本上就是 fetch 的包裝，它直接支援拋出 Effect 的錯誤

[click] 同樣的，這邊在轉成 json 時如果有發生問題也會拋出錯誤

[click] 不過到這邊，我們還有個問題，我們在 parse 完 json 後的型態會是什麼？通常而言會是 any ，因為 json parse 完是什麼都有可能，而 Effect 則幫你標成了 unknown

[click] 通常而言我們都會避免 any ，因為它可能會隱藏你的程式中一些意想不到的問題，比如像是存取了一個不存在的屬性

[click] 我們有可能避免 any 嗎？是否有個方法讓我們確定資料的型態呢？
-->

---
layout: center
class: code-xl
---

## Schema: 定義型別

來定義一個 `ItemDetail` 的型別

```ts twoslash
import { Effect, Schedule, Schema } from 'effect'
import { HttpClient } from '@effect/platform'

// ---cut---
const ItemDetailSchema = Schema.Struct({
  id: Schema.String,
  data: Schema.String,
  value: Schema.Number,
})
type ItemDetail = typeof ItemDetailSchema.Type
```

<!--
這時候我們就可以用到 Schema ，它是 Effect 內建的資料格式的驗證工具，你可能會有聽過像 zod 這樣同類的工具，不過 Effect 也有內建一個，我們可以使用它來幫我們的資料定義

[click] 像這樣，我們就可以定義一個 object 的資料型態

[click] 裡面則有三個 property

[click] 最後還可以取個 TypeScript 的 type
-->

---
layout: center
class: code-xl
---

## 使用 Schema 來驗證 API 的回傳值

```ts twoslash
import { Effect, Schedule, Schema } from 'effect'
import { HttpClient } from '@effect/platform'

const ItemDetailSchema = Schema.Struct({
  id: Schema.String,
  data: Schema.String,
  value: Schema.Number,
})
type ItemDetail = typeof ItemDetailSchema.Type

// ---cut---
const decodeItemDetail = Schema.decodeUnknown(ItemDetailSchema)

const fetchDetail = Effect.fn('fetchDetail')(function* (id: string) {
  const res = yield* HttpClient.get(`/items/${id}`)
  const json = yield* res.json
  const parsed: ItemDetail = yield* decodeItemDetail(json)
  return parsed
})
```

<!--
接下來我們就可以實際的使用

[click] 像這樣使用 decode 將資料變成確定的 type ，而如果資料不符合格式的話， Effect 也是會拋出錯誤的
-->

---
layout: section
---

# 錯誤顯型後？

# 用 Effect 繪製程式的藍圖

<!--
在有了明確的錯誤後，我們就要來看怎麼用 Effect 來設計程式的藍圖了，前面也提到過 Effect 像是一個藍圖，設計程式的流程，並且在設計完後才開始執行
-->

---
layout: center
class: "code-xl"
---

## 重試一個可能會失敗的 API: 手動處理

```ts twoslash
// @filename: snippets/retry-manual.ts
import { setTimeout } from 'node:timers'

// 模擬 API 呼叫，可能失敗
function flakyAPI(): Promise<string> {
  /* ... */
}

// ---cut---
async function fetchUserProfileWithRetry(): Promise<string> {
  let lastError: Error | undefined
  for (let i = 0; i <= 4; i++) {
    try {
      const result = await flakyAPI()
      return result
    } catch (error) {
      lastError = error as Error
      await new Promise<void>((resolve) =>
        setTimeout(() => resolve(), 500)
      )
    }
  }
  throw lastError
}
```

<!--
前面我們講了這麼多的錯誤處理，我們總是要想個辦法來處理錯誤吧，除了讓使用者知道發生了錯誤外，我們還可以嘗試重試，在現在 AI 的時代，如果你的程式的核心是使用 AI 做判斷的，假如 AI 突然不回應了，我們可能多少會想要重試一下，看是不是可以盡可能的不要影響到使用者的流程

這邊則是我們重試錯誤的的一種可能的寫法

[click] 我們使用 for 迴圈建立基本的重試的流程，這邊是重試 3 次

[click] 再來透過這邊的 setTimeout 讓每次的重試間有點間隔，避免一下子太快的重試
-->

---
layout: center
class: "code-xl"
---

## 使用 `p-retry` 重試

```ts twoslash
// @filename: snippets/retry-p-retry.ts
import pRetry from 'p-retry'
import { setTimeout } from 'node:timers/promises'

function flakyAPI(): Promise<string> {
  /* ... */
}

// ---cut---
async function fetchUserProfileWithRetry(): Promise<string> {
  return pRetry(
    async () => {
      const result = await flakyAPI()
      return result
    },
    {
      retries: 3,
      minTimeout: 500,
      factor: 2,
    },
  )
}
```

<!--
不過前面的做法還真的有點繁索，還好 js 最不缺的就是套件，打開 npmjs ，你想要找什麼樣的東西都有，我們找個重試的套件 p-retry 來用吧

[click] 使用套件後真的簡化很多，我們在這邊設定重試 3 次

[click] 間隔 500 毫秒

[click] 連 exponential 的重試都可以設定好

[click] 真的很方便
-->

---
layout: center
class: "code-xl"
---

## 使用 Effect 重試

```ts twoslash
// @filename: snippets/retry-effect.ts
import { Effect, Schedule, pipe } from 'effect'

// 模擬 API 呼叫，可能失敗
function flakyAPI(): Promise<string> {
  /* ... */
}

// ---cut---
function fetchUserProfileWithEffectRetry(): Promise<string> {
  return pipe(
    Effect.tryPromise({
      try: () => flakyAPI(),
      catch: (error) => error as Error,
    }),
    Effect.retry({
      times: 3,
      schedule: Schedule.exponential('500 millis'),
    }),
    Effect.runPromise,
  )
}
```

<!--
再來我們看一下 Effect 會怎麼做

[click] 這邊我們一樣用 tryPromise 將我們原本的 promise 轉成 Effect

[click] 再來我們就可以用 Effect.retry 設定重試了

[click] 同樣的重試 3 次

[click] 並且還可以一目了然看出來，這邊是設定從 500 毫秒開始的 exponential 的重試

[click] Effect 讓你可以像這樣使用這些如 Effect.retry 的積木去組合設計出你需要的流程
-->

---
layout: center
class: "code-xl"
---

# Effect.all: 並行處理多個 Effect

使用 `Effect.all` 可以並行執行多個 Effect

```ts twoslash
import { Effect, pipe } from 'effect'

const fetchUser = (id: number) =>
  Effect.succeed(`User ${id}`).pipe(
    Effect.delay(100 * id), // 模擬網路延遲
  )

//---cut---
const program = Effect.all(
  [
    fetchUser(1),
    fetchUser(2),
    fetchUser(3),
  ],
  { concurrency: 'unbounded' }
)

Effect.runPromise(program).then(console.log)
// => [ 'User 1', 'User 2', 'User 3' ]
```

<!--
而在重試之後，我們很常碰到的一個問題是我們可能要同步執行多個動作，比如接下來有頁面的資料可能來自於多個 API ，像這樣我們可以使用 `Effect.all` 同時執行多個 Effect

[click] 像這邊的每個 function 都是回傳 Effect ，而我們將它傳入 `Effect.all` 就可以讓它們同步執行

[click] Effect 特別的是它有內建控制要同時執行幾個 Effect 的支援，像這邊的 unbounded 就是指無限制，我們也可以傳入數字控制它一次執行幾個
-->

---
layout: center
class: text-2xl
---

# Effect：程式設計的藍圖

Effect 讓你「設計」程式的行為，而非僅僅執行

- **聲明式**: 描述「要做什麼」，而非「如何做」，如同設計圖 
- **可組合**: 組合器如 `Effect.retry`、`Effect.all` 讓複雜邏輯像積木般搭建

```ts
const program = pipe(
  Effect.succeed(1), // 藍圖：成功回傳 1
  Effect.map((n) => n + 1), // 藍圖：將結果加 1
  Effect.tap(console.log), // 藍圖：印出結果
)

Effect.runPromise(program) // 執行藍圖
// => 2
```

<!--
前面提到過 Effect 像是藍圖，藍圖最大的特徵就是

[click] 我們是在設計怎麼做，像這邊的三個 Effect ，我們設計了一個流程，一開始的初始值是 1 ，再來我們將它加一後，最後再印出來

[click] 然後我們使用 pipe 將它們組合起來

[click] 最後才是真的執行
-->

---
layout: center
class: text-2xl
---

# 資源管理：確保萬無一失

Effect 的 `Effect.acquireRelease` 確保資源 (如檔案、連線) 在使用後總是能被正確釋放，即使發生錯誤也不例外

```ts
const useFile = Effect.acquireRelease(
  Effect.sync(() => {
    console.log('Opening file...')
    return { content: 'data' }
  }), // 獲取資源
  (file) => Effect.sync(() => console.log('Closing file...')), // 釋放資源
)

const program = pipe(
  useFile,
  Effect.tap((file) => console.log(`Processing: ${file.content}`)),
  Effect.scoped
)

Effect.runPromise(program)
// => Acquiring file...
// => Processing: data
// => Releasing file...
```

<!--
再來除了前面提到的那些比較基本的積木外，我想介紹幾個比較特別的

各位平常有沒有碰過需要管理取得一個資源，並在不用的時候釋放的情境，比如像是 websocket 的連線或是 event listener 需要在必要時移除

[click] 這個時候就有 Effect 的 acquireRelease

[click] 它可以讓我們定義怎麼取得資源，以這邊的例子是檔案

[click] 怎麼去關閉它

[click] 再來我們只需要去使用它，並用 Effect.scoped 設定好使用的範圍

[click] Effect 就可以幫助我們去管理它，像這邊你就可以看到開啟檔案，使用檔案，關閉檔案
-->

---
layout: center
class: code-xl
---

# 依賴注入：可替換的設計組件

Effect 可以讓你透過依賴注入，將藍圖的實作抽離。這使得元件高度模組化、可測試，並能輕鬆替換不同的實作，提升彈性與可維護性

```ts
class Logger extends Effect.Tag('Logger')<
  Logger,
  { readonly log: (message: string) => Effect.Effect<void>
}>() {}

const program = Effect.gen(function* () {
  const logger = yield* Logger
  yield* logger.log('Hello from Effect!')
})
```

<!--
而我們在實務而也會發生需要替換程式內部實作的情況，例如我們現在使用的這個 logger ，你可能會希望在測試時它不要真的輸出

[click] 我們可以像這樣定義出 Logger 的介面

[click] 而我們接下來的程式就根據這個介面去使用，使用的程式其實可以不用關心 Logger 裡面是怎麼運作的，它只需要知道有個 log 的 function 給它呼叫就行了
-->

---
layout: center
class: code-xl
---

## 依賴注入：Logger 實作與執行

定義 `LiveLogger` 的具體實作，並使用 `Effect.provideService` 注入到 `program` 中執行

```ts
const LiveLogger = Logger.of({
  log: (message: string) => Effect.sync(() => console.log(`[Live] ${message}`)),
})

Effect.runPromise(
  pipe(
    program,
    Effect.provideService(Logger, LiveLogger)
  )
)
// => [Live] Hello from Effect!
```

<!--
再來就是實作介面的部份了

[click] 我們可以根據這個介面實作出一個版本的 logger

[click] 最後透過 Effect 的 provideService 指定我們的 Logger 介面應該要用哪個實作的版本，這樣就可以讓你的程式可以更方便的更換實作的內容了
-->

---
layout: section
---

# 實際案例分享

<!--
接下來我們來講一些實際的使用案例，這邊的案例都是我真的去使用過 Effect 的情況
-->

---
layout: image-left
image: /kanban.png
class: "[&_li]:text-2xl"
---

## 案例分享：Trello 看板資料抓取 {class='pb-4'}

- 從 TypeSense 抓取多個看板資料
- 每條資料可能需要不同的排序條件
- 網路不穩定導致的請求失敗
- 如何高效且穩定地處理大量並行請求？

<!--
首先第一個是一個類型 Trello 的看版的資料抓取，不知道各位有沒有看過看版，在座的人有人沒有用過 jira 的嗎？

看版其實就像是左邊的圖一樣的介面，有好幾條，每條裡面都有卡片，每個卡片可能都是代表一件事或是一個任務

那個時候我們的後端是使用 TypeSense ，每條的資料都有可能使用不同的過濾與排序條件，這使得我們的每條的資料都要用不同的查詢，不過 TypeSense 支援我們一次送去多條的查詢，這是真的幫了大忙
-->

---
layout: center
class: code-xl
---

## 案例分享：高效並行處理多個查詢

使用 `Effect.all` 處理多個查詢，並行抓取 TypeSense 資料

```ts
Effect.all(
  Array.map(queries, (query) =>
    pipe(
      searchService.search(query),
      // ... retry and map logic ...
    ),
  ),
  { batching: true, concurrency: 'unbounded' },
)
```

<!--
剛剛提到我們需要同時抓取多條的卡片列表，並且使用不同的查詢條件

[click] 所以這邊我們使用 `Effect.all` 同時開始多條的查詢

[click] 特別的在這個地方，我們將 `batching` 設定為 `true` 讓 Effect 把查詢合併成一個送出去

很神奇對吧， Effect 是怎麼知道該怎麼合併你的請求的？
-->

---
layout: center
class: text-2xl
---

# Effect Request Resolver：批次處理背後的魔法

```ts
// Request
class GetUser extends Request.TaggedClass('GetUser')<
  { readonly name: string },
  Error,
  { readonly id: number }
> {}

// Resolver
const GetUserResolver = RequestResolver.makeBatched((requests: GetUser[]) => {
  console.log(`Fetching users: ${requests.map((r) => r.id).join(', ')}`)
  return Effect.all(
    requests.map((r) => Request.succeed(r, { name: `User ${r.id}` })),
    { concurrency: 'unbounded' },
  )
})

const program = Effect.all(
  [
    Effect.request(new GetUser({ id: 1 }), GetUserResolver),
    Effect.request(new GetUser({ id: 2 }), GetUserResolver)
  ],
  { batching: true, concurrency: 'unbounded' },
)

Effect.runPromise(program).then(console.log)
// => Fetching users: 1, 2
// => [ { name: 'User 1' }, { name: 'User 2' } ]
```

<!--
Effect 的 request resolver 是個很有趣的功能，它幫你的 request 再多加了一層的包裝

[click] 我在宣告一個 GetUser 的 Request ，並且定義它的輸入是個 id ，輸出是個 name ，另外還有查詢時可能發生的錯誤

[click] 下一步，我們使用 makeBatched 定義怎麼處理這個 request ，這個定義讓我們的 request 可以合併查詢， Effect 會自動的收集同時發出去的 request 並且一次的送進來

[click] 再來就是實際執行這些 request 了

[click] 最後當執行時，你可以從 console 觀察到， resolver 只有被執行一次而已， Effect 自動的幫我們收集了 request
-->

---
layout: center
class: code-xl
---

## 案例分享：自動重試與錯誤處理

使用 `Effect.retry` 處理網路不穩定，確保資料抓取成功

```ts
pipe(
  searchService.search(query),
  Effect.retry({
    times: 2,
    schedule: Schedule.fixed(500),
  }),
  Effect.orDie,
)
```

<!--
再來，我們一開始提到的錯誤重試

[click] 我們透過 Effect.retry 宣告說我們要加上重試，設定重試兩次，每次間隔 500 毫秒

盡可能的確保我們的資料抓取是成功的
-->

---
layout: image-left
image: "/migrate-flow.svg"
class: "[&_li]:text-2xl"
---

## 案例分享：瀏覽器資料遷移 {class='pb-4'}

- 將大量本機資料上傳至伺服器
- 在遷移過程中追蹤每條資料的狀態
- 限制並行上傳請求，避免伺服器過載

<!--
再來，我們來談到另一個案例，這個案例是來自於一個設計有點奇妙的系統，這個系統在一開始的設計時，將使用者的資料全部存在使用者的瀏覽器上，但隨著系統逐步的成長，整個系統有著越來越多的功能，有些資料開始變成 server 跟 client 端各一份，有些則只存在於使用者的瀏覽器中

總之在某次，我們決定將大部份的資料都遷移到伺服器上，不過這個系統已經用了好一段時間了，每個人都累積了不少的資料，我們的伺服器其實沒辦法讓大家都把資料一口氣上傳上來，於是我們就設計了這個一條一條上傳的流程，檢查資料的格式正確後，看一下伺服器上有沒有，再決定要不要上傳
-->

---
layout: center
---

## 案例分享：資料驗證與進度追蹤

`withProgressRecord` 函數整合資料驗證、進度記錄與錯誤處理

```ts
function withProgressRecord<T extends Schema.SchemaClass<any, any>>({
  schema,
  uploadToServer,
}: WithProgressRecordInput<T>): (localId: string, data: unknown) => Effect.Effect<void, Error> {
  const decodeData = Schema.decodeUnknown(schema)
  return (localId: string, data: unknown) =>
    Effect.gen(function* () {
      const validData = yield* decodeData(data) // 資料驗證

      if (isOnServer(localId)) {
        return
      }

      saveRecord(localId, 'start') // 記錄開始
      try {
        yield* uploadToServer(localId, validData)
        saveRecord(localId, 'success') // 記錄成功
      } catch (error) {
        saveRecord(localId, 'error') // 記錄失敗
        yield* Effect.fail(error as Error)
      }
    })
}
```

<!--
這是我們剛剛的那個流程的一種實作

[click] 我們用 Schema 檢查一下資料型態，如果是預期的，我們才繼續處理

[click] 檢查一下是不是在 server 上

[click] 紀錄一下開始後

[click] 我們開始上傳

[click] 紀錄一下成功

[click] 或是發生問題時，我們紀錄一下失敗的情況
-->

---
layout: center
class: code-xl
---

## 案例分享：並行上傳與錯誤處理

使用 `Effect.allWith` 限制並行上傳數量，並統一處理錯誤

```ts
const uploadToServer = withProgressRecord({
  schema: Schema.String,
  uploadToServer: (localId: string, data: unknown) => {
    console.log('uploaded', localId)
    return Effect.void
  },
})

pipe(
  arrayOfData,
  Array.map(({ localId, data }) => uploadToServer(localId, data)),
  Effect.allWith({ concurrency: 3, mode: 'either' }),
  Effect.runPromise,
)
```

<!--
再來，我們就可以使用剛剛設計的流程開始上傳了

[click] 我們在這邊傳入我們的資料的 schema 與如何上傳的 function ，來使用這個流程

[click] 我們把資料送進去這個流程中

[click] 然後用 allWith 讓它平行執行，這邊我們設定了 concurrency 3 控制了一下平行上傳的數量，同時比較特別的是 mode ，我們設定為 either 讓 Effect 不會在碰到第一個錯誤就結束，而是幫我們把錯誤都收集起來，我們之後再來一次處理
-->

---
layout: section
---

# Adoption & Best Practices

<!--
在看完了一些實際的案例後，我們來聊聊導入可能碰到的問題
-->

---
layout: center
---

# 導入 Effect 可能的問題

::v-clicks

- 學習曲線高
  - Effect.ts 引入新的概念跟程式風格，團隊需時間適應
- 過度工程
  - 簡單任務若過度使用，恐增複雜度與維護成本

::

<!--
導入任何工具都會有成本，導入 Effect 其實成本還挺高的

[click] Effect 其實不容易上手，它導入了新的程式風格，你需要去習慣，你需要去把程式拆小，用 Effect 的風格去處理錯誤，這會讓你需要時間適應

[click] 再來一個問題是，可能會過度工程，Effect 是幫你管理複雜的流程的，但如果你原本沒有複雜的流程，那 Effect 就會成為那個複雜的流程
-->

---
layout: center
---

# 學習曲線

- 逐步導入
  - 從小模組開始，部份導入
- 促進知識交流
  - 透過 code review 等分享知識

<!--
關於學習曲線的問題，我會建議

- 從小模組開始部份的導入，你隨時都可以把 Effect 轉回去 Promise ， Effect 的程式可以跟你原本的程式共存的很好
- 再來是促進知道的交流，可能是 code review 或是讀書會等等方法

到這邊其實我想分享個故事，當初在導入 Effect 到專案中時，主要是用來開發資料遷移這個幾乎是一次性使用的模組，畢竟資料都轉移完後就沒有什麼用了，因此那時其實並沒有安排說要讓團隊都了解怎麼使用 Effect 

不過在實際的開發過程中，我們的一位比較資深的成員也開始幫忙處理部份的資料遷移功能，那我們發現一開始我們因為將整個流程拆解成了多個小模組，並透過 functional programming 的 pattern 組合起來，其實剛剛提到的那位的工程師也能快速的理解並使用 Effect ，並協助進行維護
-->

---
layout: center
---

# 過度工程

- 明確適用場景
  - 僅限複雜錯誤、異步、資源管理、依賴注入等場景
- 「先簡單，再複雜」
  - 從簡入手，遇複雜問題再引入 Effect

<!--
另一個問題，我們剛剛提到了，如果沒有複雜的問題，那 Effect 就會變成那個複雜的問題

- 所以使用 Effect 時需要約法三章一下，真的有複雜的場景再來使用，你有複雜的錯誤處理，異步等等的情況下再來用，不要連計算個 1 + 1 都使用
- 再來就是我們可以先試看看用平常的方法寫看看，如果你開始覺得變的複雜了，可以再來試看看 Effect 是不是可以幫你簡化它
-->

---
layout: center
---

# Take Away

## Effect: 讓你的應用程式更穩定、更好維護

- **明確的錯誤處理**：靜態檢查潛在錯誤，提升程式碼健壯性
- **強大的流程控制**：輕鬆處理重試、並發、資源管理等複雜邏輯
- **類型安全**：結合 Schema 確保資料驗證，減少運行時錯誤

<!--
最後來個重點回顧

Effect 可以讓你的程式更穩定與好維護
- 讓你明確的知道哪邊會發生錯誤，提醒你處理
- 錯誤重試，跟控制同時並行處理的數量，這些平常會較複雜的操作也會變的容易
- 最後是你的程式的資料型態會變的更加的可信，不用擔心因為錯誤的使用資料而導致錯誤
-->

---
layout: end
---

# Thank you

## Question?

<!--
今天就到這邊了，感謝各位，話說聽完今天的分享，有多少人會想在下一個專案試試看 Effect？舉手一下？
-->
