function SearchingChallenge(str) {
  const n = str.length;
  if (n === 0) return "none";

  // Transform: "abc" → "^#a#b#c#$"
  const t = "^#" + str.split("").join("#") + "#$";
  const m = t.length;
  const p = new Array(m).fill(0);

  let center = 0, right = 0;

  for (let i = 1; i < m - 1; i++) {
    const mirror = 2 * center - i;

    if (i < right) {
      p[i] = Math.min(right - i, p[mirror]);
    }

    while (t[i + p[i] + 1] === t[i - p[i] - 1]) {
      p[i]++;
    }

    if (i + p[i] > right) {
      center = i;
      right = i + p[i];
    }
  }

  // ─── Fix: find longest and map back correctly ─────────────────────────────
  let maxLen = 0, maxCenter = 0;
  for (let i = 1; i < m - 1; i++) {
    if (p[i] > maxLen) {
      maxLen = p[i];
      maxCenter = i;
    }
  }

  // ─── Correct mapping back to original string ──────────────────────────────
  // maxCenter is index in transformed string
  // Original start = (maxCenter - maxLen - 1) / 2  <-- FIXED
  const start = Math.floor((maxCenter - maxLen) / 2);
  const longest = str.substring(start, start + maxLen);

  return longest.length > 2 ? longest : "none";
}

console.log(SearchingChallenge(readline()));
