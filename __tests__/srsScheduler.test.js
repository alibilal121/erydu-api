const { firstSchedule, nextSchedule, MAX_INTERVAL } = require('../services/srs/scheduler');

const NOW = Date.UTC(2026, 8, 26);
const DAY = 86400000;

describe('srs scheduler', () => {
  test('first schedule is due tomorrow with default ease', () => {
    const s = firstSchedule(true, NOW);
    expect(s).toMatchObject({ interval: 1, ease: 2.5, repetitions: 1 });
    expect(s.dueAt.getTime()).toBe(NOW + DAY);
    expect(firstSchedule(false, NOW).repetitions).toBe(0);
  });

  test('success grows interval by the new ease', () => {
    const s = nextSchedule({ interval_days: 4, ease_factor: 2.5, repetitions: 2 }, true, NOW);
    expect(s.ease).toBeCloseTo(2.55);
    expect(s.interval).toBe(10); // round(4 * 2.55)
    expect(s.repetitions).toBe(3);
  });

  test('failure resets interval and lowers ease, floored at 1.3', () => {
    const s = nextSchedule({ interval_days: 30, ease_factor: 1.4, repetitions: 5 }, false, NOW);
    expect(s).toMatchObject({ interval: 1, repetitions: 0 });
    expect(s.ease).toBeCloseTo(1.3);
  });

  test('interval is capped', () => {
    const s = nextSchedule({ interval_days: 170, ease_factor: 3.0, repetitions: 9 }, true, NOW);
    expect(s.interval).toBe(MAX_INTERVAL);
  });
});
