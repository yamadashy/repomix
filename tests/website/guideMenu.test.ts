import { describe, expect, it } from 'vitest';
import { getGuideMenuItemIndex, getGuideMenuPosition } from '../../website/client/components/utils/guideMenu.js';

describe('getGuideMenuPosition', () => {
  const menu = { width: 308, height: 138 };

  it('aligns the menu to the right edge of the split button beside the title', () => {
    const anchor = { top: 112, bottom: 152, left: 784, right: 944 };
    expect(getGuideMenuPosition(anchor, menu, { width: 1280, height: 900 })).toEqual({ left: 636, top: 158 });
  });

  it('aligns the menu to the left of the mobile content column', () => {
    const anchor = { top: 144, bottom: 184, left: 24, right: 184 };
    expect(getGuideMenuPosition(anchor, menu, { width: 390, height: 844 })).toEqual({ left: 24, top: 190 });
  });

  it('opens above the button when there is no space below', () => {
    const anchor = { top: 210, bottom: 250, left: 24, right: 184 };
    expect(getGuideMenuPosition(anchor, menu, { width: 390, height: 300 })).toEqual({ left: 24, top: 66 });
  });

  it('keeps the menu in the viewport even when neither side has enough room', () => {
    const anchor = { top: 100, bottom: 140, left: 24, right: 184 };
    expect(getGuideMenuPosition(anchor, { width: 296, height: 138 }, { width: 320, height: 240 })).toEqual({
      left: 12,
      top: 12,
    });
  });
});

describe('getGuideMenuItemIndex', () => {
  it('has no focus target in an empty menu', () => {
    expect(getGuideMenuItemIndex('ArrowDown', -1, 0)).toBeNull();
  });

  it.each([
    ['ArrowDown', 0, 1],
    ['ArrowDown', 2, 0],
    ['ArrowUp', 0, 2],
    ['ArrowUp', -1, 2],
    ['ArrowDown', -1, 0],
    ['ArrowUp', 1, 0],
    ['Home', 1, 0],
    ['End', 1, 2],
    ['Tab', 1, null],
  ] as const)('handles %s from item %i', (key, current, expected) => {
    expect(getGuideMenuItemIndex(key, current, 3)).toBe(expected);
  });
});
