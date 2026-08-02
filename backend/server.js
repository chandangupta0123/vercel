import express from 'express';
import cors from 'cors';
import vm from 'vm';

const app = express();
app.use(cors());
app.use(express.json());

/* ======================== CONFIG ======================== */
const API_KEY = 'AQ.Ab8RN6IcVOjFtrZYcNNkm_hWxbFJxbjGuriLnIj1lG4Rpmyhxg';
const MODELS = ['gemini-3.6-flash' ];
const IS_PROD = process.env.NODE_ENV === 'production';
 

/* ======================== GEMINI HELPERS ======================== */
async function geminiCall(model, contents, systemInstruction = null) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${API_KEY}`;
  const body = { contents };
  if (systemInstruction) {
    body.systemInstruction = { parts: [{ text: systemInstruction }] };
  }
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error?.message || `HTTP ${res.status}`);
  }
  return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
}

async function geminiGenerate(contents, systemInstruction = null) {
  if (!API_KEY) throw new Error('GEMINI_API_KEY not configured');
  let lastError = null;
  for (const model of MODELS) {
    try {
      return await geminiCall(model, contents, systemInstruction);
    } catch (e) {
      lastError = e;
    }
  }
  throw new Error(`All models failed. Last: ${lastError?.message}`);
}

/* ======================== PROBLEM DATA ======================== */
const PROBLEMS = [
{id:1,title:"Pair Sum to Target",platform:"LeetCode",difficulty:"Easy",tags:["Array","HashMap"],
 statement:"Given an array of integers nums and an integer target, return the indices of the two numbers that add up to target. Assume exactly one solution exists and you may not use the same element twice.",
 examples:[{in:"nums=[2,7,11,15], target=9",out:"[0,1]"}],
 starter:"function solve(nums, target) {\n  // return [i, j]\n\n}",
 tests:[{args:[[2,7,11,15],9],expected:[0,1]},{args:[[3,2,4],6],expected:[1,2]},{args:[[3,3],6],expected:[0,1]}]},
{id:2,title:"Longest Unique Substring",platform:"LeetCode",difficulty:"Medium",tags:["Sliding Window","String"],
 statement:"Given a string s, find the length of the longest substring without repeating characters.",
 examples:[{in:'s="abcabcbb"',out:"3"}],
 starter:"function solve(s) {\n  // return length\n\n}",
 tests:[{args:["abcabcbb"],expected:3},{args:["bbbbb"],expected:1},{args:["pwwkew"],expected:3}]},
{id:3,title:"Kth Largest Element",platform:"LeetCode",difficulty:"Medium",tags:["Heap","Sorting"],
 statement:"Given an integer array nums and an integer k, return the kth largest element in the array (not the kth distinct element).",
 examples:[{in:"nums=[3,2,1,5,6,4], k=2",out:"5"}],
 starter:"function solve(nums, k) {\n  // return the kth largest\n\n}",
 tests:[{args:[[3,2,1,5,6,4],2],expected:5},{args:[[3,2,3,1,2,4,5,5,6],4],expected:4}]},
{id:4,title:"Merge Overlapping Intervals",platform:"LeetCode",difficulty:"Medium",tags:["Array","Sorting"],
 statement:"Given an array of intervals where intervals[i]=[start,end], merge all overlapping intervals and return the non-overlapping intervals sorted by start.",
 examples:[{in:"[[1,3],[2,6],[8,10],[15,18]]",out:"[[1,6],[8,10],[15,18]]"}],
 starter:"function solve(intervals) {\n  // return merged intervals\n\n}",
 tests:[{args:[[[1,3],[2,6],[8,10],[15,18]]],expected:[[1,6],[8,10],[15,18]]},{args:[[[1,4],[4,5]]],expected:[[1,5]]}]},
{id:5,title:"Watermelon Split",platform:"Codeforces",difficulty:"Easy",tags:["Math"],
 statement:"Two friends want to split a watermelon weighing w kilos into two parts so each part weighs an even, positive integer number of kilos. Return true if possible, false otherwise.",
 examples:[{in:"w=8",out:"true"}],
 starter:"function solve(w) {\n  // return boolean\n\n}",
 tests:[{args:[8],expected:true},{args:[3],expected:false},{args:[4],expected:true},{args:[2],expected:false}]},
{id:6,title:"Diagonal Difference",platform:"HackerRank",difficulty:"Easy",tags:["Matrix"],
 statement:"Given a square matrix, calculate the absolute difference between the sums of its two diagonals.",
 examples:[{in:"[[11,2,4],[4,5,6],[10,8,-12]]",out:"15"}],
 starter:"function solve(matrix) {\n  // return abs diff\n\n}",
 tests:[{args:[[[11,2,4],[4,5,6],[10,8,-12]]],expected:15},{args:[[[1,2],[3,4]]],expected:2}]},
{id:7,title:"Chef and Chocolates",platform:"CodeChef",difficulty:"Easy",tags:["Greedy"],
 statement:"Chef has n rupees and wants to buy chocolates costing c rupees each. For every m wrappers he can exchange them for one free chocolate. Return the total chocolates he can eat.",
 examples:[{in:"n=15, c=3, m=3",out:"7"}],
 starter:"function solve(n, c, m) {\n  // return total chocolates eaten\n\n}",
 tests:[{args:[15,3,3],expected:7},{args:[10,2,5],expected:6}]},
{id:8,title:"Course Schedule",platform:"LeetCode",difficulty:"Hard",tags:["Graph","Topological Sort"],
 statement:"There are numCourses courses labeled 0..numCourses-1. prerequisites[i]=[a,b] means to take course a you must first take course b. Return true if you can finish all courses (no cycle exists).",
 examples:[{in:"numCourses=2, prerequisites=[[1,0]]",out:"true"}],
 starter:"function solve(numCourses, prerequisites) {\n  // return boolean\n\n}",
 tests:[{args:[2,[[1,0]]],expected:true},{args:[2,[[1,0],[0,1]]],expected:false}]},
{id:9,title:"Minimum Path Sum",platform:"CodeChef",difficulty:"Hard",tags:["Dynamic Programming"],
 statement:"Given an m x n grid filled with non-negative numbers, find a path from top-left to bottom-right that minimizes the sum along the path. You can only move down or right.",
 examples:[{in:"[[1,3,1],[1,5,1],[4,2,1]]",out:"7"}],
 starter:"function solve(grid) {\n  // return min path sum\n\n}",
 tests:[{args:[[[1,3,1],[1,5,1],[4,2,1]]],expected:7},{args:[[[1,2,3],[4,5,6]]],expected:12}]},
{id:10,title:"City Population Filter",platform:"HackerRank",difficulty:"Easy",tags:["Filtering"],
 statement:'Given an array of city objects {name, population}, return the names of cities with population strictly greater than 1,000,000, sorted alphabetically.',
 examples:[{in:'[{name:"A",population:2000000},{name:"B",population:500000}]',out:'["A"]'}],
 starter:"function solve(cities) {\n  // return array of names\n\n}",
 tests:[{args:[[{name:"A",population:2000000},{name:"B",population:500000},{name:"C",population:1200000}]],expected:["A","C"]}]},
{id:11,title:"Valid Parentheses",platform:"LeetCode",difficulty:"Easy",tags:["Stack"],
 statement:'Given a string s containing just the characters "(){}[]", determine if the input string is valid (every bracket closes correctly and in the right order).',
 examples:[{in:'s="()[]{}"',out:"true"}],
 starter:"function solve(s) {\n  // return boolean\n\n}",
 tests:[{args:["()[]{}"],expected:true},{args:["(]"],expected:false},{args:["([)]"],expected:false}]},
{id:12,title:"Reverse Array In Place",platform:"LeetCode",difficulty:"Easy",tags:["Array"],
 statement:"Given an array of numbers, return a new array with the elements in reverse order.",
 examples:[{in:"[1,2,3,4,5]",out:"[5,4,3,2,1]"}],
 starter:"function solve(nums) {\n  // return reversed array\n\n}",
 tests:[{args:[[1,2,3,4,5]],expected:[5,4,3,2,1]},{args:[[1,2]],expected:[2,1]}]},
{id:13,title:"Maximum Subarray",platform:"LeetCode",difficulty:"Medium",tags:["DP","Kadane"],
 statement:"Given an integer array nums, find the contiguous subarray with the largest sum and return that sum.",
 examples:[{in:"[-2,1,-3,4,-1,2,1,-5,4]",out:"6"}],
 starter:"function solve(nums) {\n  // return max sum\n\n}",
 tests:[{args:[[-2,1,-3,4,-1,2,1,-5,4]],expected:6}]},
{id:14,title:"Search Rotated Sorted Array",platform:"LeetCode",difficulty:"Medium",tags:["Binary Search"],
 statement:"Given a rotated sorted array nums and a target, return the index of target, or -1 if not found. Must run in O(log n).",
 examples:[{in:"nums=[4,5,6,7,0,1,2], target=0",out:"4"}],
 starter:"function solve(nums, target) {\n  // return index or -1\n\n}",
 tests:[{args:[[4,5,6,7,0,1,2],0],expected:4},{args:[[4,5,6,7,0,1,2],3],expected:-1}]},
{id:15,title:"Climbing Stairs",platform:"LeetCode",difficulty:"Easy",tags:["DP"],
 statement:"You climb a staircase of n steps, taking 1 or 2 steps at a time. Return how many distinct ways you can climb to the top.",
 examples:[{in:"n=5",out:"8"}],
 starter:"function solve(n) {\n  // return number of ways\n\n}",
 tests:[{args:[5],expected:8},{args:[2],expected:2}]},
{id:16,title:"Word Break",platform:"LeetCode",difficulty:"Medium",tags:["DP","String"],
 statement:"Given a string s and a dictionary of strings wordDict, return true if s can be segmented into a space-separated sequence of one or more dictionary words.",
 examples:[{in:'s="leetcode", wordDict=["leet","code"]',out:"true"}],
 starter:"function solve(s, wordDict) {\n  // return boolean\n\n}",
 tests:[{args:["leetcode",["leet","code"]],expected:true},{args:["catsandog",["cats","dog","sand","and","cat"]],expected:false}]},
{id:17,title:"Number of Islands",platform:"LeetCode",difficulty:"Medium",tags:["Graph","DFS"],
 statement:"Given an m x n binary grid where 1 is land and 0 is water, return the number of islands (connected groups of 1s, horizontally/vertically adjacent).",
 examples:[{in:"[[1,1,0,0],[1,1,0,0],[0,0,1,0],[0,0,0,1]]",out:"3"}],
 starter:"function solve(grid) {\n  // return island count\n\n}",
 tests:[{args:[[[1,1,0,0],[1,1,0,0],[0,0,1,0],[0,0,0,1]]],expected:3}]},
{id:18,title:"Top K Frequent Elements",platform:"LeetCode",difficulty:"Medium",tags:["Heap","HashMap"],
 statement:"Given an integer array nums and an integer k, return the k most frequent elements. Return them sorted in ascending order for a deterministic answer.",
 examples:[{in:"nums=[1,1,1,2,2,3], k=2",out:"[1,2]"}],
 starter:"function solve(nums, k) {\n  // return array sorted ascending\n\n}",
 tests:[{args:[[1,1,1,2,2,3],2],expected:[1,2]}]},
{id:19,title:"Group Anagrams",platform:"LeetCode",difficulty:"Medium",tags:["HashMap","String"],
 statement:"Given an array of strings, group the anagrams together. Sort each group's words alphabetically, then sort the groups by their first word alphabetically, for a deterministic answer.",
 examples:[{in:'["eat","tea","tan","ate","nat","bat"]',out:'[["ate","eat","tea"],["bat"],["nat","tan"]]'}],
 starter:"function solve(strs) {\n  // return grouped + sorted anagrams\n\n}",
 tests:[{args:[["eat","tea","tan","ate","nat","bat"]],expected:[["ate","eat","tea"],["bat"],["nat","tan"]]}]},
{id:20,title:"Product of Array Except Self",platform:"LeetCode",difficulty:"Medium",tags:["Array"],
 statement:"Given an array nums, return an array output where output[i] is the product of all elements of nums except nums[i], without using division.",
 examples:[{in:"[1,2,3,4]",out:"[24,12,8,6]"}],
 starter:"function solve(nums) {\n  // return output array\n\n}",
 tests:[{args:[[1,2,3,4]],expected:[24,12,8,6]}]},
{id:21,title:"Trapping Rain Water",platform:"LeetCode",difficulty:"Hard",tags:["Two Pointers"],
 statement:"Given n non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after raining.",
 examples:[{in:"[0,1,0,2,1,0,1,3,2,1,2,1]",out:"6"}],
 starter:"function solve(height) {\n  // return trapped water\n\n}",
 tests:[{args:[[0,1,0,2,1,0,1,3,2,1,2,1]],expected:6}]},
{id:22,title:"Longest Palindromic Substring",platform:"LeetCode",difficulty:"Medium",tags:["String","DP"],
 statement:"Given a string s, return the longest palindromic substring in s.",
 examples:[{in:'s="cbbd"',out:'"bb"'}],
 starter:"function solve(s) {\n  // return longest palindromic substring\n\n}",
 tests:[{args:["cbbd"],expected:"bb"},{args:["forgeeksskeegfor"],expected:"geeksskeeg"}]},
{id:23,title:"Subsets",platform:"LeetCode",difficulty:"Medium",tags:["Backtracking"],
 statement:"Given an array of unique integers sorted ascending, return all possible subsets. Order the result by subset size, and within the same size, lexicographically — for a deterministic answer.",
 examples:[{in:"[1,2,3]",out:"[[],[1],[2],[3],[1,2],[1,3],[2,3],[1,2,3]]"}],
 starter:"function solve(nums) {\n  // return all subsets, canonically ordered\n\n}",
 tests:[{args:[[1,2,3]],expected:[[],[1],[2],[3],[1,2],[1,3],[2,3],[1,2,3]]}]},
{id:24,title:"Permutations",platform:"LeetCode",difficulty:"Medium",tags:["Backtracking"],
 statement:"Given an array of unique integers sorted ascending, return all possible permutations sorted lexicographically, for a deterministic answer.",
 examples:[{in:"[1,2,3]",out:"[[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]]"}],
 starter:"function solve(nums) {\n  // return all permutations, lexicographically sorted\n\n}",
 tests:[{args:[[1,2,3]],expected:[[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]]}]},
{id:25,title:"Binary Tree Level Order",platform:"LeetCode",difficulty:"Medium",tags:["Tree","BFS"],
 statement:"Given the root of a binary tree (nodes shaped {val,left,right}, null for missing), return its level order traversal as an array of arrays, level by level.",
 examples:[{in:"root = 3(9, 20(15,7))",out:"[[3],[9,20],[15,7]]"}],
 starter:"function solve(root) {\n  // return level order array\n\n}",
 tests:[{args:[{val:3,left:{val:9,left:null,right:null},right:{val:20,left:{val:15,left:null,right:null},right:{val:7,left:null,right:null}}}],expected:[[3],[9,20],[15,7]]}]},
{id:26,title:"Lowest Common Ancestor (BST)",platform:"LeetCode",difficulty:"Medium",tags:["Tree","BST"],
 statement:"Given the root of a binary search tree and two node values p and q, return the value of their lowest common ancestor.",
 examples:[{in:"root(6) , p=2, q=8",out:"6"}],
 starter:"function solve(root, p, q) {\n  // return LCA value\n\n}",
 tests:[
   {args:[{val:6,left:{val:2,left:{val:0,left:null,right:null},right:{val:4,left:{val:3,left:null,right:null},right:{val:5,left:null,right:null}}},right:{val:8,left:{val:7,left:null,right:null},right:{val:9,left:null,right:null}}},2,8],expected:6},
   {args:[{val:6,left:{val:2,left:{val:0,left:null,right:null},right:{val:4,left:{val:3,left:null,right:null},right:{val:5,left:null,right:null}}},right:{val:8,left:{val:7,left:null,right:null},right:{val:9,left:null,right:null}}},2,4],expected:2}
 ]},
{id:27,title:"Coin Change",platform:"LeetCode",difficulty:"Medium",tags:["DP"],
 statement:"Given coin denominations and an amount, return the fewest number of coins needed to make up that amount, or -1 if impossible.",
 examples:[{in:"coins=[1,2,5], amount=11",out:"3"}],
 starter:"function solve(coins, amount) {\n  // return min coins or -1\n\n}",
 tests:[{args:[[1,2,5],11],expected:3},{args:[[2],3],expected:-1}]},
{id:28,title:"Unique Paths",platform:"LeetCode",difficulty:"Medium",tags:["DP","Grid"],
 statement:"A robot on an m x n grid starts at top-left and can only move down or right. Return how many unique paths lead to the bottom-right corner.",
 examples:[{in:"m=3, n=7",out:"28"}],
 starter:"function solve(m, n) {\n  // return number of unique paths\n\n}",
 tests:[{args:[3,7],expected:28},{args:[3,2],expected:3}]},
{id:29,title:"Single Number",platform:"LeetCode",difficulty:"Easy",tags:["Bit Manipulation"],
 statement:"Given a non-empty array where every element appears twice except for one, find that single element.",
 examples:[{in:"[4,1,2,1,2]",out:"4"}],
 starter:"function solve(nums) {\n  // return the single number\n\n}",
 tests:[{args:[[4,1,2,1,2]],expected:4}]},
{id:30,title:"Missing Number",platform:"LeetCode",difficulty:"Easy",tags:["Math","Bit Manipulation"],
 statement:"Given an array containing n distinct numbers from the range [0,n], return the one number missing from the range.",
 examples:[{in:"[3,0,1]",out:"2"}],
 starter:"function solve(nums) {\n  // return missing number\n\n}",
 tests:[{args:[[3,0,1]],expected:2},{args:[[0,1]],expected:2}]},
{id:31,title:"Rotate Array",platform:"LeetCode",difficulty:"Easy",tags:["Array"],
 statement:"Given an array, rotate it to the right by k steps and return the rotated array.",
 examples:[{in:"nums=[1,2,3,4,5,6,7], k=3",out:"[5,6,7,1,2,3,4]"}],
 starter:"function solve(nums, k) {\n  // return rotated array\n\n}",
 tests:[{args:[[1,2,3,4,5,6,7],3],expected:[5,6,7,1,2,3,4]}]},
{id:32,title:"Valid Anagram",platform:"LeetCode",difficulty:"Easy",tags:["String","HashMap"],
 statement:"Given two strings s and t, return true if t is an anagram of s, false otherwise.",
 examples:[{in:'s="anagram", t="nagaram"',out:"true"}],
 starter:"function solve(s, t) {\n  // return boolean\n\n}",
 tests:[{args:["anagram","nagaram"],expected:true},{args:["rat","car"],expected:false}]},
{id:33,title:"Queue Using Two Stacks",platform:"LeetCode",difficulty:"Medium",tags:["Stack"],
 statement:'Simulate a FIFO queue built from two stacks. You receive a list of operations like ["push",1] or ["pop"]. Return an array containing the result of every "pop" operation, in order.',
 examples:[{in:'[["push",1],["push",2],["pop"],["push",3],["pop"],["pop"]]',out:"[1,2,3]"}],
 starter:"function solve(ops) {\n  // return array of pop results\n\n}",
 tests:[{args:[[["push",1],["push",2],["pop"],["push",3],["pop"],["pop"]]],expected:[1,2,3]}]},
{id:34,title:"Beautiful Matrix Moves",platform:"Codeforces",difficulty:"Easy",tags:["Simulation","Math"],
 statement:"You're given a 5x5 matrix containing exactly one 1 and the rest 0s. In one move you may swap the 1 with a side-adjacent cell. Return the minimum number of moves needed to bring the 1 to the center cell (row 2, col 2, 0-indexed).",
 examples:[{in:"1 at row0,col0",out:"4"}],
 starter:"function solve(matrix) {\n  // return minimum moves to center\n\n}",
 tests:[
   {args:[[[1,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0]]],expected:4},
   {args:[[[0,0,0,0,0],[0,0,0,0,0],[0,0,1,0,0],[0,0,0,0,0],[0,0,0,0,0]]],expected:0}
 ]},
{id:35,title:"Chef and Strings",platform:"CodeChef",difficulty:"Medium",tags:["Greedy","String"],
 statement:"Given a string s, return true if its characters can be rearranged so that no two adjacent characters are equal, false otherwise.",
 examples:[{in:'s="aab"',out:"true"}],
 starter:"function solve(s) {\n  // return boolean\n\n}",
 tests:[{args:["aab"],expected:true},{args:["aaab"],expected:false}]},
];

/* ======================== ROUTES ======================== */

// Problems
app.get('/api/problems', (req, res) => res.json(PROBLEMS));
app.get('/api/problems/:id', (req, res) => {
  const p = PROBLEMS.find(x => x.id === Number(req.params.id));
  if (!p) return res.status(404).json({ error: 'Not found' });
  res.json(p);
});

// Code execution
app.post('/api/execute', (req, res) => {
  const { code, tests } = req.body;
  if (!code || !tests) return res.status(400).json({ error: 'Missing code or tests' });

  let solveFn;
  try {
    const script = new vm.Script(code + ';if (typeof solve !== "function") throw new Error("No solve function found");');
    const context = vm.createContext({ console, JSON, Math, Array, Object, String, Number, Date, Set, Map, RegExp, Error, parseInt, parseFloat, isNaN, isFinite });
    script.runInContext(context, { timeout: 3000 });
    solveFn = context.solve;
  } catch (e) {
    return res.json({ results: [], error: `Syntax error: ${e.message}`, passCount: 0, total: tests.length });
  }

  const results = [];
  let passCount = 0;
  for (const t of tests) {
    let actual, err = null;
    try {
      actual = solveFn(...t.args.map(a => JSON.parse(JSON.stringify(a))));
    } catch (e) {
      err = e.message;
    }
    const pass = !err && JSON.stringify(actual) === JSON.stringify(t.expected);
    if (pass) passCount++;
    results.push({ expected: t.expected, actual: err ? `Error: ${err}` : actual, pass });
  }
  res.json({ results, passCount, total: tests.length, error: null });
});

/* AI Endpoints (merged from ai-service) */
app.post('/api/ai/overview', async (req, res) => {
  const { title, statement } = req.body;
  if (!title || !statement) return res.status(400).json({ error: 'Missing title or statement' });
  const prompt = `You are a concise, encouraging DSA teaching assistant. Explain the intuition, the pattern/technique to use, and the time/space complexity for the given problem. Do NOT give away full working code or a complete step-by-step solution — give hints and structure, not the answer. Keep it under 160 words.\n\nProblem: ${title}\n\n${statement}`;
  try {
    const text = await geminiGenerate([{ role: 'user', parts: [{ text: prompt }] }]);
    res.json({ text });
  } catch (e) {
    console.error('[OVERVIEW]', e.message);
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/ai/solution', async (req, res) => {
  const { title, statement } = req.body;
  if (!title || !statement) return res.status(400).json({ error: 'Missing title or statement' });
  const prompt = `You are a DSA teaching assistant. Give a full working JavaScript solution (a function named solve matching the described signature) plus a short explanation and complexity analysis. Keep explanation under 120 words, then show the code in a code block.\n\nProblem: ${title}\n\n${statement}`;
  try {
    const text = await geminiGenerate([{ role: 'user', parts: [{ text: prompt }] }]);
    res.json({ text });
  } catch (e) {
    console.error('[SOLUTION]', e.message);
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/ai/tutor', async (req, res) => {
  const { title, statement, history } = req.body;
  if (!title || !statement) return res.status(400).json({ error: 'Missing title or statement' });
  const system = `You are a patient, friendly coding tutor helping a student with this exact problem:\nTitle: ${title}\nStatement: ${statement}\nGuide them with hints and clarifying explanations. Avoid dumping the full solution unless they explicitly ask for it. Keep responses under 130 words.`;
  const contents = [
    { role: 'user', parts: [{ text: system }] },
    ...history.map(m => ({ role: m.role === 'user' ? 'user' : 'model', parts: [{ text: m.content }] }))
  ];
  try {
    const text = await geminiGenerate(contents);
    res.json({ text });
  } catch (e) {
    console.error('[TUTOR]', e.message);
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/ai/interview', async (req, res) => {
  const { topic, difficulty, history, maxQuestions } = req.body;
  if (!topic || !difficulty) return res.status(400).json({ error: 'Missing topic or difficulty' });
  const system = `You are conducting a live technical interview on the topic "${topic}" at "${difficulty}" difficulty. Ask exactly one question at a time, wait for the candidate's answer, then briefly react and ask a natural follow-up or the next question. Ask a total of ${maxQuestions || 4} questions across the interview, increasing depth as it progresses. Keep each message under 90 words. After the candidate answers the ${maxQuestions || 4}th question, thank them, tell them the interview is complete, and end your message with the exact token INTERVIEW_COMPLETE on its own line.`;
  const contents = [
    { role: 'user', parts: [{ text: system }] },
    ...history.map(m => ({ role: m.role === 'user' ? 'user' : 'model', parts: [{ text: m.content }] }))
  ];
  try {
    const text = await geminiGenerate(contents);
    res.json({ text });
  } catch (e) {
    console.error('[INTERVIEW]', e.message);
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/ai/review', async (req, res) => {
  const { transcript, topic, difficulty } = req.body;
  if (!transcript || !topic || !difficulty) return res.status(400).json({ error: 'Missing fields' });
  const prompt = `You are grading a completed mock technical interview transcript on "${topic}" at "${difficulty}" difficulty. Respond with ONLY valid JSON, no markdown fences, no preamble, matching exactly this shape:\n{"overallScore": number (0-100), "communication": number (0-100), "problemSolving": number (0-100), "technicalDepth": number (0-100), "strengths": [string, string, string], "weaknesses": [string, string, string], "focusAreas": [string, string, string], "summary": string (2-3 sentences)}\n\nTranscript:\n${transcript}`;
  try {
    const text = await geminiGenerate([{ role: 'user', parts: [{ text: prompt }] }]);
    const clean = text.replace(/```json|```/g, '').trim();
    const review = JSON.parse(clean);
    res.json(review);
  } catch (e) {
    console.error('[REVIEW]', e.message);
    res.status(500).json({ error: e.message });
  }
});

/* Health */
app.get('/health', (req, res) => {
  res.json({ status: 'ok', keyPresent: !!API_KEY });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
