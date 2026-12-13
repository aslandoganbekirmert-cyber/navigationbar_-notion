import { describe, expect, it, jest } from '@jest/globals';

jest.mock('@react-native-async-storage/async-storage', () => ({ getItem: jest.fn(), setItem: jest.fn(), removeItem: jest.fn() }));

// eslint-disable-next-line import/first -- mock önce tanımlanmalı
import { migrateSave } from '../../store/game';

describe('kayıt taşıma', () => {
  it('v1 kaydı yeni oyuna döner', () => {
    const r = migrateSave({ game: { version: 1, cash: 5 }, lastReal: 1 }, 1);
    expect(r.game.version).toBe(3);
    expect(r.game.profile.started).toBe(false);
  });
  it('v2 kaydı (2 dakikalık gün) yeni oyuna döner', () => {
    const g = migrateSave(undefined, 1).game;
    const r = migrateSave({ game: { ...g, version: 2, cash: 42 }, lastReal: 5 }, 2);
    expect(r.game.cash).toBe(0);
    expect(r.game.version).toBe(3);
  });
  it('v3 kaydı korunur', () => {
    const g = migrateSave(undefined, 1).game;
    const r = migrateSave({ game: { ...g, cash: 42 }, lastReal: 5, speed: 2 }, 3);
    expect(r.game.cash).toBe(42);
    expect(r.speed).toBe(2);
  });
});
