export type DsaDifficulty = 'Easy' | 'Medium' | 'Hard';
export type DsaStatus = 'todo' | 'revisit' | 'solved';

export type DsaTopicCategory =
  | 'Arrays'
  | 'Strings'
  | 'Linked Lists'
  | 'Trees'
  | 'Graphs'
  | 'Dynamic Programming'
  | 'Heaps'
  | 'Tries'
  | 'Bit Manipulation';

export interface DsaProblem {
  id: string;
  title: string;
  difficulty: DsaDifficulty;
  leetcodeUrl: string;
  videoUrl: string;
  videoChannel: string;
  keyTrick: string;
  timeComplexity: string;
  spaceComplexity: string;
  topics: DsaTopicCategory[];
}

export interface DsaVisualStep {
  label: string;
  cells: string[];
  pointers?: Record<number, string>;
  highlight?: number[];
}

export interface DsaPattern {
  id: string;
  number: number;
  isFoundation?: boolean;
  title: string;
  shortTitle: string;
  tagline: string;
  topics: DsaTopicCategory[];
  whenToRecognize: string[];
  complexityNote: string;
  dryRunMermaid: string;
  dryRunCaption: string;
  dryRunVisual?: DsaVisualStep[];
  pythonTemplate: string;
  csharpTemplate: string;
  youtubeTitle: string;
  youtubeChannel: string;
  youtubeUrl: string;
  problems: DsaProblem[];
}

const lc = (slug: string) => `https://leetcode.com/problems/${slug}/`;
const yt = (query: string) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;

export const DSA_TOPIC_CATEGORIES: DsaTopicCategory[] = [
  'Arrays',
  'Strings',
  'Linked Lists',
  'Trees',
  'Graphs',
  'Dynamic Programming',
  'Heaps',
  'Tries',
  'Bit Manipulation',
];

