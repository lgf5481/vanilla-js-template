/**
 * 进程内存 LRU 缓存（手写 Map + 双向链表，零依赖）。
 * 用于缓存 D1/Turso 高延迟查询结果，TTL 可按查询类型配置。
 */

class Node {
  constructor(key, value) {
    this.key = key;
    this.value = value;
    this.prev = null;
    this.next = null;
    this.expiresAt = 0;
  }
}

export class LRUCache {
  /**
   * @param {number} capacity 最大条目数
   * @param {number} defaultTtlMs 默认 TTL（毫秒）
   */
  constructor(capacity = 100, defaultTtlMs = 60_000) {
    this.capacity = capacity;
    this.defaultTtlMs = defaultTtlMs;
    this.map = new Map(); // key -> Node
    this.head = new Node('__head__', null);
    this.tail = new Node('__tail__', null);
    this.head.next = this.tail;
    this.tail.prev = this.head;
  }

  get size() {
    return this.map.size;
  }

  get(key) {
    const node = this.map.get(key);
    if (!node) return undefined;
    if (Date.now() > node.expiresAt) {
      this._remove(node);
      this.map.delete(key);
      return undefined;
    }
    this._moveToHead(node);
    return node.value;
  }

  set(key, value, ttlMs = this.defaultTtlMs) {
    let node = this.map.get(key);
    if (node) {
      node.value = value;
      node.expiresAt = Date.now() + ttlMs;
      this._moveToHead(node);
    } else {
      node = new Node(key, value);
      node.expiresAt = Date.now() + ttlMs;
      this.map.set(key, node);
      this._addToHead(node);
      if (this.map.size > this.capacity) {
        const last = this.tail.prev;
        this._remove(last);
        this.map.delete(last.key);
      }
    }
    return value;
  }

  delete(key) {
    const node = this.map.get(key);
    if (node) {
      this._remove(node);
      this.map.delete(key);
      return true;
    }
    return false;
  }

  clear() {
    this.map.clear();
    this.head.next = this.tail;
    this.tail.prev = this.head;
  }

  _remove(node) {
    node.prev.next = node.next;
    node.next.prev = node.prev;
  }

  _addToHead(node) {
    node.prev = this.head;
    node.next = this.head.next;
    this.head.next.prev = node;
    this.head.next = node;
  }

  _moveToHead(node) {
    this._remove(node);
    this._addToHead(node);
  }
}
