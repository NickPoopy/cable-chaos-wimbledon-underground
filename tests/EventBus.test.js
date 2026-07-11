import { describe, it, expect, vi } from 'vitest';
import { EventBus } from '../src/core/EventBus.js';

describe('EventBus', () => {
  it('delivers emitted events to subscribers with arguments', () => {
    const bus = new EventBus();
    const handler = vi.fn();
    bus.on('score', handler);
    bus.emit('score', 100, 'x2');
    expect(handler).toHaveBeenCalledWith(100, 'x2');
  });

  it('supports multiple subscribers for one event', () => {
    const bus = new EventBus();
    const a = vi.fn();
    const b = vi.fn();
    bus.on('tick', a);
    bus.on('tick', b);
    bus.emit('tick');
    expect(a).toHaveBeenCalledOnce();
    expect(b).toHaveBeenCalledOnce();
  });

  it('off() and the returned unsubscribe stop delivery', () => {
    const bus = new EventBus();
    const handler = vi.fn();
    const unsub = bus.on('e', handler);
    unsub();
    bus.emit('e');
    expect(handler).not.toHaveBeenCalled();
    expect(bus.listenerCount('e')).toBe(0);
  });

  it('once() fires exactly one time', () => {
    const bus = new EventBus();
    const handler = vi.fn();
    bus.once('boom', handler);
    bus.emit('boom');
    bus.emit('boom');
    expect(handler).toHaveBeenCalledOnce();
  });

  it('isolates exceptions so other handlers still run', () => {
    const bus = new EventBus();
    const bad = vi.fn(() => {
      throw new Error('boom');
    });
    const good = vi.fn();
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    bus.on('e', bad);
    bus.on('e', good);
    bus.emit('e');
    expect(good).toHaveBeenCalledOnce();
    spy.mockRestore();
  });

  it('allows a handler to unsubscribe during emission', () => {
    const bus = new EventBus();
    const calls = [];
    const self = () => {
      calls.push('self');
      bus.off('e', self);
    };
    bus.on('e', self);
    bus.emit('e');
    bus.emit('e');
    expect(calls).toEqual(['self']);
  });

  it('rejects non-function handlers', () => {
    const bus = new EventBus();
    // @ts-expect-error intentional misuse
    expect(() => bus.on('e', 42)).toThrow(TypeError);
  });

  it('clear() removes handlers globally or per-event', () => {
    const bus = new EventBus();
    bus.on('a', () => {});
    bus.on('b', () => {});
    bus.clear('a');
    expect(bus.listenerCount('a')).toBe(0);
    expect(bus.listenerCount('b')).toBe(1);
    bus.clear();
    expect(bus.listenerCount('b')).toBe(0);
  });
});