export const DSA_PATTERNS: DsaPattern[] = [
  {
    id: 'p1-two-pointers',
    number: 1,
    title: 'Pattern 1: Two Pointers & Fast/Slow Pointers',
    shortTitle: 'Two Pointers',
    tagline: 'Eliminate nested O(n²) scans on sorted arrays, palindromes, and linked-list cycles using converging or tortoise-hare pointers.',
    topics: ['Arrays', 'Strings', 'Linked Lists'],
    whenToRecognize: [
      'Sorted array pair/triplet target sum',
      'In-place array compaction / palindrome check',
      'Linked list cycle detection or middle node',
      'Maximize area / trap water between boundaries',
    ],
    complexityNote: 'Typically O(n) Time · O(1) Space (O(n log n) if sorting first)',
    dryRunCaption: 'Converging L/R pointers move the bottleneck side inward so no valid optimal pair is skipped.',
    dryRunVisual: [
      {
        label: 'Start: L=0(1), R=8(7) → Area = min(1,7)×8 = 8 → move L++',
        cells: ['1', '8', '6', '2', '5', '4', '8', '3', '7'],
        pointers: { 0: 'L', 8: 'R' },
        highlight: [0, 8],
      },
      {
        label: 'Best: L=1(8), R=8(7) → Area = min(8,7)×7 = 49 (MAX) → move R--',
        cells: ['1', '8', '6', '2', '5', '4', '8', '3', '7'],
        pointers: { 1: 'L', 8: 'R' },
        highlight: [1, 8],
      },
      {
        label: 'Next: L=1(8), R=7(3) → Area = 18 → continue until L >= R',
        cells: ['1', '8', '6', '2', '5', '4', '8', '3', '7'],
        pointers: { 1: 'L', 7: 'R' },
        highlight: [1, 7],
      },
    ],
    dryRunMermaid: `flowchart LR
  S0["[1, 8, 6, 2, 5, 4, 8, 3, 7] | L=0(1), R=8(7) -> Area=8"] --> S1["h[L]<h[R] so L++ -> L=1(8), R=8(7) -> Area=49 (MAX)"]
  S1 --> S2["h[R]<h[L] so R-- -> L=1(8), R=7(3) -> Area=18"]
  S2 --> S3["Meet when L >= R -> Answer: 49"]`,
    pythonTemplate: `def two_pointers_template(nums: list[int], target: int) -> list[int]:
    left, right = 0, len(nums) - 1
    while left < right:
        curr = nums[left] + nums[right]
        if curr == target:
            return [left, right]
        if curr < target:
            left += 1
        else:
            right -= 1
    return []

def detect_cycle_start(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            slow = head
            while slow is not fast:
                slow, fast = slow.next, fast.next
            return slow
    return None`,
    csharpTemplate: `public int[] TwoPointersTemplate(int[] nums, int target)
{
    int left = 0, right = nums.Length - 1;
    while (left < right)
    {
        int curr = nums[left] + nums[right];
        if (curr == target) return [left, right];
        if (curr < target) left++;
        else right--;
    }
    return [];
}

public ListNode? DetectCycleStart(ListNode? head)
{
    ListNode? slow = head, fast = head;
    while (fast?.next is not null)
    {
        slow = slow!.next;
        fast = fast.next.next;
        if (slow == fast)
        {
            slow = head;
            while (slow != fast) { slow = slow!.next; fast = fast!.next; }
            return slow;
        }
    }
    return null;
}`,
    youtubeTitle: 'Two Pointers & Fast/Slow Pointers Deep Guide',
    youtubeChannel: 'NeetCode / Striver',
    youtubeUrl: yt('NeetCode two pointers pattern explained'),
    problems: [
      {
        id: 'lc-valid-palindrome',
        title: 'Valid Palindrome',
        difficulty: 'Easy',
        leetcodeUrl: lc('valid-palindrome'),
        videoUrl: yt('NeetCode Valid Palindrome'),
        videoChannel: 'NeetCode',
        keyTrick: 'Skip non-alphanumeric chars inline with L/R converging pointers.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
        topics: ['Strings'],
      },
      {
        id: 'lc-3sum',
        title: '3Sum',
        difficulty: 'Medium',
        leetcodeUrl: lc('3sum'),
        videoUrl: yt('NeetCode 3Sum'),
        videoChannel: 'NeetCode',
        keyTrick: 'Sort + fix i + two-sum L/R; skip duplicate values at i and L.',
        timeComplexity: 'O(n²)',
        spaceComplexity: 'O(1) aux',
        topics: ['Arrays'],
      },
      {
        id: 'lc-container-water',
        title: 'Container With Most Water',
        difficulty: 'Medium',
        leetcodeUrl: lc('container-with-most-water'),
        videoUrl: yt('NeetCode Container With Most Water'),
        videoChannel: 'NeetCode',
        keyTrick: 'Always advance the shorter wall — moving the taller wall can only reduce area.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
        topics: ['Arrays'],
      },
      {
        id: 'lc-ll-cycle-2',
        title: 'Linked List Cycle II',
        difficulty: 'Medium',
        leetcodeUrl: lc('linked-list-cycle-ii'),
        videoUrl: yt('Striver Linked List Cycle II Floyd'),
        videoChannel: 'Striver',
        keyTrick: 'After slow==fast, reset slow=head and step both by 1 to meet at cycle entry.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
        topics: ['Linked Lists'],
      },
      {
        id: 'lc-trap-rain-water',
        title: 'Trapping Rain Water',
        difficulty: 'Hard',
        leetcodeUrl: lc('trapping-rain-water'),
        videoUrl: yt('NeetCode Trapping Rain Water'),
        videoChannel: 'NeetCode',
        keyTrick: 'Track leftMax & rightMax; process the smaller max side first for O(1) space.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
        topics: ['Arrays'],
      },
    ],
  },
  {
    id: 'p2-sliding-window',
    number: 2,
    title: 'Pattern 2: Sliding Window (Fixed & Variable)',
    shortTitle: 'Sliding Window',
    tagline: 'Maintain a dynamic contiguous subarray/substring invariant in linear time by expanding R and shrinking L.',
    topics: ['Arrays', 'Strings'],
    whenToRecognize: [
      'Contiguous subarray or substring',
      'Longest / shortest / max sum / distinct count',
      'Window of fixed size k or variable constraint',
      'Anagram or minimum covering window',
    ],
    complexityNote: 'O(n) Time (each index enters and exits window at most once)',
    dryRunCaption: 'Expand R to satisfy/explore; shrink L whenever the window invariant is violated or can be tightened.',
    dryRunMermaid: `flowchart LR
  A["s='abcabcbb' | [a] L=0,R=0 len=1"] --> B["[ab] -> [abc] len=3 (MAX)"]
  B --> C["R sees 'a' dup -> shrink L past old 'a' -> [bca]"]
  C --> D["Continue until R=end -> Answer: 3"]`,
    pythonTemplate: `def sliding_window_variable(s: str) -> int:
    seen: dict[str, int] = {}
    left = best = 0
    for right, ch in enumerate(s):
        if ch in seen and seen[ch] >= left:
            left = seen[ch] + 1
        seen[ch] = right
        best = max(best, right - left + 1)
    return best`,
    csharpTemplate: `public int LengthOfLongestSubstring(string s)
{
    var lastSeen = new Dictionary<char, int>();
    int left = 0, best = 0;
    for (int right = 0; right < s.Length; right++)
    {
        char ch = s[right];
        if (lastSeen.TryGetValue(ch, out int prev) && prev >= left)
            left = prev + 1;
        lastSeen[ch] = right;
        best = Math.Max(best, right - left + 1);
    }
    return best;
}`,
    youtubeTitle: 'Sliding Window Complete Pattern (Fixed + Variable)',
    youtubeChannel: 'Aditya Verma / NeetCode',
    youtubeUrl: yt('Aditya Verma sliding window playlist'),
    problems: [
      {
        id: 'lc-buy-sell-stock',
        title: 'Best Time to Buy and Sell Stock',
        difficulty: 'Easy',
        leetcodeUrl: lc('best-time-to-buy-and-sell-stock'),
        videoUrl: yt('NeetCode Best Time to Buy and Sell Stock'),
        videoChannel: 'NeetCode',
        keyTrick: 'Track running minPrice (left) and maximize price - minPrice.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
        topics: ['Arrays'],
      },
      {
        id: 'lc-longest-substr',
        title: 'Longest Substring Without Repeating Characters',
        difficulty: 'Medium',
        leetcodeUrl: lc('longest-substring-without-repeating-characters'),
        videoUrl: yt('NeetCode Longest Substring Without Repeating Characters'),
        videoChannel: 'NeetCode',
        keyTrick: 'Jump left directly to lastSeen[ch] + 1 only if prev >= left.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(min(n, alphabet))',
        topics: ['Strings'],
      },
      {
        id: 'lc-fruit-baskets',
        title: 'Fruit Into Baskets',
        difficulty: 'Medium',
        leetcodeUrl: lc('fruit-into-baskets'),
        videoUrl: yt('NeetCode Fruit Into Baskets'),
        videoChannel: 'NeetCode',
        keyTrick: 'Longest subarray with at most 2 distinct values via frequency map.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
        topics: ['Arrays'],
      },
      {
        id: 'lc-min-window-substr',
        title: 'Minimum Window Substring',
        difficulty: 'Hard',
        leetcodeUrl: lc('minimum-window-substring'),
        videoUrl: yt('NeetCode Minimum Window Substring'),
        videoChannel: 'NeetCode',
        keyTrick: 'Maintain `have == need` counter across target char frequencies; shrink aggressively.',
        timeComplexity: 'O(n + m)',
        spaceComplexity: 'O(m)',
        topics: ['Strings'],
      },
    ],
  },
  {
    id: 'p3-binary-search',
    number: 3,
    title: 'Pattern 3: Binary Search on Answers',
    shortTitle: 'Binary Search',
    tagline: 'Apply monotonic feasibility checks `canFinish(mid)` over an answer range whenever sortedness or monotonicity exists.',
    topics: ['Arrays'],
    whenToRecognize: [
      'Sorted or rotated sorted array',
      '"Minimize the maximum" or "Maximize the minimum"',
      'Find smallest rate/capacity that satisfies a deadline',
      'O(log n) or O(log(min(m, n))) requirement',
    ],
    complexityNote: 'O(n log R) Time · O(1) Space (R = search space range)',
    dryRunCaption: 'Predicate F, F, F, T, T, T guarantees the first True is the optimal minimum feasible answer.',
    dryRunMermaid: `flowchart LR
  R["Search Range [1 .. maxPile]"] --> M["mid = lo + (hi - lo) // 2"]
  M --> C{"canFinish(mid) == True?"}
  C -->|Yes| Left["Save mid & shrink hi = mid"]
  C -->|No| Right["Too slow -> lo = mid + 1"]
  Left --> Done["Converge lo == hi -> Min Speed"]`,
    pythonTemplate: `def binary_search_min_answer(lo: int, hi: int, feasible) -> int:
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if feasible(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo`,
    csharpTemplate: `public int BinarySearchMinAnswer(int lo, int hi, Func<int, bool> feasible)
{
    while (lo < hi)
    {
        int mid = lo + (hi - lo) / 2;
        if (feasible(mid)) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}`,
    youtubeTitle: 'Binary Search on Answers Masterclass',
    youtubeChannel: 'Striver (takeUforward)',
    youtubeUrl: yt('Striver binary search on answers Koko'),
    problems: [
      {
        id: 'lc-rotated-array',
        title: 'Search in Rotated Sorted Array',
        difficulty: 'Medium',
        leetcodeUrl: lc('search-in-rotated-sorted-array'),
        videoUrl: yt('NeetCode Search in Rotated Sorted Array'),
        videoChannel: 'NeetCode',
        keyTrick: 'At every mid, at least one half [lo..mid] or [mid..hi] is strictly sorted.',
        timeComplexity: 'O(log n)',
        spaceComplexity: 'O(1)',
        topics: ['Arrays'],
      },
      {
        id: 'lc-koko-bananas',
        title: 'Koko Eating Bananas',
        difficulty: 'Medium',
        leetcodeUrl: lc('koko-eating-bananas'),
        videoUrl: yt('NeetCode Koko Eating Bananas'),
        videoChannel: 'NeetCode',
        keyTrick: 'Search speed k in [1, max(piles)]; check ceil(p/k) sum <= h.',
        timeComplexity: 'O(n log M)',
        spaceComplexity: 'O(1)',
        topics: ['Arrays'],
      },
      {
        id: 'lc-ship-packages',
        title: 'Capacity To Ship Packages Within D Days',
        difficulty: 'Medium',
        leetcodeUrl: lc('capacity-to-ship-packages-within-d-days'),
        videoUrl: yt('NeetCode Capacity To Ship Packages'),
        videoChannel: 'NeetCode',
        keyTrick: 'Bounds: lo = max(weights), hi = sum(weights); greedy day packing check.',
        timeComplexity: 'O(n log(sum))',
        spaceComplexity: 'O(1)',
        topics: ['Arrays'],
      },
      {
        id: 'lc-median-two-arrays',
        title: 'Median of Two Sorted Arrays',
        difficulty: 'Hard',
        leetcodeUrl: lc('median-of-two-sorted-arrays'),
        videoUrl: yt('NeetCode Median of Two Sorted Arrays'),
        videoChannel: 'NeetCode',
        keyTrick: 'Binary search partition index on the shorter array so leftMax <= rightMin.',
        timeComplexity: 'O(log min(m, n))',
        spaceComplexity: 'O(1)',
        topics: ['Arrays'],
      },
    ],
  },
  {
    id: 'p4-monotonic-stack',
    number: 4,
    title: 'Pattern 4: Monotonic Stack & Queue',
    shortTitle: 'Monotonic Stack',
    tagline: 'Keep elements sorted inside a stack/deque so Next Greater/Smaller queries resolve in amortized O(n).',
    topics: ['Arrays', 'Strings'],
    whenToRecognize: [
      'Next greater / previous smaller element',
      'Matching brackets / nested expression parsing',
      'Histogram max rectangle / rainwater / daily waits',
      'Sliding window maximum (monotonic deque)',
    ],
    complexityNote: 'Amortized O(n) Time · O(n) Space (every index pushed & popped once)',
    dryRunCaption: 'Pop indices while current temperature beats stack top, recording wait distance (i - prevIdx).',
    dryRunMermaid: `flowchart LR
  D0["i=0 (73): push 0 -> [0]"] --> D1["i=1 (74>73): pop 0 (ans[0]=1), push 1"]
  D1 --> D2["i=2 (75>74): pop 1 (ans[1]=1), push 2"]
  D2 --> D3["i=3 (71<75): push 3 -> [2, 3]"]`,
    pythonTemplate: `def next_greater_distance(temps: list[int]) -> list[int]:
    ans = [0] * len(temps)
    stack: list[int] = []  # Monotonic decreasing indices
    for i, t in enumerate(temps):
        while stack and temps[stack[-1]] < t:
            prev = stack.pop()
            ans[prev] = i - prev
        stack.append(i)
    return ans`,
    csharpTemplate: `public int[] DailyTemperatures(int[] temps)
{
    var ans = new int[temps.Length];
    var stack = new Stack<int>();
    for (int i = 0; i < temps.Length; i++)
    {
        while (stack.Count > 0 && temps[stack.Peek()] < temps[i])
        {
            int prev = stack.Pop();
            ans[prev] = i - prev;
        }
        stack.Push(i);
    }
    return ans;
}`,
    youtubeTitle: 'Monotonic Stack Pattern Explained',
    youtubeChannel: 'NeetCode / Striver',
    youtubeUrl: yt('Striver monotonic stack next greater element'),
    problems: [
      {
        id: 'lc-valid-paren',
        title: 'Valid Parentheses',
        difficulty: 'Easy',
        leetcodeUrl: lc('valid-parentheses'),
        videoUrl: yt('NeetCode Valid Parentheses'),
        videoChannel: 'NeetCode',
        keyTrick: 'Push opening brackets (or expected closing char) and validate pop match.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
        topics: ['Strings'],
      },
      {
        id: 'lc-daily-temps',
        title: 'Daily Temperatures',
        difficulty: 'Medium',
        leetcodeUrl: lc('daily-temperatures'),
        videoUrl: yt('NeetCode Daily Temperatures'),
        videoChannel: 'NeetCode',
        keyTrick: 'Decreasing stack of indices; wait days = currentIndex - poppedIndex.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
        topics: ['Arrays'],
      },
      {
        id: 'lc-next-greater-1',
        title: 'Next Greater Element I',
        difficulty: 'Easy',
        leetcodeUrl: lc('next-greater-element-i'),
        videoUrl: yt('NeetCode Next Greater Element I'),
        videoChannel: 'NeetCode',
        keyTrick: 'Precompute next-greater map over nums2 with a monotonic decreasing stack.',
        timeComplexity: 'O(n + m)',
        spaceComplexity: 'O(n)',
        topics: ['Arrays'],
      },
      {
        id: 'lc-largest-rect',
        title: 'Largest Rectangle in Histogram',
        difficulty: 'Hard',
        leetcodeUrl: lc('largest-rectangle-in-histogram'),
        videoUrl: yt('NeetCode Largest Rectangle in Histogram'),
        videoChannel: 'NeetCode',
        keyTrick: 'Increasing stack stores `(startIdx, height)`; pop computes area when a shorter bar arrives.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
        topics: ['Arrays'],
      },
    ],
  },
  {
    id: 'p5-prefix-hashing',
    number: 5,
    title: 'Pattern 5: Prefix Sum & Hashing',
    shortTitle: 'Prefix & Hashing',
    tagline: 'Convert subarray-sum queries into O(1) difference lookups `prefix[j] - prefix[i] == k` using hash maps.',
    topics: ['Arrays', 'Strings'],
    whenToRecognize: [
      'Subarray sum equals K (especially with negative numbers!)',
      'Equal count of 0s and 1s (map 0 -> -1)',
      'Multiple range sum queries',
      'O(n) complement lookup instead of O(n²)',
    ],
    complexityNote: 'O(n) Time · O(n) Space (handles negative numbers where Sliding Window fails!)',
    dryRunCaption: 'Remember to seed freq={0:1} so subarrays starting at index 0 are counted accurately.',
    dryRunMermaid: `flowchart LR
  Init["map={0:1}, sum=0, k=3"] --> P1["x=1 -> sum=1, need -2(0), map[1]=1"]
  P1 --> P2["x=2 -> sum=3, need 0(1 hit!), ans+=1, map[3]=1"]
  P2 --> P3["x=3 -> sum=6, need 3(1 hit!), ans+=1 -> Total: 2"]`,
    pythonTemplate: `def subarray_sum_equals_k(nums: list[int], k: int) -> int:
    count = {0: 1}
    prefix = ans = 0
    for x in nums:
        prefix += x
        ans += count.get(prefix - k, 0)
        count[prefix] = count.get(prefix, 0) + 1
    return ans`,
    csharpTemplate: `public int SubarraySum(int[] nums, int k)
{
    var count = new Dictionary<int, int> { [0] = 1 };
    int prefix = 0, ans = 0;
    foreach (int x in nums)
    {
        prefix += x;
        if (count.TryGetValue(prefix - k, out int hits)) ans += hits;
        count[prefix] = count.GetValueOrDefault(prefix) + 1;
    }
    return ans;
}`,
    youtubeTitle: 'Prefix Sum + HashMap Pattern',
    youtubeChannel: 'Striver / NeetCode',
    youtubeUrl: yt('NeetCode Subarray Sum Equals K prefix sum'),
    problems: [
      {
        id: 'lc-two-sum',
        title: 'Two Sum',
        difficulty: 'Easy',
        leetcodeUrl: lc('two-sum'),
        videoUrl: yt('NeetCode Two Sum'),
        videoChannel: 'NeetCode',
        keyTrick: 'Store value -> index; check `target - num` before inserting current.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
        topics: ['Arrays'],
      },
      {
        id: 'lc-subarray-sum-k',
        title: 'Subarray Sum Equals K',
        difficulty: 'Medium',
        leetcodeUrl: lc('subarray-sum-equals-k'),
        videoUrl: yt('NeetCode Subarray Sum Equals K'),
        videoChannel: 'NeetCode',
        keyTrick: 'Seed `{0: 1}`; count occurrences of `prefix - k` (works with negatives!).',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
        topics: ['Arrays'],
      },
      {
        id: 'lc-contiguous-array',
        title: 'Contiguous Array',
        difficulty: 'Medium',
        leetcodeUrl: lc('contiguous-array'),
        videoUrl: yt('NeetCode Contiguous Array'),
        videoChannel: 'NeetCode',
        keyTrick: 'Treat 0 as -1 and store FIRST index of each balance sum to maximize span.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
        topics: ['Arrays'],
      },
      {
        id: 'lc-product-except-self',
        title: 'Product of Array Except Self',
        difficulty: 'Medium',
        leetcodeUrl: lc('product-of-array-except-self'),
        videoUrl: yt('NeetCode Product of Array Except Self'),
        videoChannel: 'NeetCode',
        keyTrick: 'Two passes: prefix products left-to-right, multiply suffix products right-to-left.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1) aux',
        topics: ['Arrays'],
      },
    ],
  },
  {
    id: 'p6-trees',
    number: 6,
    title: 'Pattern 6: Trees (DFS, BFS Level Order & LCA)',
    shortTitle: 'Trees (DFS/BFS)',
    tagline: 'Master recursive post-order returns (height/diameter/LCA) and iterative queue-snapshot BFS level traversal.',
    topics: ['Trees'],
    whenToRecognize: [
      'Binary tree height, depth, balance, or diameter',
      'Level-by-level / zigzag / right-side view',
      'Lowest Common Ancestor (LCA)',
      'Tree serialization or path sum',
    ],
    complexityNote: 'O(n) Time · O(h) DFS stack / O(w) BFS queue space',
    dryRunCaption: 'LCA returns non-null up the call stack: if BOTH left & right return non-null, current node is the split point.',
    dryRunMermaid: `flowchart TD
  R["Root (3)"] --> L["5 (Found p=5!)"]
  R --> RG["1 (Found q=1!)"]
  L -.->|"Returns 5"| R
  RG -.->|"Returns 1"| R
  R -->|"Both non-null -> LCA = 3"| ANS["Return 3"]`,
    pythonTemplate: `def lowest_common_ancestor(root, p, q):
    if not root or root == p or root == q:
        return root
    left = lowest_common_ancestor(root.left, p, q)
    right = lowest_common_ancestor(root.right, p, q)
    if left and right:
        return root
    return left or right`,
    csharpTemplate: `public TreeNode? LowestCommonAncestor(TreeNode? root, TreeNode p, TreeNode q)
{
    if (root is null || root == p || root == q) return root;
    var left = LowestCommonAncestor(root.left, p, q);
    var right = LowestCommonAncestor(root.right, p, q);
    if (left is not null && right is not null) return root;
    return left ?? right;
}`,
    youtubeTitle: 'Binary Trees DFS / BFS / LCA Complete Guide',
    youtubeChannel: 'Striver (takeUforward)',
    youtubeUrl: yt('Striver binary tree LCA diameter traversal'),
    problems: [
      {
        id: 'lc-invert-tree',
        title: 'Invert Binary Tree',
        difficulty: 'Easy',
        leetcodeUrl: lc('invert-binary-tree'),
        videoUrl: yt('NeetCode Invert Binary Tree'),
        videoChannel: 'NeetCode',
        keyTrick: 'Swap left and right pointers recursively (or iteratively with queue).',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(h)',
        topics: ['Trees'],
      },
      {
        id: 'lc-level-order',
        title: 'Binary Tree Level Order Traversal',
        difficulty: 'Medium',
        leetcodeUrl: lc('binary-tree-level-order-traversal'),
        videoUrl: yt('NeetCode Binary Tree Level Order Traversal'),
        videoChannel: 'NeetCode',
        keyTrick: 'Snapshot `levelSize = queue.Count` at start of each while iteration.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
        topics: ['Trees'],
      },
      {
        id: 'lc-lca',
        title: 'Lowest Common Ancestor of a Binary Tree',
        difficulty: 'Medium',
        leetcodeUrl: lc('lowest-common-ancestor-of-a-binary-tree'),
        videoUrl: yt('NeetCode Lowest Common Ancestor Binary Tree'),
        videoChannel: 'NeetCode',
        keyTrick: 'Post-order bubble up: split node where both subtrees return non-null.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(h)',
        topics: ['Trees'],
      },
      {
        id: 'lc-diameter',
        title: 'Diameter of Binary Tree',
        difficulty: 'Easy',
        leetcodeUrl: lc('diameter-of-binary-tree'),
        videoUrl: yt('NeetCode Diameter of Binary Tree'),
        videoChannel: 'NeetCode',
        keyTrick: 'Update global max with `leftH + rightH`, return `1 + max(leftH, rightH)`.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(h)',
        topics: ['Trees'],
      },
      {
        id: 'lc-serialize-tree',
        title: 'Serialize and Deserialize Binary Tree',
        difficulty: 'Hard',
        leetcodeUrl: lc('serialize-and-deserialize-binary-tree'),
        videoUrl: yt('NeetCode Serialize and Deserialize Binary Tree'),
        videoChannel: 'NeetCode',
        keyTrick: 'Pre-order DFS emitting `"N"` null markers reconstructs uniquely in one pass.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
        topics: ['Trees', 'Strings'],
      },
    ],
  },
  {
    id: 'p7-graphs',
    number: 7,
    title: 'Pattern 7: Graphs (BFS, DFS, Topological Sort & Dijkstra)',
    shortTitle: 'Graphs & Shortest Path',
    tagline: 'Grid flood-fill, multi-source BFS, Kahn’s in-degree topological ordering for DAGs, and min-heap Dijkstra.',
    topics: ['Graphs'],
    whenToRecognize: [
      '2D matrix connected islands / shortest steps',
      'Task dependencies / cycle detection in directed graph',
      'Shortest path in weighted graph (non-negative weights -> Dijkstra)',
      'Word transformation step ladders',
    ],
    complexityNote: 'BFS/DFS/Topo: O(V + E) · Dijkstra: O((V + E) log V)',
    dryRunCaption: 'Kahn’s Topological Sort queues indegree-0 nodes; if visited < V, a cycle blocks ordering.',
    dryRunMermaid: `flowchart LR
  C0["Course 0 (indeg=0)"] --> C1["Course 1 (indeg=1 -> 0)"]
  C0 --> C2["Course 2 (indeg=1 -> 0)"]
  C1 --> C3["Course 3 (indeg=2 -> 0)"]
  C2 --> C3`,
    pythonTemplate: `from collections import deque
import heapq

def topo_sort_kahn(n: int, edges: list[tuple[int, int]]) -> list[int]:
    adj = [[] for _ in range(n)]
    indeg = [0] * n
    for u, v in edges:  # u -> v
        adj[u].append(v)
        indeg[v] += 1
    q = deque(i for i in range(n) if indeg[i] == 0)
    order = []
    while q:
        node = q.popleft()
        order.append(node)
        for nxt in adj[node]:
            indeg[nxt] -= 1
            if indeg[nxt] == 0:
                q.append(nxt)
    return order if len(order) == n else []

def dijkstra(n: int, adj, src: int) -> list[int]:
    dist = [float('inf')] * n
    dist[src] = 0
    pq = [(0, src)]
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist[u]:
            continue
        for v, w in adj[u]:
            if d + w < dist[v]:
                dist[v] = d + w
                heapq.heappush(pq, (dist[v], v))
    return dist`,
    csharpTemplate: `public int[] TopoSortKahn(int n, int[][] edges)
{
    var adj = Enumerable.Range(0, n).Select(_ => new List<int>()).ToArray();
    var indeg = new int[n];
    foreach (var e in edges) { adj[e[0]].Add(e[1]); indeg[e[1]]++; }

    var q = new Queue<int>(Enumerable.Range(0, n).Where(i => indeg[i] == 0));
    var order = new List<int>();
    while (q.Count > 0)
    {
        int u = q.Dequeue();
        order.Add(u);
        foreach (int v in adj[u])
            if (--indeg[v] == 0) q.Enqueue(v);
    }
    return order.Count == n ? order.ToArray() : [];
}

public int[] Dijkstra(int n, List<(int v, int w)>[] adj, int src)
{
    var dist = Enumerable.Repeat(int.MaxValue, n).ToArray();
    dist[src] = 0;
    var pq = new PriorityQueue<int, int>();
    pq.Enqueue(src, 0);
    while (pq.TryDequeue(out int u, out int d))
    {
        if (d > dist[u]) continue;
        foreach (var (v, w) in adj[u])
            if (d + w < dist[v]) { dist[v] = d + w; pq.Enqueue(v, dist[v]); }
    }
    return dist;
}`,
    youtubeTitle: 'Graphs Complete Pattern: BFS, Topo Sort & Dijkstra',
    youtubeChannel: 'Striver (takeUforward)',
    youtubeUrl: yt('Striver graph series topological sort dijkstra'),
    problems: [
      {
        id: 'lc-num-islands',
        title: 'Number of Islands',
        difficulty: 'Medium',
        leetcodeUrl: lc('number-of-islands'),
        videoUrl: yt('NeetCode Number of Islands'),
        videoChannel: 'NeetCode',
        keyTrick: 'Sink visited land (`"1" -> "0"`) via DFS/BFS to avoid separate visited matrix.',
        timeComplexity: 'O(m·n)',
        spaceComplexity: 'O(m·n)',
        topics: ['Graphs', 'Arrays'],
      },
      {
        id: 'lc-rotting-oranges',
        title: 'Rotting Oranges',
        difficulty: 'Medium',
        leetcodeUrl: lc('rotting-oranges'),
        videoUrl: yt('NeetCode Rotting Oranges'),
        videoChannel: 'NeetCode',
        keyTrick: 'Multi-source BFS seeding ALL initially rotten cells simultaneously.',
        timeComplexity: 'O(m·n)',
        spaceComplexity: 'O(m·n)',
        topics: ['Graphs', 'Arrays'],
      },
      {
        id: 'lc-course-schedule-2',
        title: 'Course Schedule I & II',
        difficulty: 'Medium',
        leetcodeUrl: lc('course-schedule-ii'),
        videoUrl: yt('NeetCode Course Schedule II'),
        videoChannel: 'NeetCode',
        keyTrick: 'Kahn’s BFS in-degree or 3-color DFS cycle detection.',
        timeComplexity: 'O(V + E)',
        spaceComplexity: 'O(V + E)',
        topics: ['Graphs'],
      },
      {
        id: 'lc-network-delay',
        title: 'Network Delay Time',
        difficulty: 'Medium',
        leetcodeUrl: lc('network-delay-time'),
        videoUrl: yt('NeetCode Network Delay Time'),
        videoChannel: 'NeetCode',
        keyTrick: 'Classic Dijkstra with min-heap; skip stale heap entries where `d > dist[u]`.',
        timeComplexity: 'O(E log V)',
        spaceComplexity: 'O(V + E)',
        topics: ['Graphs', 'Heaps'],
      },
      {
        id: 'lc-word-ladder',
        title: 'Word Ladder',
        difficulty: 'Hard',
        leetcodeUrl: lc('word-ladder'),
        videoUrl: yt('NeetCode Word Ladder'),
        videoChannel: 'NeetCode',
        keyTrick: 'Group wildcard patterns (`h*t -> [hot, hit]`) for fast unweighted BFS edges.',
        timeComplexity: 'O(N · L²)',
        spaceComplexity: 'O(N · L²)',
        topics: ['Graphs', 'Strings'],
      },
    ],
  },
  {
    id: 'p8-heaps',
    number: 8,
    title: 'Pattern 8: Heaps / Top-K Elements & Two Heaps',
    shortTitle: 'Heaps & Top-K',
    tagline: 'Keep a bounded min-heap of size K for top-K queries, merge K sorted streams, or balance two heaps for live medians.',
    topics: ['Heaps', 'Arrays', 'Linked Lists'],
    whenToRecognize: [
      'Kth largest / smallest or Top-K frequent',
      'Merge K sorted lists or arrays',
      'Running median from a data stream (Two Heaps)',
      'Task scheduling / greedy min-cost pairing',
    ],
    complexityNote: 'O(n log k) Time · O(k) Space (beats O(n log n) full sort when k << n)',
    dryRunCaption: 'Two-Heap Median keeps smaller half in Max-Heap and larger half in Min-Heap with sizes balanced within ±1.',
    dryRunMermaid: `flowchart LR
  MaxH["Max-Heap (Small Half): [1, 2, 3] top=3"] --- Mid["Median = 3 (odd) or (3+5)/2 (even)"]
  Mid --- MinH["Min-Heap (Large Half): [5, 8] top=5"]`,
    pythonTemplate: `import heapq

def top_k_largest(nums: list[int], k: int) -> list[int]:
    min_heap: list[int] = []
    for x in nums:
        heapq.heappush(min_heap, x)
        if len(min_heap) > k:
            heapq.heappop(min_heap)
    return min_heap`,
    csharpTemplate: `public int FindKthLargest(int[] nums, int k)
{
    var minHeap = new PriorityQueue<int, int>();
    foreach (int x in nums)
    {
        minHeap.Enqueue(x, x);
        if (minHeap.Count > k) minHeap.Dequeue();
    }
    return minHeap.Peek();
}`,
    youtubeTitle: 'Heap / Priority Queue & Two Heaps Pattern',
    youtubeChannel: 'NeetCode',
    youtubeUrl: yt('NeetCode Find Median from Data Stream two heaps'),
    problems: [
      {
        id: 'lc-kth-largest',
        title: 'Kth Largest Element in an Array',
        difficulty: 'Medium',
        leetcodeUrl: lc('kth-largest-element-in-an-array'),
        videoUrl: yt('NeetCode Kth Largest Element'),
        videoChannel: 'NeetCode',
        keyTrick: 'Bounded min-heap of size k (or Quickselect average O(n)).',
        timeComplexity: 'O(n log k)',
        spaceComplexity: 'O(k)',
        topics: ['Heaps', 'Arrays'],
      },
      {
        id: 'lc-top-k-freq',
        title: 'Top K Frequent Elements',
        difficulty: 'Medium',
        leetcodeUrl: lc('top-k-frequent-elements'),
        videoUrl: yt('NeetCode Top K Frequent Elements'),
        videoChannel: 'NeetCode',
        keyTrick: 'Bucket sort by frequency achieves O(n) time; min-heap is O(n log k).',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
        topics: ['Heaps', 'Arrays'],
      },
      {
        id: 'lc-merge-k-lists',
        title: 'Merge K Sorted Lists',
        difficulty: 'Hard',
        leetcodeUrl: lc('merge-k-sorted-lists'),
        videoUrl: yt('NeetCode Merge K Sorted Lists'),
        videoChannel: 'NeetCode',
        keyTrick: 'Seed min-heap with list heads; pop min and push its `.next` (or divide & conquer).',
        timeComplexity: 'O(N log k)',
        spaceComplexity: 'O(k)',
        topics: ['Heaps', 'Linked Lists'],
      },
      {
        id: 'lc-median-stream',
        title: 'Find Median from Data Stream',
        difficulty: 'Hard',
        leetcodeUrl: lc('find-median-from-data-stream'),
        videoUrl: yt('NeetCode Find Median from Data Stream'),
        videoChannel: 'NeetCode',
        keyTrick: 'Max-heap (left) + Min-heap (right); rebalance so `len(left) - len(right) in {0, 1}`.',
        timeComplexity: 'O(log n) add, O(1) find',
        spaceComplexity: 'O(n)',
        topics: ['Heaps'],
      },
    ],
  },
  {
    id: 'p9-backtracking',
    number: 9,
    title: 'Pattern 9: Backtracking & Recursion',
    shortTitle: 'Backtracking',
    tagline: 'Explore decision trees systematically with Choose → Explore → Unchoose and aggressive branch pruning.',
    topics: ['Arrays', 'Strings'],
    whenToRecognize: [
      '"Generate ALL" subsets, permutations, or combinations',
      'Constraint satisfaction (N-Queens, Sudoku)',
      '2D board word path search without reusing cells',
      'Small input constraint (n <= 20)',
    ],
    complexityNote: 'Exponential O(2ⁿ) / O(n!) — prune invalid branches early!',
    dryRunCaption: 'Every node appends a choice, recurses deeper, then pops the choice cleanly on return.',
    dryRunMermaid: `flowchart TD
  Root["[]"] --> A["Include 1 -> [1]"]
  Root --> B["Skip 1 -> []"]
  A --> C["[1, 2]"]
  A --> D["[1]"]
  B --> E["[2]"]
  B --> F["[]"]`,
    pythonTemplate: `def subsets(nums: list[int]) -> list[list[int]]:
    res, path = [], []
    def dfs(idx: int):
        if idx == len(nums):
            res.append(path.copy())
            return
        path.append(nums[idx])     # Choose
        dfs(idx + 1)               # Explore
        path.pop()                 # Unchoose
        dfs(idx + 1)               # Skip
    dfs(0)
    return res`,
    csharpTemplate: `public IList<IList<int>> Subsets(int[] nums)
{
    var res = new List<IList<int>>();
    var path = new List<int>();
    void Dfs(int idx)
    {
        if (idx == nums.Length) { res.Add(new List<int>(path)); return; }
        path.Add(nums[idx]);      // Choose
        Dfs(idx + 1);             // Explore
        path.RemoveAt(path.Count - 1); // Unchoose
        Dfs(idx + 1);             // Skip
    }
    Dfs(0);
    return res;
}`,
    youtubeTitle: 'Backtracking Template & Pruning Guide',
    youtubeChannel: 'NeetCode / Striver',
    youtubeUrl: yt('NeetCode backtracking subsets permutations'),
    problems: [
      {
        id: 'lc-subsets',
        title: 'Subsets',
        difficulty: 'Medium',
        leetcodeUrl: lc('subsets'),
        videoUrl: yt('NeetCode Subsets'),
        videoChannel: 'NeetCode',
        keyTrick: 'Binary include/exclude recursion; copy path before storing result.',
        timeComplexity: 'O(n · 2ⁿ)',
        spaceComplexity: 'O(n)',
        topics: ['Arrays'],
      },
      {
        id: 'lc-permutations',
        title: 'Permutations',
        difficulty: 'Medium',
        leetcodeUrl: lc('permutations'),
        videoUrl: yt('NeetCode Permutations'),
        videoChannel: 'NeetCode',
        keyTrick: 'Track `used[]` array (or swap in-place) to pick each unused element.',
        timeComplexity: 'O(n · n!)',
        spaceComplexity: 'O(n)',
        topics: ['Arrays'],
      },
      {
        id: 'lc-comb-sum',
        title: 'Combination Sum',
        difficulty: 'Medium',
        leetcodeUrl: lc('combination-sum'),
        videoUrl: yt('NeetCode Combination Sum'),
        videoChannel: 'NeetCode',
        keyTrick: 'Allow reuse by recursing with same `idx`; prune when `remaining < 0`.',
        timeComplexity: 'O(2^(t/m))',
        spaceComplexity: 'O(t/m)',
        topics: ['Arrays'],
      },
      {
        id: 'lc-word-search',
        title: 'Word Search',
        difficulty: 'Medium',
        leetcodeUrl: lc('word-search'),
        videoUrl: yt('NeetCode Word Search'),
        videoChannel: 'NeetCode',
        keyTrick: 'Temporarily mutate cell to `#` during DFS and restore on backtrack.',
        timeComplexity: 'O(m·n·3^L)',
        spaceComplexity: 'O(L)',
        topics: ['Arrays', 'Strings'],
      },
      {
        id: 'lc-n-queens',
        title: 'N-Queens',
        difficulty: 'Hard',
        leetcodeUrl: lc('n-queens'),
        videoUrl: yt('NeetCode N-Queens'),
        videoChannel: 'NeetCode',
        keyTrick: 'O(1) conflict checks using sets for `col`, `r + c`, and `r - c`.',
        timeComplexity: 'O(n!)',
        spaceComplexity: 'O(n²)',
        topics: ['Arrays'],
      },
    ],
  },
  {
    id: 'p10-dp',
    number: 10,
    title: 'Pattern 10: Dynamic Programming (1D, 2D, Knapsack & LIS)',
    shortTitle: 'Dynamic Programming',
    tagline: 'Spot overlapping subproblems + optimal substructure; transition cleanly from Recursion → Memo → Tabulation → O(1) space.',
    topics: ['Dynamic Programming', 'Arrays', 'Strings'],
    whenToRecognize: [
      'Count total ways / min cost / max profit',
      'Choices depend on earlier steps with overlapping states',
      'Unbounded/0-1 knapsack (coins, subsets, capacity)',
      'Two-string alignment (LCS, Edit Distance)',
    ],
    complexityNote: 'O(states × transition) — often compressible from O(n²) space to O(n)',
    dryRunCaption: 'Bottom-up Coin Change builds optimal sub-amounts from 0 up to target amount.',
    dryRunMermaid: `flowchart LR
  D0["dp[0]=0"] --> D1["dp[1]=1 (c=1)"]
  D1 --> D2["dp[2]=1 (c=2)"]
  D2 --> D3["dp[3]=2 (1+2)"]
  D3 --> D5["dp[5]=1 (c=5)"]`,
    pythonTemplate: `def coin_change(coins: list[int], amount: int) -> int:
    INF = amount + 1
    dp = [INF] * (amount + 1)
    dp[0] = 0
    for a in range(1, amount + 1):
        for c in coins:
            if a >= c:
                dp[a] = min(dp[a], 1 + dp[a - c])
    return dp[amount] if dp[amount] != INF else -1`,
    csharpTemplate: `public int CoinChange(int[] coins, int amount)
{
    int inf = amount + 1;
    var dp = new int[amount + 1];
    Array.Fill(dp, inf);
    dp[0] = 0;
    for (int a = 1; a <= amount; a++)
        foreach (int c in coins)
            if (a >= c) dp[a] = Math.Min(dp[a], 1 + dp[a - c]);
    return dp[amount] == inf ? -1 : dp[amount];
}`,
    youtubeTitle: 'Dynamic Programming Zero-to-Hero Series',
    youtubeChannel: 'Striver / Aditya Verma',
    youtubeUrl: yt('Striver dynamic programming playlist coin change LIS'),
    problems: [
      {
        id: 'lc-climbing-stairs',
        title: 'Climbing Stairs',
        difficulty: 'Easy',
        leetcodeUrl: lc('climbing-stairs'),
        videoUrl: yt('NeetCode Climbing Stairs'),
        videoChannel: 'NeetCode',
        keyTrick: 'Fibonacci recurrence rolled into two scalar vars `prev1`, `prev2`.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
        topics: ['Dynamic Programming'],
      },
      {
        id: 'lc-house-robber',
        title: 'House Robber',
        difficulty: 'Medium',
        leetcodeUrl: lc('house-robber'),
        videoUrl: yt('NeetCode House Robber'),
        videoChannel: 'NeetCode',
        keyTrick: '`curr = max(skip=prev1, take=prev2 + nums[i])`.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
        topics: ['Dynamic Programming', 'Arrays'],
      },
      {
        id: 'lc-coin-change',
        title: 'Coin Change',
        difficulty: 'Medium',
        leetcodeUrl: lc('coin-change'),
        videoUrl: yt('NeetCode Coin Change'),
        videoChannel: 'NeetCode',
        keyTrick: 'Unbounded knapsack: iterate amount 1..target trying every coin.',
        timeComplexity: 'O(amount × coins)',
        spaceComplexity: 'O(amount)',
        topics: ['Dynamic Programming'],
      },
      {
        id: 'lc-lcs',
        title: 'Longest Common Subsequence',
        difficulty: 'Medium',
        leetcodeUrl: lc('longest-common-subsequence'),
        videoUrl: yt('NeetCode Longest Common Subsequence'),
        videoChannel: 'NeetCode',
        keyTrick: 'Match: `1 + dp[i+1][j+1]`; mismatch: `max(dp[i+1][j], dp[i][j+1])`.',
        timeComplexity: 'O(m·n)',
        spaceComplexity: 'O(m·n)',
        topics: ['Dynamic Programming', 'Strings'],
      },
      {
        id: 'lc-lis',
        title: 'Longest Increasing Subsequence',
        difficulty: 'Medium',
        leetcodeUrl: lc('longest-increasing-subsequence'),
        videoUrl: yt('Striver Longest Increasing Subsequence binary search'),
        videoChannel: 'Striver',
        keyTrick: 'Patience sorting tails array + bisect_left achieves O(n log n).',
        timeComplexity: 'O(n log n)',
        spaceComplexity: 'O(n)',
        topics: ['Dynamic Programming', 'Arrays'],
      },
      {
        id: 'lc-edit-distance',
        title: 'Edit Distance',
        difficulty: 'Medium',
        leetcodeUrl: lc('edit-distance'),
        videoUrl: yt('NeetCode Edit Distance'),
        videoChannel: 'NeetCode',
        keyTrick: 'Mismatch takes `1 + min(insert, delete, replace)` from 3 neighbors.',
        timeComplexity: 'O(m·n)',
        spaceComplexity: 'O(m·n)',
        topics: ['Dynamic Programming', 'Strings'],
      },
    ],
  },
  {
    id: 'p11-intervals-greedy',
    number: 11,
    title: 'Pattern 11: Intervals & Greedy',
    shortTitle: 'Intervals & Greedy',
    tagline: 'Sort by start time (merge) or end time (max non-overlapping), then make locally optimal single-pass choices.',
    topics: ['Arrays', 'Heaps'],
    whenToRecognize: [
      'Overlapping meetings / calendar conflicts',
      'Merge / insert intervals',
      'Minimum rooms / removals to avoid overlap',
      'Jump reachability / local optimum yields global',
    ],
    complexityNote: 'O(n log n) Time (sorting dominates) · O(n) Space',
    dryRunCaption: 'Sort by start: if next.start <= last.end, extend last.end = max(last.end, next.end).',
    dryRunMermaid: `flowchart LR
  S["Sorted: [1,3], [2,6], [8,10]"] --> M1["2 <= 3 (Overlap!) -> Merge [1,6]"]
  M1 --> M2["8 > 6 (Disjoint) -> Append [8,10]"]
  M2 --> Out["Result: [[1,6], [8,10]]"]`,
    pythonTemplate: `def merge_intervals(intervals: list[list[int]]) -> list[list[int]]:
    intervals.sort(key=lambda x: x[0])
    merged = [intervals[0]]
    for start, end in intervals[1:]:
        if start <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])
    return merged`,
    csharpTemplate: `public int[][] MergeIntervals(int[][] intervals)
{
    Array.Sort(intervals, (a, b) => a[0].CompareTo(b[0]));
    var merged = new List<int[]> { intervals[0] };
    foreach (var iv in intervals[1..])
    {
        var last = merged[^1];
        if (iv[0] <= last[1]) last[1] = Math.Max(last[1], iv[1]);
        else merged.Add(iv);
    }
    return merged.ToArray();
}`,
    youtubeTitle: 'Intervals & Greedy Algorithms Pattern',
    youtubeChannel: 'NeetCode',
    youtubeUrl: yt('NeetCode merge intervals meeting rooms'),
    problems: [
      {
        id: 'lc-merge-intervals',
        title: 'Merge Intervals',
        difficulty: 'Medium',
        leetcodeUrl: lc('merge-intervals'),
        videoUrl: yt('NeetCode Merge Intervals'),
        videoChannel: 'NeetCode',
        keyTrick: 'Sort by start time; extend previous end when `start <= prevEnd`.',
        timeComplexity: 'O(n log n)',
        spaceComplexity: 'O(n)',
        topics: ['Arrays'],
      },
      {
        id: 'lc-insert-interval',
        title: 'Insert Interval',
        difficulty: 'Medium',
        leetcodeUrl: lc('insert-interval'),
        videoUrl: yt('NeetCode Insert Interval'),
        videoChannel: 'NeetCode',
        keyTrick: 'Three clean loops: strictly before, merge overlapping, strictly after.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
        topics: ['Arrays'],
      },
      {
        id: 'lc-non-overlap',
        title: 'Non-overlapping Intervals',
        difficulty: 'Medium',
        leetcodeUrl: lc('non-overlapping-intervals'),
        videoUrl: yt('NeetCode Non-overlapping Intervals'),
        videoChannel: 'NeetCode',
        keyTrick: 'Greedy: on overlap, ALWAYS drop the interval with the larger end time.',
        timeComplexity: 'O(n log n)',
        spaceComplexity: 'O(1)',
        topics: ['Arrays'],
      },
      {
        id: 'lc-meeting-rooms-2',
        title: 'Meeting Rooms II',
        difficulty: 'Medium',
        leetcodeUrl: lc('meeting-rooms-ii'),
        videoUrl: yt('NeetCode Meeting Rooms II'),
        videoChannel: 'NeetCode',
        keyTrick: 'Sweep-line sorted starts/ends (or min-heap of active end times).',
        timeComplexity: 'O(n log n)',
        spaceComplexity: 'O(n)',
        topics: ['Arrays', 'Heaps'],
      },
      {
        id: 'lc-jump-game',
        title: 'Jump Game',
        difficulty: 'Medium',
        leetcodeUrl: lc('jump-game'),
        videoUrl: yt('NeetCode Jump Game'),
        videoChannel: 'NeetCode',
        keyTrick: 'Work backwards shifting `goal` left whenever `i + nums[i] >= goal`.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
        topics: ['Arrays'],
      },
    ],
  },
  {
    id: 'p12-tries-dsu',
    number: 12,
    title: 'Pattern 12: Tries & Union-Find (DSU)',
    shortTitle: 'Tries & Union-Find',
    tagline: 'Prefix trees accelerate dictionary/board pruning; Disjoint Set Union tracks dynamic connectivity in near-O(1) α(n).',
    topics: ['Tries', 'Graphs', 'Strings'],
    whenToRecognize: [
      'Autocomplete / prefix search across dictionary words',
      'Multi-word search on 2D grid (Trie + Backtracking)',
      'Dynamic connected components / redundant edge cycle',
      'Kruskal’s MST / account email merging',
    ],
    complexityNote: 'Trie: O(L) per word · DSU: O(α(n)) ≈ O(1) amortized with path compression + rank',
    dryRunCaption: 'Union-Find detects a redundant cycle edge the instant find(u) == find(v) BEFORE uniting.',
    dryRunMermaid: `flowchart LR
  E1["Edge (1,2): find(1)!=find(2) -> Union"] --> E2["Edge (1,3): find(1)!=find(3) -> Union"]
  E2 --> E3["Edge (2,3): find(2)==find(3) -> CYCLE DETECTED!"]`,
    pythonTemplate: `class UnionFind:
    def __init__(self, n: int):
        self.parent = list(range(n))
        self.rank = [0] * n

    def find(self, x: int) -> int:
        if self.parent[x] != x:
            self.parent[x] = self.find(self.parent[x])  # Path compression
        return self.parent[x]

    def union(self, a: int, b: int) -> bool:
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return False  # Already connected (cycle!)
        if self.rank[ra] < self.rank[rb]:
            ra, rb = rb, ra
        self.parent[rb] = ra
        if self.rank[ra] == self.rank[rb]:
            self.rank[ra] += 1
        return True`,
    csharpTemplate: `public sealed class UnionFind
{
    private readonly int[] _parent, _rank;
    public UnionFind(int n)
    {
        _parent = Enumerable.Range(0, n).ToArray();
        _rank = new int[n];
    }
    public int Find(int x)
        => _parent[x] == x ? x : _parent[x] = Find(_parent[x]);

    public bool Union(int a, int b)
    {
        int ra = Find(a), rb = Find(b);
        if (ra == rb) return false; // Cycle!
        if (_rank[ra] < _rank[rb]) (ra, rb) = (rb, ra);
        _parent[rb] = ra;
        if (_rank[ra] == _rank[rb]) _rank[ra]++;
        return true;
    }
}`,
    youtubeTitle: 'Trie & Disjoint Set Union (Union-Find) Explained',
    youtubeChannel: 'Striver / NeetCode',
    youtubeUrl: yt('Striver disjoint set union find path compression'),
    problems: [
      {
        id: 'lc-impl-trie',
        title: 'Implement Trie (Prefix Tree)',
        difficulty: 'Medium',
        leetcodeUrl: lc('implement-trie-prefix-tree'),
        videoUrl: yt('NeetCode Implement Trie'),
        videoChannel: 'NeetCode',
        keyTrick: 'Node has `children` map/array[26] + `isEnd` boolean flag.',
        timeComplexity: 'O(L)',
        spaceComplexity: 'O(total chars)',
        topics: ['Tries', 'Strings'],
      },
      {
        id: 'lc-word-search-2',
        title: 'Word Search II',
        difficulty: 'Hard',
        leetcodeUrl: lc('word-search-ii'),
        videoUrl: yt('NeetCode Word Search II'),
        videoChannel: 'NeetCode',
        keyTrick: 'Build Trie from dictionary; prune DFS immediately when prefix missing & remove found words.',
        timeComplexity: 'O(m·n·4·3^(L-1))',
        spaceComplexity: 'O(total chars)',
        topics: ['Tries', 'Graphs', 'Strings'],
      },
      {
        id: 'lc-connected-components',
        title: 'Number of Connected Components in an Undirected Graph',
        difficulty: 'Medium',
        leetcodeUrl: lc('number-of-connected-components-in-an-undirected-graph'),
        videoUrl: yt('NeetCode Number of Connected Components'),
        videoChannel: 'NeetCode',
        keyTrick: 'Start count = n; decrement count each time `union(u, v)` merges two sets.',
        timeComplexity: 'O(V + E·α(V))',
        spaceComplexity: 'O(V)',
        topics: ['Graphs'],
      },
      {
        id: 'lc-redundant-conn',
        title: 'Redundant Connection',
        difficulty: 'Medium',
        leetcodeUrl: lc('redundant-connection'),
        videoUrl: yt('NeetCode Redundant Connection'),
        videoChannel: 'NeetCode',
        keyTrick: 'First edge where `union(u, v)` returns `False` closes the cycle.',
        timeComplexity: 'O(n·α(n))',
        spaceComplexity: 'O(n)',
        topics: ['Graphs'],
      },
    ],
  },
  {
    id: 'p13-bit-manipulation',
    number: 13,
    title: 'Bonus Essentials: Bit Manipulation Tricks',
    shortTitle: 'Bit Manipulation',
    tagline: 'Compact O(1)-space XOR cancellation, Kernighan bit-counting (`n & (n - 1)`), and bitmask DP foundations.',
    topics: ['Bit Manipulation', 'Arrays'],
    whenToRecognize: [
      'Every element appears twice except one (XOR)',
      'Count set bits / power of two check',
      'Small subset state encoding via bitmask (n <= 20)',
    ],
    complexityNote: 'O(1) Space · O(k) Time (k = number of set bits)',
    dryRunCaption: 'Brian Kernighan trick clears the lowest set bit each step: `n & (n - 1)`.',
    dryRunMermaid: `flowchart LR
  B1["n=12 (1100)"] --> B2["1100 & 1011 = 1000 (count=1)"]
  B2 --> B3["1000 & 0111 = 0000 (count=2, DONE)"]`,
    pythonTemplate: `def count_bits_kernighan(n: int) -> int:
    cnt = 0
    while n:
        n &= n - 1  # Drops lowest set 1-bit
        cnt += 1
    return cnt`,
    csharpTemplate: `public int HammingWeight(uint n)
{
    int cnt = 0;
    while (n != 0)
    {
        n &= n - 1;
        cnt++;
    }
    return cnt;
}`,
    youtubeTitle: 'Bit Manipulation Tricks for Coding Interviews',
    youtubeChannel: 'NeetCode / Striver',
    youtubeUrl: yt('NeetCode bit manipulation single number counting bits'),
    problems: [
      {
        id: 'lc-single-number',
        title: 'Single Number',
        difficulty: 'Easy',
        leetcodeUrl: lc('single-number'),
        videoUrl: yt('NeetCode Single Number'),
        videoChannel: 'NeetCode',
        keyTrick: 'XOR all numbers: `a ^ a == 0` and `a ^ 0 == a` leaves the unique element.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
        topics: ['Bit Manipulation', 'Arrays'],
      },
      {
        id: 'lc-num-1-bits',
        title: 'Number of 1 Bits',
        difficulty: 'Easy',
        leetcodeUrl: lc('number-of-1-bits'),
        videoUrl: yt('NeetCode Number of 1 Bits'),
        videoChannel: 'NeetCode',
        keyTrick: 'Loop `n &= n - 1` counting iterations (only loops per set bit!).',
        timeComplexity: 'O(set bits)',
        spaceComplexity: 'O(1)',
        topics: ['Bit Manipulation'],
      },
      {
        id: 'lc-counting-bits',
        title: 'Counting Bits',
        difficulty: 'Easy',
        leetcodeUrl: lc('counting-bits'),
        videoUrl: yt('NeetCode Counting Bits'),
        videoChannel: 'NeetCode',
        keyTrick: 'DP identity: `dp[i] = dp[i >> 1] + (i & 1)`.',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(n)',
        topics: ['Bit Manipulation', 'Dynamic Programming'],
      },
      {
        id: 'lc-missing-number',
        title: 'Missing Number',
        difficulty: 'Easy',
        leetcodeUrl: lc('missing-number'),
        videoUrl: yt('NeetCode Missing Number'),
        videoChannel: 'NeetCode',
        keyTrick: 'XOR indices 0..n with all array values (overflow-safe alternative to sum).',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
        topics: ['Bit Manipulation', 'Arrays'],
      },
    ],
  },
];
