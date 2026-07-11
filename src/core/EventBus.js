/**
 * Minimal typed publish/subscribe event bus.
 *
 * Decouples gameplay systems (score, HUD, audio) from one another: emitters
 * don't know who listens. Framework-agnostic so it is fully unit-testable and
 * usable outside of any Phaser scene.
 */
export class EventBus {
  constructor() {
    /** @type {Map<string, Set<Function>>} */
    this._handlers = new Map();
  }

  /**
   * Subscribe to an event.
   * @param {string} event
   * @param {Function} handler
   * @returns {() => void} unsubscribe function
   */
  on(event, handler) {
    if (typeof handler !== 'function') {
      throw new TypeError('EventBus.on: handler must be a function');
    }
    let set = this._handlers.get(event);
    if (!set) {
      set = new Set();
      this._handlers.set(event, set);
    }
    set.add(handler);
    return () => this.off(event, handler);
  }

  /**
   * Subscribe to an event for a single emission.
   * @param {string} event
   * @param {Function} handler
   * @returns {() => void} unsubscribe function
   */
  once(event, handler) {
    const wrapped = (...args) => {
      this.off(event, wrapped);
      handler(...args);
    };
    return this.on(event, wrapped);
  }

  /**
   * Unsubscribe a handler. Safe to call with an unknown handler.
   * @param {string} event
   * @param {Function} handler
   */
  off(event, handler) {
    const set = this._handlers.get(event);
    if (!set) return;
    set.delete(handler);
    if (set.size === 0) this._handlers.delete(event);
  }

  /**
   * Emit an event. Handler exceptions are isolated so one bad listener cannot
   * break others or the emitting system.
   * @param {string} event
   * @param {...unknown} args
   */
  emit(event, ...args) {
    const set = this._handlers.get(event);
    if (!set) return;
    // Copy so handlers may unsubscribe during iteration.
    for (const handler of [...set]) {
      try {
        handler(...args);
      } catch (err) {
        console.error(`EventBus: handler for "${event}" threw`, err);
      }
    }
  }

  /**
   * Remove all handlers, or all handlers for one event.
   * @param {string} [event]
   */
  clear(event) {
    if (event === undefined) this._handlers.clear();
    else this._handlers.delete(event);
  }

  /**
   * Number of handlers registered for an event (test/introspection helper).
   * @param {string} event
   * @returns {number}
   */
  listenerCount(event) {
    return this._handlers.get(event)?.size ?? 0;
  }
}

/** Shared application-wide bus instance. */
export const gameEvents = new EventBus();
