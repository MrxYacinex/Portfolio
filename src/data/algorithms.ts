// Algorithm data with code examples
export interface AlgorithmData {
    name: string;
    complexity: string;
    description: string;
    code: string;
}

export const algorithmDataMap: Record<string, AlgorithmData> = {
    "Binary Search": {
        name: "Binary Search",
        complexity: "O(log n)",
        description: "Divide & Conquer on sorted arrays",
        code: `public static int binarySearch(int[] arr, int target) {
    int left = 0, right = arr.length - 1;
    while (left <= right) {
        int mid = left + (right - left) / 2;
        if (arr[mid] == target) return mid;
        if (arr[mid] < target) left = mid + 1;
        else right = mid - 1;
    }
    return -1;
}`,
    },
    "Merge Sort": {
        name: "Merge Sort",
        complexity: "O(n log n)",
        description: "Stable Divide & Conquer",
        code: `public static void mergeSort(int[] arr, int left, int right) {
    if (left < right) {
        int mid = left + (right - left) / 2;
        mergeSort(arr, left, mid);
        mergeSort(arr, mid + 1, right);
        merge(arr, left, mid, right);
    }
}

private static void merge(int[] arr, int left, int mid, int right) {
    int[] temp = new int[right - left + 1];
    int i = left, j = mid + 1, k = 0;
    while (i <= mid && j <= right) {
        if (arr[i] <= arr[j]) temp[k++] = arr[i++];
        else temp[k++] = arr[j++];
    }
    while (i <= mid) temp[k++] = arr[i++];
    while (j <= right) temp[k++] = arr[j++];
    System.arraycopy(temp, 0, arr, left, temp.length);
}`,
    },
    "Quick Sort": {
        name: "Quick Sort",
        complexity: "O(n log n)",
        description: "Divide & Conquer with random pivot",
        code: `public static void quickSort(int[] arr, int low, int high) {
    if (low < high) {
        int pi = partition(arr, low, high);
        quickSort(arr, low, pi - 1);
        quickSort(arr, pi + 1, high);
    }
}

private static int partition(int[] arr, int low, int high) {
    int pivot = arr[high];
    int i = low - 1;
    for (int j = low; j < high; j++) {
        if (arr[j] < pivot) {
            i++;
            swap(arr, i, j);
        }
    }
    swap(arr, i + 1, high);
    return i + 1;
}`,
    },
    "BFS": {
        name: "BFS",
        complexity: "O(V + E)",
        description: "Breadth-First Search traversal",
        code: `public void bfs(int start, List<List<Integer>> graph) {
    Queue<Integer> queue = new LinkedList<>();
    boolean[] visited = new boolean[graph.size()];
    queue.offer(start);
    visited[start] = true;
    
    while (!queue.isEmpty()) {
        int node = queue.poll();
        System.out.print(node + " ");
        
        for (int neighbor : graph.get(node)) {
            if (!visited[neighbor]) {
                visited[neighbor] = true;
                queue.offer(neighbor);
            }
        }
    }
}`,
    },
    "DFS": {
        name: "DFS",
        complexity: "O(V + E)",
        description: "Depth-First Search traversal",
        code: `public void dfs(int node, List<List<Integer>> graph, boolean[] visited) {
    visited[node] = true;
    System.out.print(node + " ");
    
    for (int neighbor : graph.get(node)) {
        if (!visited[neighbor]) {
            dfs(neighbor, graph, visited);
        }
    }
}`,
    },
    "Dijkstra": {
        name: "Dijkstra",
        complexity: "O(E log V)",
        description: "Shortest path with non-negative weights",
        code: `public int[] dijkstra(int start, List<List<int[]>> graph, int n) {
    int[] dist = new int[n];
    Arrays.fill(dist, Integer.MAX_VALUE);
    dist[start] = 0;
    
    PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> a[1] - b[1]);
    pq.offer(new int[]{start, 0});
    
    while (!pq.isEmpty()) {
        int[] curr = pq.poll();
        int u = curr[0], d = curr[1];
        if (d > dist[u]) continue;
        
        for (int[] edge : graph.get(u)) {
            int v = edge[0], w = edge[1];
            if (dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
                pq.offer(new int[]{v, dist[v]});
            }
        }
    }
    return dist;
}`,
    },
    "Fibonacci": {
        name: "Fibonacci",
        complexity: "O(n)",
        description: "Memoization / Tabulation",
        code: `public int fibonacci(int n) {
    if (n <= 1) return n;
    int[] dp = new int[n + 1];
    dp[0] = 0;
    dp[1] = 1;
    
    for (int i = 2; i <= n; i++) {
        dp[i] = dp[i - 1] + dp[i - 2];
    }
    return dp[n];
}`,
    },
    "Linear Search": {
        name: "Linear Search",
        complexity: "O(n)",
        description: "Simple iteration through elements",
        code: `public static int linearSearch(int[] arr, int target) {
    for (int i = 0; i < arr.length; i++) {
        if (arr[i] == target) {
            return i;
        }
    }
    return -1;
}`,
    },
    "Binary Search Tree": {
        name: "Binary Search Tree",
        complexity: "O(log n)",
        description: "Search, Insert, Delete operations",
        code: `class TreeNode {
    int val;
    TreeNode left, right;
    TreeNode(int val) { this.val = val; }
}

public TreeNode search(TreeNode root, int val) {
    if (root == null || root.val == val) return root;
    return val < root.val ? search(root.left, val) : search(root.right, val);
}

public TreeNode insert(TreeNode root, int val) {
    if (root == null) return new TreeNode(val);
    if (val < root.val) root.left = insert(root.left, val);
    else root.right = insert(root.right, val);
    return root;
}`,
    },
    // Additional algorithms from repository
    "QuickSelect": {
        name: "QuickSelect",
        complexity: "O(n)",
        description: "Find k-th smallest element",
        code: `public static int quickSelect(int[] arr, int k) {
    return quickSelect(arr, 0, arr.length - 1, k - 1);
}

private static int quickSelect(int[] arr, int left, int right, int k) {
    if (left == right) return arr[left];
    int pivotIndex = partition(arr, left, right);
    if (k == pivotIndex) return arr[k];
    else if (k < pivotIndex) return quickSelect(arr, left, pivotIndex - 1, k);
    else return quickSelect(arr, pivotIndex + 1, right, k);
}`,
    },
    "Heap Sort": {
        name: "Heap Sort",
        complexity: "O(n log n)",
        description: "Uses Binary Heap structure",
        code: `public static void heapSort(int[] arr) {
    int n = arr.length;
    for (int i = n / 2 - 1; i >= 0; i--) {
        heapify(arr, n, i);
    }
    for (int i = n - 1; i > 0; i--) {
        swap(arr, 0, i);
        heapify(arr, i, 0);
    }
}

private static void heapify(int[] arr, int n, int i) {
    int largest = i;
    int left = 2 * i + 1;
    int right = 2 * i + 2;
    if (left < n && arr[left] > arr[largest]) largest = left;
    if (right < n && arr[right] > arr[largest]) largest = right;
    if (largest != i) {
        swap(arr, i, largest);
        heapify(arr, n, largest);
    }
}`,
    },
    "Bellman-Ford": {
        name: "Bellman-Ford",
        complexity: "O(V·E)",
        description: "Handles negative weights",
        code: `public int[] bellmanFord(int n, int[][] edges, int start) {
    int[] dist = new int[n];
    Arrays.fill(dist, Integer.MAX_VALUE);
    dist[start] = 0;
    
    for (int i = 0; i < n - 1; i++) {
        for (int[] edge : edges) {
            int u = edge[0], v = edge[1], w = edge[2];
            if (dist[u] != Integer.MAX_VALUE && dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
            }
        }
    }
    return dist;
}`,
    },
    "Floyd-Warshall": {
        name: "Floyd-Warshall",
        complexity: "O(V³)",
        description: "All-pairs shortest paths",
        code: `public int[][] floydWarshall(int n, int[][] graph) {
    int[][] dist = new int[n][n];
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) {
            dist[i][j] = (i == j) ? 0 : graph[i][j];
        }
    }
    
    for (int k = 0; k < n; k++) {
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                if (dist[i][k] != Integer.MAX_VALUE && 
                    dist[k][j] != Integer.MAX_VALUE) {
                    dist[i][j] = Math.min(dist[i][j], dist[i][k] + dist[k][j]);
                }
            }
        }
    }
    return dist;
}`,
    },
    "LCS": {
        name: "LCS",
        complexity: "O(m·n)",
        description: "Longest Common Subsequence",
        code: `public int lcs(String s1, String s2) {
    int m = s1.length(), n = s2.length();
    int[][] dp = new int[m + 1][n + 1];
    
    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            if (s1.charAt(i - 1) == s2.charAt(j - 1)) {
                dp[i][j] = dp[i - 1][j - 1] + 1;
            } else {
                dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
            }
        }
    }
    return dp[m][n];
}`,
    },
    "Edit Distance": {
        name: "Edit Distance",
        complexity: "O(m·n)",
        description: "Levenshtein Distance",
        code: `public int editDistance(String s1, String s2) {
    int m = s1.length(), n = s2.length();
    int[][] dp = new int[m + 1][n + 1];
    
    for (int i = 0; i <= m; i++) dp[i][0] = i;
    for (int j = 0; j <= n; j++) dp[0][j] = j;
    
    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            if (s1.charAt(i - 1) == s2.charAt(j - 1)) {
                dp[i][j] = dp[i - 1][j - 1];
            } else {
                dp[i][j] = 1 + Math.min(
                    dp[i - 1][j],      // delete
                    Math.min(dp[i][j - 1], dp[i - 1][j - 1]) // insert, replace
                );
            }
        }
    }
    return dp[m][n];
}`,
    },
    "Knapsack (0/1)": {
        name: "Knapsack (0/1)",
        complexity: "O(n·W)",
        description: "Maximize value with weight limit",
        code: `public int knapsack(int[] weights, int[] values, int W) {
    int n = weights.length;
    int[][] dp = new int[n + 1][W + 1];
    
    for (int i = 1; i <= n; i++) {
        for (int w = 1; w <= W; w++) {
            if (weights[i - 1] <= w) {
                dp[i][w] = Math.max(
                    dp[i - 1][w],
                    dp[i - 1][w - weights[i - 1]] + values[i - 1]
                );
            } else {
                dp[i][w] = dp[i - 1][w];
            }
        }
    }
    return dp[n][W];
}`,
    },
    "Min-Heap (PQ)": {
        name: "Min-Heap (PQ)",
        complexity: "O(log n)",
        description: "Priority Queue implementation",
        code: `class MinHeap {
    private int[] heap;
    private int size;
    
    public void insert(int val) {
        heap[++size] = val;
        heapifyUp(size);
    }
    
    public int extractMin() {
        int min = heap[1];
        heap[1] = heap[size--];
        heapifyDown(1);
        return min;
    }
    
    private void heapifyUp(int i) {
        while (i > 1 && heap[i] < heap[i / 2]) {
            swap(i, i / 2);
            i /= 2;
        }
    }
    
    private void heapifyDown(int i) {
        while (2 * i <= size) {
            int min = i;
            if (heap[2 * i] < heap[min]) min = 2 * i;
            if (2 * i + 1 <= size && heap[2 * i + 1] < heap[min]) 
                min = 2 * i + 1;
            if (min == i) break;
            swap(i, min);
            i = min;
        }
    }
}`,
    },
    // Basics & Arithmetic
    "Karatsuba": {
        name: "Karatsuba",
        complexity: "O(n^1.585)",
        description: "Fast multiplication for large numbers",
        code: `public static long karatsuba(long x, long y) {
    if (x < 10 || y < 10) return x * y;
    
    int n = Math.max(String.valueOf(x).length(), String.valueOf(y).length());
    int m = n / 2;
    
    long power = (long) Math.pow(10, m);
    long a = x / power;
    long b = x % power;
    long c = y / power;
    long d = y % power;
    
    long z0 = karatsuba(a, c);
    long z1 = karatsuba((a + b), (c + d));
    long z2 = karatsuba(b, d);
    
    return z0 * power * power + (z1 - z0 - z2) * power + z2;
}`,
    },
    "Celebrity Problem": {
        name: "Celebrity Problem",
        complexity: "O(n)",
        description: "Finding a person known by everyone but knowing no one",
        code: `public int findCelebrity(int n) {
    int candidate = 0;
    for (int i = 1; i < n; i++) {
        if (knows(candidate, i)) {
            candidate = i;
        }
    }
    
    for (int i = 0; i < n; i++) {
        if (i != candidate && (knows(candidate, i) || !knows(i, candidate))) {
            return -1;
        }
    }
    return candidate;
}`,
    },
    "Pasture Break": {
        name: "Pasture Break",
        complexity: "O(d)",
        description: "Nearsighted Cow search",
        code: `public int pastureBreak(int d) {
    int count = 0;
    for (int x = 0; x <= d; x++) {
        for (int y = 0; y <= d; y++) {
            if (x * x + y * y <= d * d) {
                count++;
            }
        }
    }
    return count;
}`,
    },
    // Search & Selection
    "Median of Medians": {
        name: "Median of Medians",
        complexity: "O(n)",
        description: "Deterministic pivot selection",
        code: `public static int medianOfMedians(int[] arr, int k) {
    if (arr.length <= 5) {
        Arrays.sort(arr);
        return arr[k];
    }
    
    int[] medians = new int[(arr.length + 4) / 5];
    for (int i = 0; i < medians.length; i++) {
        int start = i * 5;
        int end = Math.min(start + 5, arr.length);
        Arrays.sort(arr, start, end);
        medians[i] = arr[start + (end - start) / 2];
    }
    
    int pivot = medianOfMedians(medians, medians.length / 2);
    return quickSelect(arr, k, pivot);
}`,
    },
    // Sorting Algorithms
    "Bubble Sort": {
        name: "Bubble Sort",
        complexity: "O(n²)",
        description: "Simple swapping of adjacent elements",
        code: `public static void bubbleSort(int[] arr) {
    int n = arr.length;
    for (int i = 0; i < n - 1; i++) {
        for (int j = 0; j < n - i - 1; j++) {
            if (arr[j] > arr[j + 1]) {
                swap(arr, j, j + 1);
            }
        }
    }
}`,
    },
    "Insertion Sort": {
        name: "Insertion Sort",
        complexity: "O(n²)",
        description: "Efficient for small/nearly sorted data",
        code: `public static void insertionSort(int[] arr) {
    for (int i = 1; i < arr.length; i++) {
        int key = arr[i];
        int j = i - 1;
        while (j >= 0 && arr[j] > key) {
            arr[j + 1] = arr[j];
            j--;
        }
        arr[j + 1] = key;
    }
}`,
    },
    "Selection Sort": {
        name: "Selection Sort",
        complexity: "O(n²)",
        description: "Selects minimum element repeatedly",
        code: `public static void selectionSort(int[] arr) {
    for (int i = 0; i < arr.length - 1; i++) {
        int minIdx = i;
        for (int j = i + 1; j < arr.length; j++) {
            if (arr[j] < arr[minIdx]) {
                minIdx = j;
            }
        }
        swap(arr, i, minIdx);
    }
}`,
    },
    "Bucket Sort": {
        name: "Bucket Sort",
        complexity: "O(n+k)",
        description: "Distributes elements into buckets",
        code: `public static void bucketSort(int[] arr, int k) {
    List<List<Integer>> buckets = new ArrayList<>();
    for (int i = 0; i < k; i++) buckets.add(new ArrayList<>());
    
    int max = Arrays.stream(arr).max().orElse(0);
    for (int num : arr) {
        int bucketIdx = (num * k) / (max + 1);
        buckets.get(bucketIdx).add(num);
    }
    
    for (List<Integer> bucket : buckets) {
        Collections.sort(bucket);
    }
    
    int idx = 0;
    for (List<Integer> bucket : buckets) {
        for (int num : bucket) {
            arr[idx++] = num;
        }
    }
}`,
    },
    // Graph Algorithms
    "Euler Tour": {
        name: "Euler Tour",
        complexity: "O(E)",
        description: "Visits every edge exactly once",
        code: `public void eulerTour(int u, List<List<Integer>> graph, List<Integer> path) {
    while (!graph.get(u).isEmpty()) {
        int v = graph.get(u).remove(0);
        graph.get(v).remove(Integer.valueOf(u));
        eulerTour(v, graph, path);
    }
    path.add(u);
}`,
    },
    // Dynamic Programming
    "LIS": {
        name: "LIS",
        complexity: "O(n²)",
        description: "Longest Increasing Subsequence",
        code: `public int lis(int[] nums) {
    int n = nums.length;
    int[] dp = new int[n];
    Arrays.fill(dp, 1);
    
    for (int i = 1; i < n; i++) {
        for (int j = 0; j < i; j++) {
            if (nums[j] < nums[i]) {
                dp[i] = Math.max(dp[i], dp[j] + 1);
            }
        }
    }
    return Arrays.stream(dp).max().orElse(0);
}`,
    },
    "Max Subarray": {
        name: "Max Subarray",
        complexity: "O(n)",
        description: "Maximum sum contiguous subarray (Kadane's)",
        code: `public int maxSubarray(int[] nums) {
    int maxSoFar = nums[0];
    int maxEndingHere = nums[0];
    
    for (int i = 1; i < nums.length; i++) {
        maxEndingHere = Math.max(nums[i], maxEndingHere + nums[i]);
        maxSoFar = Math.max(maxSoFar, maxEndingHere);
    }
    return maxSoFar;
}`,
    },
    "Subset Sum": {
        name: "Subset Sum",
        complexity: "O(n·S)",
        description: "Subset summing to target S",
        code: `public boolean subsetSum(int[] nums, int target) {
    boolean[][] dp = new boolean[nums.length + 1][target + 1];
    for (int i = 0; i <= nums.length; i++) dp[i][0] = true;
    
    for (int i = 1; i <= nums.length; i++) {
        for (int j = 1; j <= target; j++) {
            if (nums[i - 1] > j) {
                dp[i][j] = dp[i - 1][j];
            } else {
                dp[i][j] = dp[i - 1][j] || dp[i - 1][j - nums[i - 1]];
            }
        }
    }
    return dp[nums.length][target];
}`,
    },
    "Matrix Chain": {
        name: "Matrix Chain",
        complexity: "O(n³)",
        description: "Optimal matrix multiplication order",
        code: `public int matrixChainOrder(int[] p) {
    int n = p.length - 1;
    int[][] dp = new int[n + 1][n + 1];
    
    for (int len = 2; len <= n; len++) {
        for (int i = 1; i <= n - len + 1; i++) {
            int j = i + len - 1;
            dp[i][j] = Integer.MAX_VALUE;
            for (int k = i; k < j; k++) {
                int cost = dp[i][k] + dp[k + 1][j] + p[i - 1] * p[k] * p[j];
                dp[i][j] = Math.min(dp[i][j], cost);
            }
        }
    }
    return dp[1][n];
}`,
    },
    "Jump Game": {
        name: "Jump Game",
        complexity: "O(n)",
        description: "Minimum jumps to reach end",
        code: `public int jump(int[] nums) {
    int jumps = 0, farthest = 0, end = 0;
    for (int i = 0; i < nums.length - 1; i++) {
        farthest = Math.max(farthest, i + nums[i]);
        if (i == end) {
            jumps++;
            end = farthest;
        }
    }
    return jumps;
}`,
    },
    // Data Structures
    "Union Find": {
        name: "Union Find",
        complexity: "O(α(n))",
        description: "Path Compression & Union by Rank",
        code: `class UnionFind {
    private int[] parent, rank;
    
    public UnionFind(int n) {
        parent = new int[n];
        rank = new int[n];
        for (int i = 0; i < n; i++) parent[i] = i;
    }
    
    public int find(int x) {
        if (parent[x] != x) {
            parent[x] = find(parent[x]); // Path compression
        }
        return parent[x];
    }
    
    public void union(int x, int y) {
        int rootX = find(x), rootY = find(y);
        if (rootX == rootY) return;
        if (rank[rootX] < rank[rootY]) {
            parent[rootX] = rootY;
        } else if (rank[rootX] > rank[rootY]) {
            parent[rootY] = rootX;
        } else {
            parent[rootY] = rootX;
            rank[rootX]++;
        }
    }
}`,
    },
    "2-3 Tree": {
        name: "2-3 Tree",
        complexity: "O(log n)",
        description: "Balanced Tree Structure",
        code: `class Node23 {
    int[] keys = new int[2];
    Node23[] children = new Node23[3];
    int keyCount = 0;
    boolean isLeaf;
}

public Node23 search(Node23 root, int key) {
    if (root == null) return null;
    int i = 0;
    while (i < root.keyCount && key > root.keys[i]) i++;
    if (i < root.keyCount && key == root.keys[i]) return root;
    if (root.isLeaf) return null;
    return search(root.children[i], key);
}`,
    },
    "Stack": {
        name: "Stack",
        complexity: "O(1)",
        description: "LIFO (Last In First Out)",
        code: `class Stack {
    private int[] arr;
    private int top;
    
    public Stack(int size) {
        arr = new int[size];
        top = -1;
    }
    
    public void push(int x) {
        if (top == arr.length - 1) throw new StackOverflowError();
        arr[++top] = x;
    }
    
    public int pop() {
        if (top == -1) throw new EmptyStackException();
        return arr[top--];
    }
    
    public int peek() {
        if (top == -1) throw new EmptyStackException();
        return arr[top];
    }
}`,
    },
    "Queue": {
        name: "Queue",
        complexity: "O(1)",
        description: "FIFO (First In First Out)",
        code: `class Queue {
    private int[] arr;
    private int front, rear, size;
    
    public Queue(int capacity) {
        arr = new int[capacity];
        front = 0;
        rear = -1;
        size = 0;
    }
    
    public void enqueue(int x) {
        if (size == arr.length) throw new IllegalStateException();
        rear = (rear + 1) % arr.length;
        arr[rear] = x;
        size++;
    }
    
    public int dequeue() {
        if (size == 0) throw new IllegalStateException();
        int x = arr[front];
        front = (front + 1) % arr.length;
        size--;
        return x;
    }
}`,
    }
};

