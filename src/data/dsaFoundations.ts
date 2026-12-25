import type { DsaPattern, DsaVisualStep } from './dsaData';

const lc = (slug: string) => `https://leetcode.com/problems/${slug}/`;
const yt = (query: string) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;

export const DSA_FOUNDATIONS: DsaPattern[] = [
  {
    id: 'f1-arrays-strings-bigo',
    number: 0,
    isFoundation: true,
    title: 'Foundation 1: Arrays, Strings & Time/Space Complexity Counting',
    shortTitle: 'F1: Arrays & Big-O',
    tagline:
      'Learn how contiguous memory makes index access O(1), middle insert O(n), and how to count Big-O loops visually before solving patterns.',
    topics: ['Arrays', 'Strings'],
    whenToRecognize: [
      'Accessing element by index: O(1) direct address math',
      'Single loop over n items: O(n) linear time',
      'Nested loop (i inside j over n items): O(n²) quadratic time',
      'Halving search space every step: O(log n) logarithmic time',
    ],
    complexityNote: 'Index Access: O(1) · Scan/Insert-Middle: O(n) · Nested Scan: O(n²)',
    dryRunCaption:
      'Finding max element in one pass keeps only 1 running variable (`O(1)` space) instead of comparing every pair (`O(n²)`).',
    dryRunVisual: [
      {
        label: 'Start: i = 0, best = 3',
        cells: ['3', '7', '2', '9', '4'],
        pointers: { 0: 'i' },
        highlight: [0],
      },
      {
        label: 'i = 1: 7 > 3 → update best = 7',
        cells: ['3', '7', '2', '9', '4'],
        pointers: { 1: 'i' },
        highlight: [1],
      },
      {
        label: 'i = 3: 9 > 7 → update best = 9 (final max)',
        cells: ['3', '7', '2', '9', '4'],
        pointers: { 3: 'i' },
        highlight: [3],
      },
    ],
    dryRunMermaid: `flowchart LR
  S0["i=0 val=3 | best=3"] --> S1["i=1 val=7 | best=7"]
  S1 --> S2["i=2 val=2 | best=7"]
  S2 --> S3["i=3 val=9 | best=9"]
  S3 --> S4["i=4 val=4 | Answer: 9 (O(n) time, O(1) space)"]`,
    pythonTemplate: `def find_max_and_reverse_string(nums: list[int], s: str) -> tuple[int, str]:
    # O(n) time, O(1) extra space single pass
    best = nums[0]
    for num in nums[1:]:
        if num > best:
            best = num

    # Strings are immutable: build list of chars in O(n), never s += ch in a loop!
    chars = list(s)
    left, right = 0, len(chars) - 1
    while left < right:
        chars[left], chars[right] = chars[right], chars[left]
        left += 1
        right -= 1
    return best, "".join(chars)`,
    csharpTemplate: `public (int Max, string Reversed) FindMaxAndReverse(int[] nums, string s)
{
    int best = nums[0];
    for (int i = 1; i < nums.Length; i++)
    {
        if (nums[i] > best) best = nums[i];
    }

    char[] chars = s.ToCharArray();
    for (int left = 0, right = chars.Length - 1; left < right; left++, right--)
    {
        (chars[left], chars[right]) = (chars[right], chars[left]);
    }
    return (best, new string(chars));
}`,
    youtubeTitle: 'Big O Notation in 10 Minutes (Visual)',
    youtubeChannel: 'NeetCode / CS Dojo',
    youtubeUrl: yt('NeetCode Big O notation explained visually'),
    problems: [
      {
        id: 'lc-1929',
        title: 'Concatenation of Array',
        difficulty: 'Easy',
        leetcodeUrl: lc('concatenation-of-array'),
        videoUrl: yt('Concatenation of Array LeetCode 1929'),
        videoChannel: 'NeetCode',
        keyTrick: 'Pre-allocate or write `ans[i] = ans[i + n] = nums[i]` in a single O(n) pass.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
        topics: ['Arrays'],
      },
      {
        id: 'lc-344',
        title: 'Reverse String',
        difficulty: 'Easy',
        leetcodeUrl: lc('reverse-string'),
        videoUrl: yt('Reverse String LeetCode 344 NeetCode'),
        videoChannel: 'NeetCode',
        keyTrick: 'Swap outermost characters moving inward (`left++`, `right--`) for O(1) extra space.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
        topics: ['Strings', 'Arrays'],
      },
      {
        id: 'lc-1480',
        title: 'Running Sum of 1d Array',
        difficulty: 'Easy',
        leetcodeUrl: lc('running-sum-of-1d-array'),
        videoUrl: yt('Running Sum of 1d Array LeetCode 1480'),
        videoChannel: 'Greg Hogg / NeetCode',
        keyTrick: 'Build intuition for prefix sums: `nums[i] += nums[i - 1]`.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
        topics: ['Arrays'],
      },
    ],
  },
  {
    id: 'f2-hashmaps-sets',
    number: 0,
    isFoundation: true,
    title: 'Foundation 2: Hash Maps & Sets (Why O(1) Lookup Changes Everything)',
    shortTitle: 'F2: Hash Maps & Sets',
    tagline:
      'Turn painful O(n²) brute-force searches into crisp O(n) solutions by trading a little memory for instant O(1) average lookup.',
    topics: ['Arrays', 'Strings'],
    whenToRecognize: [
      '"Find two numbers summing to target" → store seen values in a Hash Map',
      '"Check for duplicates or frequency counts" → Hash Set / Counter',
      '"Group anagrams or items by key" → dict mapping key → list',
      'Any inner loop asking "does X exist in the array?"',
    ],
    complexityNote: 'Insert / Lookup / Delete: O(1) avg · O(n) Space',
    dryRunCaption:
      'Two Sum with target = 9 checks `need = target - num` in the Hash Map in O(1) instead of rescanning the array.',
    dryRunVisual: [
      {
        label: 'i = 0: num = 2, need = 7 (not in map) → store {2: 0}',
        cells: ['2', '7', '11', '15'],
        pointers: { 0: 'i' },
        highlight: [0],
      },
      {
        label: 'i = 1: num = 7, need = 2 (FOUND at idx 0!) → return [0, 1]',
        cells: ['2', '7', '11', '15'],
        pointers: { 0: 'hit', 1: 'i' },
        highlight: [0, 1],
      },
    ],
    dryRunMermaid: `flowchart LR
  S0["i=0, num=2 | need=7 | seen={} → put {2:0}"] --> S1["i=1, num=7 | need=2 | HIT! seen[2]=0 → return [0, 1]"]`,
    pythonTemplate: `def two_sum(nums: list[int], target: int) -> list[int]:
    seen: dict[int, int] = {}
    for i, num in enumerate(nums):
        need = target - num
        if need in seen:  # O(1) average lookup!
            return [seen[need], i]
        seen[num] = i
    return []`,
    csharpTemplate: `public int[] TwoSum(int[] nums, int target)
{
    var seen = new Dictionary<int, int>();
    for (int i = 0; i < nums.Length; i++)
    {
        int need = target - nums[i];
        if (seen.TryGetValue(need, out int prevIdx))
            return [prevIdx, i];
        seen[nums[i]] = i;
    }
    return [];
}`,
    youtubeTitle: 'Hash Maps Explained in 8 Minutes',
    youtubeChannel: 'NeetCode / CS Dojo',
    youtubeUrl: yt('NeetCode hash map hash set explained'),
    problems: [
      {
        id: 'lc-1-f2',
        title: 'Two Sum',
        difficulty: 'Easy',
        leetcodeUrl: lc('two-sum'),
        videoUrl: yt('Two Sum LeetCode 1 NeetCode'),
        videoChannel: 'NeetCode',
        keyTrick: 'Check `target - x` in a dictionary before inserting `x` to avoid pairing an element with itself.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
        topics: ['Arrays'],
      },
      {
        id: 'lc-217-f2',
        title: 'Contains Duplicate',
        difficulty: 'Easy',
        leetcodeUrl: lc('contains-duplicate'),
        videoUrl: yt('Contains Duplicate LeetCode 217 NeetCode'),
        videoChannel: 'NeetCode',
        keyTrick: 'Insert into a `HashSet`; return `true` immediately on the first duplicate.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
        topics: ['Arrays'],
      },
      {
        id: 'lc-242-f2',
        title: 'Valid Anagram',
        difficulty: 'Easy',
        leetcodeUrl: lc('valid-anagram'),
        videoUrl: yt('Valid Anagram LeetCode 242 NeetCode'),
        videoChannel: 'NeetCode',
        keyTrick: 'Count character frequencies instead of sorting (O(n) vs O(n log n)).',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
        topics: ['Strings'],
      },
    ],
  },
  {
    id: 'f3-recursion-callstack',
    number: 0,
    isFoundation: true,
    title: 'Foundation 3: Recursion Basics & Call Stack Visualization',
    shortTitle: 'F3: Recursion & Stack',
    tagline:
      'Stop guessing how recursion works—visualize the exact Call Stack frames pushing down to the base case and unwinding back up.',
    topics: ['Trees', 'Linked Lists', 'Dynamic Programming'],
    whenToRecognize: [
      'A problem breaks into smaller identical subproblems (factorial, Fibonacci, trees)',
      'Need to explore all branches / paths (DFS, backtracking)',
      'Always define the **Base Case** first to avoid StackOverflowError!',
      'Time = (calls per level) × (number of levels); Space = max stack depth',
    ],
    complexityNote: 'Stack Space = Max Recursion Depth · Watch overlapping subproblems!',
    dryRunCaption:
      'Call stack grows downward until `n == 1` (base case), then pops frames upward multiplying return values.',
    dryRunVisual: [
      {
        label: 'Push phase: stack builds down to base case',
        cells: ['fact(4)', 'fact(3)', 'fact(2)', 'fact(1)=1'],
        pointers: { 3: 'base' },
        highlight: [3],
      },
      {
        label: 'Unwind phase: returns 1 → 2×1=2 → 3×2=6 → 4×6=24',
        cells: ['24', '6', '2', '1'],
        pointers: { 0: 'ans' },
        highlight: [0],
      },
    ],
    dryRunMermaid: `flowchart TD
  F4["fact(4) waits for 4 * fact(3)"] --> F3["fact(3) waits for 3 * fact(2)"]
  F3 --> F2["fact(2) waits for 2 * fact(1)"]
  F2 --> F1["fact(1) → BASE CASE returns 1"]
  F1 -.->|"returns 1"| F2
  F2 -.->|"returns 2"| F3
  F3 -.->|"returns 6"| F4`,
    pythonTemplate: `def factorial(n: int) -> int:
    # 1. Base case stops recursion
    if n <= 1:
        return 1
    # 2. Recursive leap: trust smaller call
    return n * factorial(n - 1)

def fib_memo(n: int, memo: dict[int, int] | None = None) -> int:
    # Memoization turns O(2^n) tree into O(n)!
    if memo is None:
        memo = {}
    if n <= 1:
        return n
    if n not in memo:
        memo[n] = fib_memo(n - 1, memo) + fib_memo(n - 2, memo)
    return memo[n]`,
    csharpTemplate: `public int Factorial(int n)
{
    if (n <= 1) return 1;
    return n * Factorial(n - 1);
}

public int FibMemo(int n, Dictionary<int, int>? memo = null)
{
    memo ??= new();
    if (n <= 1) return n;
    if (!memo.ContainsKey(n))
        memo[n] = FibMemo(n - 1, memo) + FibMemo(n - 2, memo);
    return memo[n];
}`,
    youtubeTitle: 'Recursion & Call Stack Explained Visually',
    youtubeChannel: 'freeCodeCamp / Abdul Bari',
    youtubeUrl: yt('Abdul Bari recursion call stack explained'),
    problems: [
      {
        id: 'lc-509',
        title: 'Fibonacci Number',
        difficulty: 'Easy',
        leetcodeUrl: lc('fibonacci-number'),
        videoUrl: yt('Fibonacci Number LeetCode 509 recursion memoization'),
        videoChannel: 'NeetCode',
        keyTrick: 'See how naive recursion is O(2ⁿ), memoization makes it O(n), and two variables make it O(1) space.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
        topics: ['Dynamic Programming'],
      },
      {
        id: 'lc-70-f3',
        title: 'Climbing Stairs',
        difficulty: 'Easy',
        leetcodeUrl: lc('climbing-stairs'),
        videoUrl: yt('Climbing Stairs LeetCode 70 NeetCode'),
        videoChannel: 'NeetCode',
        keyTrick: 'Ways(n) = Ways(n-1) + Ways(n-2) — the exact bridge from recursion to Dynamic Programming!',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
        topics: ['Dynamic Programming'],
      },
      {
        id: 'lc-206-f3',
        title: 'Reverse Linked List',
        difficulty: 'Easy',
        leetcodeUrl: lc('reverse-linked-list'),
        videoUrl: yt('Reverse Linked List LeetCode 206 NeetCode'),
        videoChannel: 'NeetCode',
        keyTrick: 'Practice both iterative (`O(1)` space) and recursive unwind (`head.next.next = head`).',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
        topics: ['Linked Lists'],
      },
    ],
  },
  {
    id: 'f4-basic-sorting',
    number: 0,
    isFoundation: true,
    title: 'Foundation 4: Basic Sorting Intuition (Bubble/Selection/Insertion vs Merge/Quick)',
    shortTitle: 'F4: Sorting Intuition',
    tagline:
      'Build intuition for O(n²) beginner sorts vs O(n log n) divide-and-conquer sorts (and when interviewers expect built-in sort vs custom).',
    topics: ['Arrays'],
    whenToRecognize: [
      'Bubble / Selection / Insertion: O(n²) — great for tiny arrays or teaching invariants',
      'Insertion Sort is O(n) on **nearly sorted** input (why Timsort uses it for tiny runs!)',
      'Merge Sort: **guaranteed O(n log n)** and **stable**, uses O(n) extra space',
      'Quick Sort: O(n log n) avg **in-place**, O(n²) worst case unless pivot randomized',
    ],
    complexityNote: 'Simple: O(n²) · Divide & Conquer: O(n log n)',
    dryRunCaption:
      'Insertion Sort shifts each new element left until the sorted prefix on the left stays ordered.',
    dryRunVisual: [
      {
        label: 'Sorted prefix [5] | insert key = 2',
        cells: ['5', '2', '4', '1'],
        pointers: { 1: 'key' },
        highlight: [0, 1],
      },
      {
        label: 'Shift 5 right → [2, 5] | insert key = 4',
        cells: ['2', '5', '4', '1'],
        pointers: { 2: 'key' },
        highlight: [0, 1, 2],
      },
      {
        label: 'Final sorted array after inserting 1',
        cells: ['1', '2', '4', '5'],
        pointers: { 0: 'min', 3: 'max' },
        highlight: [0, 1, 2, 3],
      },
    ],
    dryRunMermaid: `flowchart LR
  IN["[5, 2, 4, 1]"] -->|"Merge Sort Split"| L["[5, 2]"]
  IN -->|"Merge Sort Split"| R["[4, 1]"]
  L --> LS["[2, 5]"]
  R --> RS["[1, 4]"]
  LS -->|"O(n) Merge"| OUT["[1, 2, 4, 5]"]
  RS --> OUT`,
    pythonTemplate: `def insertion_sort(nums: list[int]) -> list[int]:
    for i in range(1, len(nums)):
        key = nums[i]
        j = i - 1
        while j >= 0 and nums[j] > key:
            nums[j + 1] = nums[j]
            j -= 1
        nums[j + 1] = key
    return nums

def merge_sort(nums: list[int]) -> list[int]:
    if len(nums) <= 1:
        return nums
    mid = len(nums) // 2
    left = merge_sort(nums[:mid])
    right = merge_sort(nums[mid:])
    out, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i]); i += 1
        else:
            out.append(right[j]); j += 1
    return out + left[i:] + right[j:]`,
    csharpTemplate: `public void InsertionSort(int[] nums)
{
    for (int i = 1; i < nums.Length; i++)
    {
        int key = nums[i];
        int j = i - 1;
        while (j >= 0 && nums[j] > key)
        {
            nums[j + 1] = nums[j];
            j--;
        }
        nums[j + 1] = key;
    }
}`,
    youtubeTitle: 'Sorting Algorithms Visually Compared (Merge vs Quick vs Insertion)',
    youtubeChannel: 'Abdul Bari / Bro Code',
    youtubeUrl: yt('Merge sort vs quick sort vs insertion sort visualized'),
    problems: [
      {
        id: 'lc-912',
        title: 'Sort an Array (Merge Sort)',
        difficulty: 'Medium',
        leetcodeUrl: lc('sort-an-array'),
        videoUrl: yt('Sort an Array LeetCode 912 NeetCode'),
        videoChannel: 'NeetCode',
        keyTrick: 'Guaranteed O(n log n) with Merge Sort avoids Quick Sort worst-case timeouts on adversarial inputs.',
        timeComplexity: 'O(n log n)',
        spaceComplexity: 'O(n)',
        topics: ['Arrays'],
      },
      {
        id: 'lc-75-f4',
        title: 'Sort Colors (Dutch National Flag)',
        difficulty: 'Medium',
        leetcodeUrl: lc('sort-colors'),
        videoUrl: yt('Sort Colors LeetCode 75 NeetCode'),
        videoChannel: 'NeetCode',
        keyTrick: '3-way partition sorts 0s, 1s, and 2s in a single O(n) pass with O(1) space.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
        topics: ['Arrays'],
      },
    ],
  },
];

