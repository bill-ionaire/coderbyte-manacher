# Manacher's Algorithm

> Find the longest palindromic substring in **O(n)** time.

---

## Table of Contents

- [Overview](#overview)
- [Problem Statement](#problem-statement)
- [Naive Approach vs Manacher's](#naive-approach-vs-manachers)
- [Core Idea](#core-idea)
- [String Transformation](#string-transformation)
- [Algorithm Walkthrough](#algorithm-walkthrough)
- [Implementation](#implementation)
- [Complexity Analysis](#complexity-analysis)
- [Visual Explanation](#visual-explanation)
- [Edge Cases](#edge-cases)
- [Real World Applications](#real-world-applications)

---

## Overview

Manacher's Algorithm, invented by **Glenn Manacher in 1975**, is a linear time algorithm
that finds the longest palindromic substring in a given string. It improves upon the
naive O(n²) expand-around-center approach by reusing previously computed information
to avoid redundant comparisons.

---

## Problem Statement

Given a string `s`, find the longest substring that reads the same forwards and backwards.

```
Input:  "abracecars"
Output: "racecar"

Input:  "hellosannasmith"
Output: "sannas"

Input:  "abcdefgg"
Output: "none"  (no palindrome longer than 2 chars)
```

---

## Naive Approach vs Manacher's

| Approach               | Time      | Space  | Notes                              |
|------------------------|-----------|--------|------------------------------------|
| Brute Force            | O(n³)     | O(1)   | Check every substring              |
| Expand Around Center   | O(n²)     | O(1)   | Expand from each center            |
| Dynamic Programming    | O(n²)     | O(n²)  | Store palindrome table             |
| **Manacher's**         | **O(n)**  | **O(n)**| Reuse mirror results              |

---

## Core Idea

Manacher's algorithm exploits a key insight:

> **If a palindrome exists within a larger known palindrome, its mirror on the other
> side gives us a head start — we don't need to recheck from scratch.**

```
Known palindrome boundary:  [----C----]
                             L       R

New center i is inside [L, R]:
  mirror of i = 2*C - i

  Case 1: mirror palindrome fits inside [L,R]
          → p[i] = p[mirror]  (reuse entirely)

  Case 2: mirror palindrome extends beyond L
          → p[i] = R - i      (use boundary)

  Case 3: mirror palindrome touches L exactly
          → p[i] = R - i      (then try to expand further)
```

---

## String Transformation

To handle **both odd and even length** palindromes uniformly, the input string
is transformed by inserting separator characters:

```
Original:     a  b  b  a
Transformed:  ^  #  a  #  b  #  b  #  a  #  $
Index:        0  1  2  3  4  5  6  7  8  9  10

^ and $ → sentinel characters (prevent out-of-bounds)
#       → separator (turns even palindromes into odd)

"abba" (even) → becomes "#a#b#b#a#" → odd center at middle #
"aba"  (odd)  → becomes "#a#b#a#"   → odd center at 'b'
```

This means **every palindrome in the transformed string has an odd length**,
simplifying the algorithm to a single case.

---

## Algorithm Walkthrough

```
Input: "racecar"
Transformed: ^ # r # a # c # e # c # a # r # $

p[] array stores radius of palindrome at each center:

Index:    0  1  2  3  4  5  6  7  8  9  10 11 12 13 14 15 16
Char:     ^  #  r  #  a  #  c  #  e  #  c  #  a  #  r  #  $
p[]:      0  0  1  0  1  0  1  0  7  0  1  0  1  0  1  0  0
                                   ↑
                             max radius = 7
                             center = index 8 ('e')

Map back to original:
  start = (8 - 7) / 2 = 0
  length = 7
  result = "racecar" ✅
```

---

## Implementation

```javascript
function SearchingChallenge(str) {
  const n = str.length;
  if (n === 0) return "none";

  // ── Step 1: Transform string ─────────────────────────────────────────────
  // "abc" → "^#a#b#c#$"
  const t = "^#" + str.split("").join("#") + "#$";
  const m = t.length;
  const p = new Array(m).fill(0); // p[i] = palindrome radius at center i

  let center = 0; // center of the rightmost palindrome found so far
  let right  = 0; // right boundary of that palindrome

  // ── Step 2: Fill p[] array ───────────────────────────────────────────────
  for (let i = 1; i < m - 1; i++) {
    const mirror = 2 * center - i; // mirror index of i around center

    // If i is within the known right boundary, reuse mirror's result
    if (i < right) {
      p[i] = Math.min(right - i, p[mirror]);
    }

    // Try to expand palindrome centered at i
    while (t[i + p[i] + 1] === t[i - p[i] - 1]) {
      p[i]++;
    }

    // Update center and right boundary if we expanded past right
    if (i + p[i] > right) {
      center = i;
      right  = i + p[i];
    }
  }

  // ── Step 3: Find the maximum radius ─────────────────────────────────────
  let maxLen = 0, maxCenter = 0;
  for (let i = 1; i < m - 1; i++) {
    if (p[i] > maxLen) {
      maxLen    = p[i];
      maxCenter = i;
    }
  }

  // ── Step 4: Map back to original string ──────────────────────────────────
  const start   = Math.floor((maxCenter - maxLen) / 2);
  const longest = str.substring(start, start + maxLen);

  return longest.length > 2 ? longest : "none";
}
```

---

## Complexity Analysis

### Time Complexity: O(n)

```
Transformation:         O(n)  — single pass to build t[]
Main loop:              O(n)  — each character expanded at most once
                               right boundary only moves forward, never back
Find max:               O(n)  — single scan of p[]
─────────────────────────────
Total:                  O(n)
```

### Space Complexity: O(n)

```
Transformed string t[]: O(n)
Radius array p[]:        O(n)
─────────────────────────────
Total:                   O(n)
```

### Why the while loop doesn't make it O(n²)

The key insight is that the `right` boundary **only ever moves to the right**.
Each character can cause `right` to advance at most once, so across all iterations,
the total number of expansions is bounded by `n`.

```
Amortized cost per character = O(1)
Total cost for n characters  = O(n)
```

---

## Edge Cases

| Input              | Behavior                          | Output      |
|--------------------|-----------------------------------|-------------|
| `""`               | Empty string guard                | `"none"`    |
| `"a"`              | Single char, length ≤ 2           | `"none"`    |
| `"aa"`             | Even palindrome, length = 2       | `"none"`    |
| `"aaa"`            | Odd palindrome, length = 3        | `"aaa"`     |
| `"abcba"`          | Entire string is palindrome       | `"abcba"`   |
| `"abcdefgg"`       | No palindrome > 2 chars           | `"none"`    |
| `"sannas"`         | Even-length palindrome            | `"sannas"`  |
| `"racecar"`        | Odd-length palindrome             | `"racecar"` |

---

## Real World Applications

| Domain                  | Use Case                                              |
|-------------------------|-------------------------------------------------------|
| **Bioinformatics**      | Finding palindromic sequences in DNA strands          |
| **Data Compression**    | Identifying repeated/mirrored patterns                |
| **Text Processing**     | Plagiarism detection, pattern matching                |
| **Competitive Programming** | Substring problems, string DP optimizations       |
| **Cryptography**        | Analyzing symmetric patterns in encoded data          |

---

## References

- Manacher, G. (1975). *A new linear-time "on-line" algorithm for finding the smallest
  initial palindrome of a string*. Journal of the ACM, 22(3), 346–351.
- [CP-Algorithms: Manacher's Algorithm](https://cp-algorithms.com/string/manacher.html)
- [LeetCode #5: Longest Palindromic Substring](https://leetcode.com/problems/longest-palindromic-substring/)

---

*Written for educational purposes. Algorithm originally published by Glenn Manacher, 1975.*
