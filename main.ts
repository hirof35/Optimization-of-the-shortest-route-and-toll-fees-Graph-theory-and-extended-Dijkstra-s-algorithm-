import * as fs from 'fs';

// 辺を表す型
interface Edge {
  to: number;
  cost: bigint;
}

// 優先度付きキューに入れる状態
interface State {
  node: number;
  ticketsUsed: number;
  cost: bigint;
}

// 最小ヒープ（優先度付きキュー）の実装
class MinHeap {
  private heap: State[] = [];

  get size(): number {
    return this.heap.length;
  }

  push(val: State): void {
    this.heap.push(val);
    this.bubbleUp(this.heap.length - 1);
  }

  pop(): State | undefined {
    if (this.heap.length === 0) return undefined;
    const top = this.heap[0];
    const bottom = this.heap.pop()!;
    if (this.heap.length > 0) {
      this.heap[0] = bottom;
      this.sinkDown(0);
    }
    return top;
  }

  private bubbleUp(index: number): void {
    while (index > 0) {
      const parentIndex = (index - 1) >> 1;
      if (this.heap[parentIndex].cost <= this.heap[index].cost) break;
      [this.heap[parentIndex], this.heap[index]] = [this.heap[index], this.heap[parentIndex]];
      index = parentIndex;
    }
  }

  private sinkDown(index: number): void {
    const length = this.heap.length;
    while (true) {
      const left = (index << 1) + 1;
      const right = left + 1;
      let smallest = index;

      if (left < length && this.heap[left].cost < this.heap[smallest].cost) {
        smallest = left;
      }
      if (right < length && this.heap[right].cost < this.heap[smallest].cost) {
        smallest = right;
      }
      if (smallest === index) break;

      [this.heap[smallest], this.heap[index]] = [this.heap[index], this.heap[smallest]];
      index = smallest;
    }
  }
}

function solve(): void {
  // 標準入力からすべてのデータを読み込む
  const input = fs.readFileSync(0, 'utf-8').trim().split(/\s+/);
  if (input.length === 0 || input[0] === '') return;

  let ptr = 0;
  const N = Number(input[ptr++]);
  const M = Number(input[ptr++]);
  const K = Number(input[ptr++]);

  // グラフの構築（1-indexed）
  const graph: Edge[][] = Array.from({ length: N + 1 }, () => []);
  for (let i = 0; i < M; i++) {
    const u = Number(input[ptr++]);
    const v = Number(input[ptr++]);
    const c = BigInt(input[ptr++]);
    graph[u].push({ to: v, cost: c });
    graph[v].push({ to: u, cost: c });
  }

  // dist[u][k]: 都市uに通行券をk枚使って到達する最小時間
  const INF = 10n ** 18n;
  const dist: bigint[][] = Array.from({ length: N + 1 }, () => Array(K + 1).fill(INF));

  const pq = new MinHeap();
  dist[1][0] = 0n;
  pq.push({ node: 1, ticketsUsed: 0, cost: 0n });

  while (pq.size > 0) {
    const { node: u, ticketsUsed: k, cost: d } = pq.pop()!;

    // すでに短い経路が見つかっている場合はスキップ
    if (d > dist[u][k]) continue;

    for (const edge of graph[u]) {
      const v = edge.to;

      // 1. 通常通り通行料（時間）を払って移動する場合
      const nextCostNormal = d + edge.cost;
      if (nextCostNormal < dist[v][k]) {
        dist[v][k] = nextCostNormal;
        pq.push({ node: v, ticketsUsed: k, cost: nextCostNormal });
      }

      // 2. 無料通行券を1枚使って0分で移動する場合
      if (k + 1 <= K && d < dist[v][k + 1]) {
        dist[v][k + 1] = d;
        pq.push({ node: v, ticketsUsed: k + 1, cost: d });
      }
    }
  }

  // 都市Nに到達する最小時間を全チケット消費枚数(0〜K)から探す
  let ans = INF;
  for (let k = 0; k <= K; k++) {
    if (dist[N][k] < ans) {
      ans = dist[N][k];
    }
  }

  console.log(ans.toString());
}

solve();
