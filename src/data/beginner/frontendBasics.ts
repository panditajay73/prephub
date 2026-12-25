import type { Topic } from '../../types/study';

const yt = (q: string) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;

export const FRONTEND_BEGINNER_TOPICS: Topic[] = [
  {
    id: 'modern-js-es6-basics',
    moduleId: 'm2-frontend',
    title: 'Modern JavaScript (ES6+) Essentials',
    subtitle:
      'let/const, arrow functions, destructuring, spread/rest, Promises, async/await, and immutable array methods (map/filter/reduce).',
    frequency: 'Must-Know',
    level: 'Beginner',
    estimatedMinutes: 25,
    tags: ['javascript', 'es6', 'promises', 'async-await', 'arrays'],
    tldr: {
      metric: 'Single-threaded · Event Loop async',
      useCase: 'All React code, browser APIs & data transforms',
      frequency: 'Must-Know',
      level: 'Beginner',
    },
    conceptBlock: {
      whatItIs:
        'ES6+ is modern JavaScript: block-scoped variables (`let`/`const`), concise arrow functions, destructuring, immutable array transforms (`map`/`filter`/`reduce`), and clean async flows built on Promises and `async/await`.',
      whyItMatters:
        'Most React bugs (stale closures, mutated state, broken `Promise` error handling) are actually JavaScript fundamentals bugs—interviewers catch them within the first 5 minutes.',
      keyTakeaway:
        'Default to `const`, never mutate arrays/objects in place for React state (use `map`/`filter`/`...spread`), and always handle rejected Promises with `try/catch`.',
    },
    stepFlow: {
      title: 'How `async/await` Works on the JS Event Loop',
      steps: [
        { step: 'Step 1', title: 'Sync Code Runs', detail: 'Executes on the single Call Stack until `await fetch(url)` starts.' },
        { step: 'Step 2', title: 'Yield Control', detail: 'Network work runs in browser APIs; the UI stays responsive and never freezes.' },
        { step: 'Step 3', title: 'Microtask Queue', detail: 'When the Promise resolves, the continuation enters the high-priority Microtask queue.' },
        { step: 'Step 4', title: 'Resume Execution', detail: 'Event loop pops the continuation onto the Call Stack and updates state.' },
      ],
    },
    comparison: {
      title: 'Promise Chains vs async/await',
      optionALabel: '.then() / .catch() Chains',
      optionBLabel: 'async / await + try/catch',
      rows: [
        { criterion: 'Readability', optionA: 'Gets nested/hard to follow across dependent calls.', optionB: 'Reads top-to-bottom like synchronous code.' },
        { criterion: 'Error Handling', optionA: 'Single `.catch()` at the end of the chain.', optionB: 'Standard `try { ... } catch (err) { ... }` block.' },
        { criterion: 'Parallelism Trap', optionA: '`Promise.all([a, b])` is obvious.', optionB: 'Careful: sequential `await a; await b;` is slow—use `Promise.all`!' },
        { criterion: 'Underlying Tech', optionA: 'Native Promise API.', optionB: 'Syntactic sugar built directly on top of Promises.' },
      ],
    },
    foundations: {
      mentalModel:
        '`map` transforms every item 1-to-1, `filter` keeps matching items, `reduce` folds a list into one summary value, and a `Promise` is a receipt for a value that arrives later.',
      coreSyntax: 'const names = users.filter(u => u.active).map(({ name }) => name);',
      commonMistake:
        'Using `await` inside a loop for independent API calls instead of running them in parallel with `Promise.all(...)`.',
    },
    theory: {
      summary:
        'Every React component is just a JavaScript function using ES6+ syntax daily. Mastering scoping, immutability, destructuring, and async Promise concurrency unlocks clean, bug-free frontend architecture.',
      sections: [
        {
          heading: 'Variables, Arrow Functions & Destructuring',
          content: 'Prefer block-scoped `const` by default and `let` only when reassigning. Avoid `var` because it is function-scoped and hoisted unexpectedly.',
          bulletPoints: [
            'Destructuring: `const { id, name = "Guest" } = user;`',
            'Spread (immutable copy): `const next = { ...user, active: true };`',
            'Optional chaining & nullish coalescing: `user?.profile?.city ?? "Unknown"`',
          ],
        },
        {
          heading: 'Immutable Array Methods',
          content: 'React detects changes by reference equality—methods returning new arrays (`map`, `filter`) trigger clean updates, whereas mutating methods (`push`, `splice`, `sort`) hide updates.',
          bulletPoints: [
            '`map()` → new array of transformed items (same length).',
            '`filter()` → new array of matching items (<= length).',
            '`reduce()` → single value/object/map aggregated from array.',
          ],
        },
      ],
    },
    diagrams: [
      {
        id: 'js-event-loop-diagram',
        title: 'JavaScript Event Loop (Call Stack vs Microtasks vs Tasks)',
        caption: 'Promise callbacks (microtasks) always drain before `setTimeout` callbacks (macrotasks).',
        mermaid: `flowchart LR
  CS["Call Stack (Sync JS)"] --> WEB["Browser APIs (fetch / timers)"]
  WEB --> MQ["Microtask Queue (Promises / await)"]
  WEB --> TQ["Task Queue (setTimeout / UI events)"]
  MQ -->|"Priority 1 (when stack empty)"| CS
  TQ -->|"Priority 2"| CS`,
        keyInsights: [
          'Promise `.then()` always executes before `setTimeout(fn, 0)`.',
          'Long synchronous loops block both queues and freeze scrolling/clicks.',
        ],
      },
    ],
    visualWalkthrough: {
      title: 'Step-by-Step: Sequential `await` vs `Promise.all`',
      analogy: 'Boiling water then chopping veggies one after the other (sequential) vs starting the kettle while you chop (`Promise.all`).',
      steps: [
        'Suppose `/api/profile` takes 300ms and `/api/notifications` takes 300ms.',
        'Sequential `await a; await b;` waits for A to finish before starting B → 600ms total.',
        '`const [profile, alerts] = await Promise.all([fetchA(), fetchB()]);` runs both in parallel → 300ms total.',
      ],
    },
    codeComparisons: [
      {
        id: 'es6-fetch-transform',
        scenario: 'Fetching user + orders and computing active order total',
        junior: {
          title: 'Junior / Sequential await & In-Place Mutation',
          language: 'javascript',
          complexityOrImpact: '2× slower latency · Mutates input array',
          code: `async function loadSummary(userId) {
  var user = await fetch('/api/users/' + userId).then(r => r.json());
  var orders = await fetch('/api/orders/' + userId).then(r => r.json());
  var total = 0;
  for (var i = 0; i < orders.length; i++) {
    if (orders[i].status === 'paid') {
      total += orders[i].amount;
    }
  }
  orders.push({ id: 'summary', total: total }); // mutates original!
  return { name: user.name, total: total };
}`,
          annotations: [
            'Independent fetches wait for each other unnecessarily.',
            'Uses `var`, verbose loops, and mutates `orders`.',
          ],
        },
        senior: {
          title: 'Senior / Parallel Promise.all, Destructuring & Immutable Reduce',
          language: 'javascript',
          complexityOrImpact: '2× faster · Pure & readable',
          code: `async function loadSummary(userId) {
  const [userRes, ordersRes] = await Promise.all([
    fetch(\`/api/users/\${userId}\`),
    fetch(\`/api/orders/\${userId}\`),
  ]);
  if (!userRes.ok || !ordersRes.ok) throw new Error('Failed to load dashboard');

  const [{ name }, orders] = await Promise.all([userRes.json(), ordersRes.json()]);

  const total = orders
    .filter(({ status }) => status === 'paid')
    .reduce((sum, { amount }) => sum + amount, 0);

  return { name, total };
}`,
          annotations: [
            'Checks `res.ok` (`fetch` does NOT reject on HTTP 404/500!).',
            'Runs both HTTP requests concurrently with `Promise.all`.',
          ],
        },
        keyTakeaway: 'Always run independent async calls with `Promise.all`, check `res.ok` on `fetch()`, and transform data immutably.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '45 sec',
      directAnswer:
        'Modern ES6+ JavaScript centers on block-scoped `const`/`let`, immutable array transforms (`map`/`filter`/`reduce`), destructuring/spread syntax, and non-blocking async programming using Promises and `async/await`.',
      underTheHood:
        'JavaScript is single-threaded; `async/await` pauses only the current function and schedules its continuation on the Microtask queue once the underlying Promise settles, leaving the Event Loop free to paint UI frames.',
      tradeOff:
        '`async/await` reads much cleaner than nested `.then()` chains, but can accidentally serialize independent requests if you forget `Promise.all`.',
      resumeExample: {
        project: 'Analytics Dashboard Client',
        story:
          'Converted 4 sequential `await` calls on initial dashboard load into `Promise.allSettled`, cutting page data hydration time from ~1.2s to ~340ms with graceful partial failure handling.',
      },
    },
    trapQuestions: [
      {
        id: 'js-trap-1',
        question: 'Does `fetch()` throw an error when the server returns HTTP `500` or `404`?',
        interviewerIntent: 'Catches one of the most common real-world JS bugs.',
        winningAnswer:
          'No! `fetch()` only rejects on network failures or aborted requests. For HTTP `4xx`/`5xx`, the Promise resolves with `response.ok === false`—so you must explicitly check `if (!res.ok) throw ...`.',
        redFlag: 'Assuming `try { await fetch(url); } catch` catches 404/500 responses.',
      },
      {
        id: 'js-trap-2',
        question: 'What prints first: `console.log(1)`, `setTimeout(() => log(2), 0)`, `Promise.resolve().then(() => log(3))`?',
        interviewerIntent: 'Tests Event Loop priority order.',
        winningAnswer:
          '`1`, then `3`, then `2`. Synchronous code finishes first, then the Microtask queue (`Promise.then`) drains completely before the Macrotask queue (`setTimeout`).',
        redFlag: 'Saying `1, 2, 3` because the timeout is `0`.',
      },
    ],
    videoResources: [
      { title: 'JavaScript Crash Course For Beginners', channel: 'Traversy Media', url: yt('Traversy Media JavaScript crash course'), duration: '1h 40m', popularityRank: 1, viewsEstimate: '3.6M+ views', level: 'Beginner' },
      { title: 'JavaScript Event Loop Explained Visually', channel: 'Philip Roberts (JSConf)', url: yt('What the heck is the event loop anyway Philip Roberts'), duration: '26 min', popularityRank: 2, viewsEstimate: '3.2M+ views', level: 'Beginner' },
      { title: 'Async / Await & Promises in 15 Minutes', channel: 'Web Dev Simplified', url: yt('Web Dev Simplified async await promises'), duration: '15 min', popularityRank: 3, viewsEstimate: '1.4M+ views', level: 'Beginner' },
    ],
  },
  {
    id: 'react-basics-scratch',
    moduleId: 'm2-frontend',
    title: 'React Basics from Scratch',
    subtitle:
      'Components, props, useState, useEffect, conditional rendering, lists & keys—everything you need before Fiber internals.',
    frequency: 'Must-Know',
    level: 'Beginner',
    estimatedMinutes: 25,
    tags: ['react', 'components', 'hooks', 'usestate', 'useeffect'],
    tldr: {
      metric: 'UI = f(state) · Unidirectional data',
      useCase: 'Interactive single-page apps & reusable UI',
      frequency: 'Must-Know',
      level: 'Beginner',
    },
    conceptBlock: {
      whatItIs:
        'React lets you build UIs out of reusable functions called **Components** that return JSX. Parents pass read-only **Props** down, components hold changeable **State** (`useState`), and **Effects** (`useEffect`) synchronize with external systems like APIs or timers.',
      whyItMatters:
        'Every React interview question—from stale closures to memoization—builds on one rule: changing state triggers a re-render, and data flows one way (top → down).',
      keyTakeaway:
        'Never mutate state directly, always give list items a stable unique `key` (not array index for dynamic lists), and use `useEffect` only to sync with external systems.',
    },
    stepFlow: {
      title: 'React Component Render Cycle',
      steps: [
        { step: 'Step 1', title: 'Initial Render', detail: 'React calls your component function with initial props/state to build the UI tree.' },
        { step: 'Step 2', title: 'User Event', detail: 'User clicks a button calling `setCount(c => c + 1)`.' },
        { step: 'Step 3', title: 'Re-Render & Diff', detail: 'React re-runs the function with new state and computes the minimal DOM changes.' },
        { step: 'Step 4', title: 'Commit & Effects', detail: 'Updates real DOM, then runs `useEffect` if dependencies changed.' },
      ],
    },
    comparison: {
      title: 'Props vs State',
      optionALabel: 'Props (External Inputs)',
      optionBLabel: 'State (`useState` Memory)',
      rows: [
        { criterion: 'Owner', optionA: 'Passed in by the parent component.', optionB: 'Owned and updated inside the component.' },
        { criterion: 'Mutability', optionA: 'Read-only (immutable inside child).', optionB: 'Updated via setter (`setState`), triggering re-render.' },
        { criterion: 'Purpose', optionA: 'Configure how a component looks or behaves.', optionB: 'Track interactive changes (inputs, toggles, fetched data).' },
        { criterion: 'Update Pattern', optionA: 'Parent re-renders with new prop values.', optionB: 'Use functional updater `setCount(c => c + 1)` when depending on previous value.' },
      ],
    },
    foundations: {
      mentalModel:
        'Think of a React component like a vending machine display: Props are the product catalog bolted inside, State is the current coins inserted, and every time State changes React redraws the screen automatically.',
      coreSyntax: 'const [count, setCount] = useState(0); // button onClick={() => setCount(c => c + 1)}',
      commonMistake:
        'Using `useEffect` to compute derived values (like `fullName = first + " " + last` or filtered arrays) instead of calculating them directly during render.',
    },
    theory: {
      summary:
        'Think declaratively: describe what the UI should look like for a given state rather than manually poking DOM elements with `document.getElementById`.',
      sections: [
        {
          heading: 'Lists, Stable Keys & Conditional Rendering',
          content: 'React uses `key` props to match list elements across renders so input focus and component state never jump to the wrong row.',
          bulletPoints: [
            'Use a stable ID: `<li key={item.id}>{item.name}</li>`.',
            'Avoid array index as `key` when items can be inserted, deleted, or reordered.',
            'Conditional UI: `{isLoading ? <Spinner /> : <List items={items} />}`.',
          ],
        },
        {
          heading: 'Rules of Hooks & Clean `useEffect`',
          content: 'Always call hooks at the top level (never inside `if` or loops) so React preserves hook slot order between renders.',
          bulletPoints: [
            'Empty deps `[]` → run once on mount (cleanup on unmount).',
            'Specific deps `[userId]` → re-run whenever `userId` changes.',
            'Always return a cleanup function for timers, event listeners, or `AbortController`.',
          ],
        },
      ],
    },
    diagrams: [
      {
        id: 'react-one-way-data-flow',
        title: 'Unidirectional Data Flow (Props Down, Callbacks Up)',
        caption: 'State lives in the lowest common ancestor and flows down as props while child events invoke callbacks up.',
        mermaid: `flowchart TD
  P["Parent (owns items state)"] -->|"props: items, filter"| C1["ItemList"]
  P -->|"props: onAdd"| C2["AddItemForm"]
  C2 -->|"calls onAdd(newItem)"| P
  P -->|"setItems triggers re-render"| C1`,
        keyInsights: [
          'Single source of truth makes state predictable and debuggable.',
          'When two siblings need the same state, lift it up to their nearest shared parent.',
        ],
      },
    ],
    visualWalkthrough: {
      title: 'Why Mutating State (`items.push`) Breaks React',
      analogy: 'Replacing a photo on the fridge vs secretly scribbling on the same photo behind someone’s back—React only checks whether the frame pointer changed.',
      steps: [
        'State holds array reference `0x100` (`["A", "B"]`).',
        'Calling `items.push("C"); setItems(items);` passes the EXACT same reference `0x100`.',
        'React compares `Object.is(0x100, 0x100)` → `true` → skips re-render!',
        'Calling `setItems([...items, "C"])` creates reference `0x200` → React sees a new value and updates the DOM.',
      ],
    },
    codeComparisons: [
      {
        id: 'react-basics-list',
        scenario: 'Fetching and displaying a filterable list of tasks',
        junior: {
          title: 'Junior / Derived State in useEffect, Index Key & No Cleanup',
          language: 'tsx',
          complexityOrImpact: 'Extra render · Stale race conditions · Buggy keys',
          code: `function TaskList({ userId }: { userId: string }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [visible, setVisible] = useState<Task[]>([]);

  useEffect(() => {
    fetch(\`/api/tasks?user=\${userId}\`)
      .then(r => r.json())
      .then(data => setTasks(data)); // no abort if userId changes!
  }, [userId]);

  useEffect(() => {
    setVisible(tasks.filter(t => !t.done)); // unnecessary extra render!
  }, [tasks]);

  return <ul>{visible.map((t, idx) => <li key={idx}>{t.title}</li>)}</ul>;
}`,
          annotations: [
            'Duplicate `visible` state causes an unnecessary double render.',
            'No `AbortController` means slow old responses overwrite newer ones.',
          ],
        },
        senior: {
          title: 'Senior / Derived During Render, Stable Key & Abort Cleanup',
          language: 'tsx',
          complexityOrImpact: 'Zero wasted renders · Race-condition safe',
          code: `function TaskList({ userId }: { userId: string }) {
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    fetch(\`/api/tasks?user=\${userId}\`, { signal: controller.signal })
      .then(r => (r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status))))
      .then(setTasks)
      .catch(err => {
        if (err.name !== 'AbortError') console.error(err);
      });
    return () => controller.abort();
  }, [userId]);

  const visibleTasks = tasks.filter(t => !t.done);

  return (
    <ul>
      {visibleTasks.map(task => (
        <li key={task.id}>{task.title}</li>
      ))}
    </ul>
  );
}`,
          annotations: [
            '`visibleTasks` is derived cleanly during render—zero extra `useState`/`useEffect`.',
            '`AbortController` cancels stale fetches when `userId` changes or component unmounts.',
          ],
        },
        keyTakeaway: 'Compute derived data during render, use stable IDs as `key`, and always clean up async effects with `AbortController`.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '45 sec',
      directAnswer:
        'React treats UI as a pure function of state (`UI = f(state)`). Components receive read-only props from parents, manage local changes with `useState`, render lists with stable keys, and reserve `useEffect` strictly for syncing with external systems like APIs or subscriptions.',
      underTheHood:
        'When a setter like `setState` is called, React schedules a re-render, compares the new element tree with the previous one using keys and element types, and commits only the minimal DOM mutations.',
      tradeOff:
        'Local `useState` is ideal for component-scoped UI, while shared cross-tree state eventually benefits from lifting state up, React Context, or a dedicated store like Zustand/Redux.',
      resumeExample: {
        project: 'Interactive Study & Tracker Web App',
        story:
          'Removed redundant `useEffect`-synced filter states and replaced array-index keys with stable entity IDs, eliminating row flicker and halving unnecessary re-renders.',
      },
    },
    trapQuestions: [
      {
        id: 'react-basic-trap-1',
        question: 'If you call `setCount(count + 1)` three times inside one click handler, what is `count` after re-render?',
        interviewerIntent: 'Checks understanding of batched state updates and snapshot closures.',
        winningAnswer:
          'It increases by **1**, not 3, because `count` is captured from the same render snapshot in all three calls. Passing the functional updater `setCount(c => c + 1)` three times queues updates against the latest state and increments by **3**.',
        redFlag: 'Saying React increments it immediately on each line.',
      },
      {
        id: 'react-basic-trap-2',
        question: 'Why shouldn’t you use the array index as `key` on a sortable/deletable list?',
        interviewerIntent: 'Tests reconciliation knowledge.',
        winningAnswer:
          'If item 0 is removed, item 1 becomes index 0. React reuses the DOM node and local state (like checkbox/input text) of the old item 0 for the new item 0, causing subtle state corruption.',
        redFlag: 'Saying index keys only cause a harmless console warning.',
      },
    ],
    videoResources: [
      { title: 'React Course for Beginners (Full Tutorial)', channel: 'Bro Code / freeCodeCamp', url: yt('React tutorial for beginners full course'), duration: '4h', popularityRank: 1, viewsEstimate: '5.2M+ views', level: 'Beginner' },
      { title: 'Learn useState & useEffect in 15 Minutes', channel: 'Web Dev Simplified', url: yt('Web Dev Simplified useState useEffect'), duration: '15 min', popularityRank: 2, viewsEstimate: '1.8M+ views', level: 'Beginner' },
      { title: 'You Might Not Need an Effect (React Docs Guide)', channel: 'Jack Herrington / ByteGrad', url: yt('you might not need an effect React'), duration: '18 min', popularityRank: 3, viewsEstimate: '480K+ views', level: 'Beginner' },
    ],
  },
  {
    id: 'typescript-basics',
    moduleId: 'm2-frontend',
    title: 'TypeScript Basics (Types, Interfaces & API Typing)',
    subtitle:
      'Catch bugs at compile time with primitives, unions, interfaces vs types, typed React props, and safe API responses.',
    frequency: 'Must-Know',
    level: 'Beginner',
    estimatedMinutes: 20,
    tags: ['typescript', 'types', 'interfaces', 'react', 'props'],
    tldr: {
      metric: 'Zero runtime cost (erased on build)',
      useCase: 'Safe React props, refactors & API contracts',
      frequency: 'Must-Know',
      level: 'Beginner',
    },
    conceptBlock: {
      whatItIs:
        'TypeScript is JavaScript with static type checking. It verifies that your functions, React props, and API payloads match their expected shapes **while you code**, then strips types away to emit plain JavaScript.',
      whyItMatters:
        'Almost every modern React and Node codebase requires TypeScript; knowing `interface` vs `type`, union narrowing, and `unknown` vs `any` instantly separates careful engineers from guessers.',
      keyTakeaway:
        'Never reach for `any`—use `unknown` + type guards for untrusted API JSON, and discriminated unions for loading/error/success UI states.',
    },
    stepFlow: {
      title: 'TypeScript Compilation & Runtime Boundary',
      steps: [
        { step: 'Step 1', title: 'Write .ts / .tsx', detail: 'Define interfaces, union types, and typed component props.' },
        { step: 'Step 2', title: 'Type Checker (`tsc`)', detail: 'Flags mismatched props, missing null checks, and typos before runtime.' },
        { step: 'Step 3', title: 'Type Erasure', detail: 'Vite/esbuild strips all types, outputting fast browser JavaScript.' },
        { step: 'Step 4', title: 'Runtime Safety', detail: 'Validate external JSON (e.g., Zod or type guards) because TS types don’t exist at runtime.' },
      ],
    },
    comparison: {
      title: '`interface` vs `type` (and `any` vs `unknown`)',
      optionALabel: 'interface / unknown',
      optionBLabel: 'type / any',
      rows: [
        { criterion: 'Shape Definition', optionA: '`interface`: Great for object contracts & React props; supports declaration merging.', optionB: '`type`: Handles unions (`"a" | "b"`), tuples, intersections & mapped types.' },
        { criterion: 'Safety', optionA: '`unknown`: Forces you to narrow/check type before accessing properties.', optionB: '`any`: Disables TypeScript completely—bugs sneak straight to prod.' },
        { criterion: 'Extensibility', optionA: '`interface B extends A { ... }`', optionB: '`type B = A & { ... }`' },
        { criterion: 'Best Practice', optionA: 'Use `unknown` in `catch (err)` and raw `JSON.parse()`.', optionB: 'Use `type` for discriminated unions and status enums.' },
      ],
    },
    foundations: {
      mentalModel:
        'TypeScript is a smart co-pilot reading your blueprint before construction starts—it prevents plugging a string into a number slot, though it disappears once the building opens (runtime).',
      coreSyntax: 'type ApiState<T> = { status: "loading" } | { status: "error"; msg: string } | { status: "ok"; data: T };',
      commonMistake:
        'Casting `await res.json() as User` blindly and assuming TypeScript validates the server’s JSON at runtime.',
    },
    theory: {
      summary:
        'TypeScript boosts productivity through autocomplete, safe cross-file refactors, and self-documenting contracts. Start with primitives (`string`, `number`, `boolean`), object shapes, literal unions, optional fields (`?`), and discriminated unions.',
      sections: [
        {
          heading: 'Modeling Impossible States Out of Existence',
          content: 'Instead of three separate booleans (`isLoading`, `isError`, `hasData`), model mutually exclusive UI states as a discriminated union.',
          bulletPoints: [
            '`{ status: "idle" } | { status: "loading" } | { status: "success"; data: T } | { status: "error"; message: string }`',
            'TypeScript narrows `data` automatically inside `if (state.status === "success")`.',
          ],
        },
        {
          heading: 'Typing React Props Cleanly',
          content: 'Declare explicit prop interfaces right above each component so callers get instant autocomplete and error feedback.',
          bulletPoints: [
            'Use `React.ReactNode` for `children`.',
            'Use callback types like `onSelect: (id: string) => void`.',
            'Mark optional props explicitly with `subtitle?: string`.',
          ],
        },
      ],
    },
    diagrams: [
      {
        id: 'ts-discriminated-union-flow',
        title: 'Compile-Time Narrowing With Discriminated Unions',
        caption: 'Checking the shared `status` literal lets TypeScript prove which fields exist in each branch.',
        mermaid: `flowchart TD
  S["state: FetchState<User>"] --> C{"switch (state.status)"}
  C -->|"'loading'"| L["Render Spinner"]
  C -->|"'error'"| E["state.message guaranteed string"]
  C -->|"'ok'"| O["state.data guaranteed User"]`,
        keyInsights: [
          'Prevents impossible combos like `isLoading: true` AND `error: "500"` simultaneously.',
          'Adding a new status triggers compile-time exhaustiveness errors everywhere you forgot to handle it.',
        ],
      },
    ],
    visualWalkthrough: {
      title: 'What Happens When You Use `any` vs `unknown`',
      analogy: '`any` turns off the metal detector completely; `unknown` holds the box until you inspect what’s inside.',
      steps: [
        'An API returns `{ userName: "Alex" }` instead of `{ name: "Alex" }`.',
        'With `const data: any`, `data.name.toUpperCase()` compiles silently and crashes in production (`Cannot read properties of undefined`).',
        'With `const data: unknown`, TypeScript forces a guard (`typeof data === "object" && data !== null && "name" in data`) before calling `.toUpperCase()`.',
      ],
    },
    codeComparisons: [
      {
        id: 'ts-props-api',
        scenario: 'Typing component props and async fetch state',
        junior: {
          title: 'Junior / Loose `any` & Ambiguous Booleans',
          language: 'tsx',
          complexityOrImpact: 'No autocomplete · Runtime crash risk',
          code: `interface CardProps {
  data: any;
  loading?: boolean;
  error?: string;
  onClick: Function;
}

function UserCard({ data, loading, error, onClick }: CardProps) {
  if (loading) return <p>Loading...</p>;
  return <button onClick={() => onClick(data.id)}>{data.fullName.toUpperCase()}</button>;
}`,
          annotations: [
            '`data: any` lets typos like `fullName` slip straight through.',
            '`Function` accepts any arguments and skips type checking.',
          ],
        },
        senior: {
          title: 'Senior / Strict Props, Discriminated Union & Safe Narrowing',
          language: 'tsx',
          complexityOrImpact: 'Self-documenting · Compile-time safe',
          code: `interface User {
  id: string;
  name: string;
}

type LoadState<T> =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; data: T };

interface UserCardProps {
  state: LoadState<User>;
  onSelect: (id: string) => void;
}

function UserCard({ state, onSelect }: UserCardProps) {
  if (state.status === 'loading') return <p>Loading...</p>;
  if (state.status === 'error') return <p>{state.message}</p>;

  return (
    <button onClick={() => onSelect(state.data.id)}>
      {state.data.name.toUpperCase()}
    </button>
  );
}`,
          annotations: [
            'Exact callback signature `(id: string) => void`.',
            'Zero null assertions—`state.data.name` is proven to exist in the final branch.',
          ],
        },
        keyTakeaway: 'Combine strict prop interfaces with discriminated unions to make invalid UI states unrepresentable.',
      },
    ],
    interviewScript: {
      elevatorPitchDuration: '45 sec',
      directAnswer:
        'TypeScript adds compile-time structural typing on top of JavaScript. I use `interface` for object/component contracts, `type` for unions and utility types, `unknown` over `any` for untrusted data, and discriminated unions to safely narrow API/UI states.',
      underTheHood:
        'TypeScript uses **structural typing** ("duck typing"): two types are compatible if their shapes match, even with different names. All type annotations are completely erased during build.',
      tradeOff:
        'Strict TypeScript adds small upfront typing effort, especially around third-party or backend boundaries, but dramatically reduces runtime `undefined` bugs and makes refactors fearless.',
      resumeExample: {
        project: 'Frontend Dashboard Application',
        story:
          'Enabled `strict: true` and migrated API hooks from `any` + boolean flags to discriminated unions, eliminating unhandled loading/error crashes across dashboard views.',
      },
    },
    trapQuestions: [
      {
        id: 'ts-trap-1',
        question: 'Does TypeScript protect your app from bad JSON returned by a backend API at runtime?',
        interviewerIntent: 'Verifies you know types are erased at build time.',
        winningAnswer:
          'No! TypeScript types exist only at compile time and are erased from the shipped JS bundle. For runtime safety against unexpected backend payloads, validate responses with a schema library like Zod or manual type guards.',
        redFlag: 'Thinking `as User` automatically parses and validates JSON.',
      },
      {
        id: 'ts-trap-2',
        question: 'What is the difference between `any` and `unknown`?',
        interviewerIntent: 'Tests core type-safety discipline.',
        winningAnswer:
          'Both accept any value, but `any` disables type checking on all operations. `unknown` is the type-safe counterpart: you must narrow it with `typeof`, `instanceof`, or a guard before using any property or method.',
        redFlag: 'Saying they behave the same way.',
      },
    ],
    videoResources: [
      { title: 'TypeScript Tutorial for Beginners', channel: 'Programming with Mosh', url: yt('Programming with Mosh TypeScript tutorial'), duration: '1h', popularityRank: 1, viewsEstimate: '2.4M+ views', level: 'Beginner' },
      { title: 'Learn TypeScript in 50 Minutes', channel: 'Web Dev Simplified / Traversy', url: yt('TypeScript crash course beginners'), duration: '50 min', popularityRank: 2, viewsEstimate: '1.5M+ views', level: 'Beginner' },
      { title: 'Interface vs Type in TypeScript', channel: 'Matt Pocock', url: yt('Matt Pocock type vs interface'), duration: '8 min', popularityRank: 3, viewsEstimate: '700K+ views', level: 'Beginner' },
    ],
  },
];
