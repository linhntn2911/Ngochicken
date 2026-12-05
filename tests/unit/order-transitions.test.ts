import { describe, expect, it } from 'vitest';
import {
  ALLOWED_ORDER_TRANSITIONS,
  validateOrderTransition,
} from '../../src/features/orders/domain/order-transitions';

describe('order-transitions', () => {
  it('allows valid forward and rejection transitions', () => {
    expect(ALLOWED_ORDER_TRANSITIONS.new).toEqual(['confirmed', 'rejected']);
    expect(validateOrderTransition({ fromStatus: 'new', toStatus: 'confirmed' })).toEqual({
      normalizedReason: null,
    });
    expect(validateOrderTransition({ fromStatus: 'confirmed', toStatus: 'completed' })).toEqual({
      normalizedReason: null,
    });
    expect(validateOrderTransition({ fromStatus: 'confirmed', toStatus: 'preparing' })).toEqual({
      normalizedReason: null,
    });
    expect(validateOrderTransition({ fromStatus: 'preparing', toStatus: 'ready' })).toEqual({
      normalizedReason: null,
    });
    expect(validateOrderTransition({ fromStatus: 'ready', toStatus: 'completed' })).toEqual({
      normalizedReason: null,
    });
    expect(
      validateOrderTransition({
        fromStatus: 'new',
        toStatus: 'rejected',
        reason: '  Hết gà rán  ',
      }),
    ).toEqual({ normalizedReason: 'Hết gà rán' });
  });

  it('blocks backward, skipped, and terminal transitions', () => {
    expect(() =>
      validateOrderTransition({ fromStatus: 'ready', toStatus: 'preparing' }),
    ).toThrowError(expect.objectContaining({ code: 'ADMIN_ORDER_INVALID_TRANSITION' }));

    expect(() =>
      validateOrderTransition({ fromStatus: 'new', toStatus: 'ready' }),
    ).toThrowError(expect.objectContaining({ code: 'ADMIN_ORDER_INVALID_TRANSITION' }));

    expect(() =>
      validateOrderTransition({ fromStatus: 'completed', toStatus: 'new' }),
    ).toThrowError(expect.objectContaining({ code: 'ADMIN_ORDER_INVALID_TRANSITION' }));

    expect(() =>
      validateOrderTransition({ fromStatus: 'rejected', toStatus: 'confirmed' }),
    ).toThrowError(expect.objectContaining({ code: 'ADMIN_ORDER_INVALID_TRANSITION' }));
  });

  it('requires a non-empty Vietnamese rejection reason within 300 chars', () => {
    expect(() =>
      validateOrderTransition({ fromStatus: 'new', toStatus: 'rejected', reason: '   ' }),
    ).toThrowError(expect.objectContaining({ code: 'ADMIN_ORDER_REJECTION_REASON_REQUIRED' }));

    expect(() =>
      validateOrderTransition({
        fromStatus: 'new',
        toStatus: 'rejected',
        reason: 'a'.repeat(301),
      }),
    ).toThrowError(expect.objectContaining({ code: 'ADMIN_ORDER_REJECTION_REASON_REQUIRED' }));
  });
});