export const algorithmGroups = [
  {
      name: "Basics & Arithmetic",
      algorithms: [
          { name: "Karatsuba", complexity: "O(n^1.585)", description: "Fast multiplication for large numbers" },
          { name: "Celebrity Problem", complexity: "O(n)", description: "Finding a person known by everyone" },
          { name: "Pasture Break", complexity: "O(d)", description: "Nearsighted Cow search" },
      ]
  },
  {
      name: "Search & Selection",
      algorithms: [
          { name: "Linear Search", complexity: "O(n)", description: "Simple iteration through elements" },
          { name: "Binary Search", complexity: "O(log n)", description: "Divide & Conquer on sorted arrays" },
          { name: "QuickSelect", complexity: "O(n)", description: "Find k-th smallest element" },
          { name: "Median of Medians", complexity: "O(n)", description: "Deterministic pivot selection" },
      ]
  },
  {
      name: "Sorting",
      algorithms: [
          { name: "Bubble Sort", complexity: "O(n²)", description: "Simple swapping of adjacent elements" },
          { name: "Insertion Sort", complexity: "O(n²)", description: "Efficient for small/nearly sorted data" },
          { name: "Selection Sort", complexity: "O(n²)", description: "Selects minimum element repeatedly" },
          { name: "Merge Sort", complexity: "O(n log n)", description: "Stable Divide & Conquer" },
          { name: "Quick Sort", complexity: "O(n log n)", description: "Divide & Conquer with random pivot" },
          { name: "Heap Sort", complexity: "O(n log n)", description: "Uses Binary Heap structure" },
          { name: "Bucket Sort", complexity: "O(n+k)", description: "Distributes elements into buckets" },
      ]
  },
  {
      name: "Graph Algorithms",
      algorithms: [
          { name: "BFS", complexity: "O(V + E)", description: "Breadth-First Search traversal" },
          { name: "DFS", complexity: "O(V + E)", description: "Depth-First Search traversal" },
          { name: "Dijkstra", complexity: "O(E log V)", description: "Shortest path with non-negative weights" },
          { name: "Bellman-Ford", complexity: "O(V·E)", description: "Handles negative weights" },
          { name: "Floyd-Warshall", complexity: "O(V³)", description: "All-pairs shortest paths" },
          { name: "Euler Tour", complexity: "O(E)", description: "Visits every edge exactly once" },
      ]
  },
  {
      name: "Dynamic Programming",
      algorithms: [
          { name: "Fibonacci", complexity: "O(n)", description: "Memoization / Tabulation" },
          { name: "Max Subarray", complexity: "O(n)", description: "Maximum sum contiguous subarray" },
          { name: "LCS", complexity: "O(m·n)", description: "Longest Common Subsequence" },
          { name: "Edit Distance", complexity: "O(m·n)", description: "Levenshtein Distance" },
          { name: "Knapsack (0/1)", complexity: "O(n·W)", description: "Maximize value with weight limit" },
          { name: "LIS", complexity: "O(n²)", description: "Longest Increasing Subsequence" },
          { name: "Subset Sum", complexity: "O(n·S)", description: "Subset summing to target S" },
          { name: "Matrix Chain", complexity: "O(n³)", description: "Optimal matrix multiplication order" },
          { name: "Jump Game", complexity: "O(n)", description: "Minimum jumps to reach end" },
      ]
  },
  {
      name: "Data Structures",
      algorithms: [
          { name: "Stack", complexity: "O(1)", description: "LIFO (Last In First Out)" },
          { name: "Queue", complexity: "O(1)", description: "FIFO (First In First Out)" },
          { name: "Binary Search Tree", complexity: "O(log n)", description: "Search, Insert, Delete operations" },
          { name: "Min-Heap (PQ)", complexity: "O(log n)", description: "Priority Queue implementation" },
          { name: "Union Find", complexity: "O(α(n))", description: "Path Compression & Union by Rank" },
          { name: "2-3 Tree", complexity: "O(log n)", description: "Balanced Tree Structure" },
      ]
  },
];