export const PATTERN_VISUAL_DRY_RUNS: Record<string, DsaVisualStep[]> = {
  'p2-sliding-window': [
    { label: 'Expand R: window "abc" (unique, len=3)', cells: ['a', 'b', 'c', 'a', 'b', 'c'], pointers: { 0: 'L', 2: 'R' }, highlight: [0, 1, 2] },
    { label: 'Duplicate "a" at R=3 → shrink L to 1', cells: ['a', 'b', 'c', 'a', 'b', 'c'], pointers: { 1: 'L', 3: 'R' }, highlight: [1, 2, 3] },
    { label: 'Best valid window length = 3', cells: ['a', 'b', 'c', 'a', 'b', 'c'], pointers: { 3: 'L', 5: 'R' }, highlight: [3, 4, 5] },
  ],
  'p3-binary-search': [
    { label: 'Check mid=2 (F) → discard left half', cells: ['F', 'F', 'F', 'T', 'T', 'T'], pointers: { 0: 'L', 2: 'M', 5: 'R' }, highlight: [2] },
    { label: 'Check mid=4 (T) → move R=mid', cells: ['F', 'F', 'F', 'T', 'T', 'T'], pointers: { 3: 'L', 4: 'M', 5: 'R' }, highlight: [4] },
    { label: 'Converge at first True (idx 3)', cells: ['F', 'F', 'F', 'T', 'T', 'T'], pointers: { 3: 'ans' }, highlight: [3] },
  ],
  'p4-monotonic-stack': [
    { label: 'Push temps 73, 74 pops 73 (wait=1)', cells: ['73', '74', '75', '71', '69', '72'], pointers: { 0: 'pop', 1: 'i' }, highlight: [0, 1] },
    { label: '75 pops 74 (wait=1); stack=[75]', cells: ['73', '74', '75', '71', '69', '72'], pointers: { 2: 'top' }, highlight: [2] },
    { label: '72 pops 69 (wait=1) and 71 (wait=2)', cells: ['73', '74', '75', '71', '69', '72'], pointers: { 3: 'pop', 5: 'i' }, highlight: [3, 4, 5] },
  ],
  'p5-prefix-hashing': [
    { label: 'Seed map {0:1}; sum=1, need=-1', cells: ['1', '1', '1'], pointers: { 0: 'i' }, highlight: [0] },
    { label: 'sum=2, need=0 → HIT! count += 1', cells: ['1', '1', '1'], pointers: { 1: 'i' }, highlight: [0, 1] },
    { label: 'sum=3, need=1 → HIT! count += 1 (total=2)', cells: ['1', '1', '1'], pointers: { 2: 'i' }, highlight: [1, 2] },
  ],
  'p6-trees': [
    { label: 'Post-order visits leaves before parent', cells: ['left', 'right', 'node'], pointers: { 2: 'LCA?' }, highlight: [0, 1] },
    { label: 'Both children return non-null → current is LCA', cells: ['p', 'q', 'LCA'], pointers: { 2: 'hit' }, highlight: [2] },
  ],
  'p7-graphs': [
    { label: 'Initial queue: indegree=0 nodes', cells: ['0', '1', '2', '3'], pointers: { 0: 'Q' }, highlight: [0] },
    { label: 'Pop 0, decrement neighbors → push 1,2', cells: ['0', '1', '2', '3'], pointers: { 1: 'Q', 2: 'Q' }, highlight: [1, 2] },
    { label: 'visited == V (4) → valid topo order', cells: ['0', '1', '2', '3'], pointers: { 3: 'end' }, highlight: [0, 1, 2, 3] },
  ],
  'p8-heaps': [
    { label: 'Stream [5, 2] → MaxHeap[2] | MinHeap[5]', cells: ['2', '5'], pointers: { 0: 'max', 1: 'min' }, highlight: [0, 1] },
    { label: 'Add 10 → rebalance MaxHeap[2,5] | MinHeap[10]', cells: ['2', '5', '10'], pointers: { 1: 'med' }, highlight: [1] },
  ],
  'p9-backtracking': [
    { label: 'Choose 1 → path=[1]', cells: ['1', '2', '3'], pointers: { 0: 'pick' }, highlight: [0] },
    { label: 'Choose 2 → path=[1,2], recurse', cells: ['1', '2', '3'], pointers: { 1: 'pick' }, highlight: [0, 1] },
    { label: 'Pop 2 (undo) → explore branch [1,3]', cells: ['1', '2', '3'], pointers: { 2: 'pick' }, highlight: [0, 2] },
  ],
  'p10-dp': [
    { label: 'Coins=[1,3,4], target=6: base dp[0]=0', cells: ['0', '∞', '∞', '∞', '∞', '∞', '∞'], pointers: { 0: 'base' }, highlight: [0] },
    { label: 'Fill dp[1..4]: min coins for each amt', cells: ['0', '1', '2', '1', '1', '∞', '∞'], pointers: { 3: '-3', 4: '-4' }, highlight: [3, 4] },
    { label: 'dp[6] = min(dp[5], dp[3], dp[2])+1 = 2 (3+3)', cells: ['0', '1', '2', '1', '1', '2', '2'], pointers: { 6: 'ans' }, highlight: [6] },
  ],
  'p11-intervals-greedy': [
    { label: 'Sort by start: [1,3], [2,6], [8,10]', cells: ['[1,3]', '[2,6]', '[8,10]'], pointers: { 0: 'cur', 1: 'next' }, highlight: [0, 1] },
    { label: '2 <= 3 → merge to [1,6]; keep [8,10]', cells: ['[1,6]', '[8,10]'], pointers: { 0: 'out', 1: 'out' }, highlight: [0, 1] },
  ],
  'p12-tries-dsu': [
    { label: 'Edges (1,2), (2,3) → union sets', cells: ['1→1', '2→1', '3→1'], pointers: { 0: 'root' }, highlight: [0, 1, 2] },
    { label: 'Next edge (1,3): find(1)==find(3) → CYCLE!', cells: ['1→1', '2→1', '3→1'], pointers: { 0: 'u', 2: 'v' }, highlight: [0, 2] },
  ],
  'p13-bit-manipulation': [
    { label: 'n = 12 (1100₂) → n-1 = 11 (1011₂)', cells: ['1', '1', '0', '0'], pointers: { 1: 'lsb' }, highlight: [1] },
    { label: 'n & (n-1) = 8 (1000₂) — clears lowest 1-bit', cells: ['1', '0', '0', '0'], pointers: { 0: 'lsb' }, highlight: [0] },
    { label: 'Next step: 0 (total set bits = 2)', cells: ['0', '0', '0', '0'], pointers: { 3: 'done' }, highlight: [] },
  ],
};
