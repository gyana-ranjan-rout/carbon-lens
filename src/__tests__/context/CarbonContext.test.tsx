import React, { useEffect } from 'react';
import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CarbonProvider, useCarbon } from '@/context/CarbonContext';

// Suppress console.error for the "throws outside provider" test
const originalConsoleError = console.error;

const EMPTY_STATE = JSON.stringify({
  activities: [],
  profile: { name: 'Eco Explorer', weeklyGoalKg: 50, monthlyGoalKg: 200, joinDate: '2025-01-01', streak: 0 },
  challengeProgress: [],
});

beforeEach(() => {
  jest.useFakeTimers();
  // Clear all localStorage mock calls
  (window.localStorage.getItem as jest.Mock).mockReset();
  (window.localStorage.setItem as jest.Mock).mockReset();
  // Return empty state from getItem to avoid sample data generation
  (window.localStorage.getItem as jest.Mock).mockReturnValue(EMPTY_STATE);
});

afterEach(() => {
  jest.useRealTimers();
  console.error = originalConsoleError;
});

// ─── Test helper component that exposes context values ─────────
function TestConsumer({ onContext }: { onContext: (ctx: ReturnType<typeof useCarbon>) => void }) {
  const ctx = useCarbon();
  useEffect(() => {
    onContext(ctx);
  });
  return <div data-testid="consumer">loaded</div>;
}

// Helper to render with provider and wait for load
function renderWithProvider(ui: React.ReactElement) {
  const result = render(<CarbonProvider>{ui}</CarbonProvider>);
  // CarbonProvider uses useEffect to load state, trigger it
  act(() => { jest.runAllTimers(); });
  return result;
}

describe('CarbonContext', () => {
  // ─── CarbonProvider ─────────────────────────────────────────
  describe('CarbonProvider', () => {
    it('renders children after loading', () => {
      renderWithProvider(<div data-testid="child">Hello</div>);
      expect(screen.getByTestId('child')).toBeInTheDocument();
    });

    // React 19 batches useEffect execution with fake timers, so the
    // intermediate loading state is not observable in jsdom tests.
    it.skip('shows loading state initially (React 19 batching)', () => {
      (window.localStorage.getItem as jest.Mock).mockReturnValue(null);
      const { container } = render(
        <CarbonProvider>
          <div data-testid="child">Hello</div>
        </CarbonProvider>
      );
      const loadingEl = container.querySelector('[role="status"]');
      expect(loadingEl).toBeTruthy();
    });
  });

  // ─── useCarbon outside provider ─────────────────────────────
  describe('useCarbon', () => {
    it('throws when used outside CarbonProvider', () => {
      console.error = jest.fn(); // Suppress React error boundary logs
      function BadComponent() {
        useCarbon();
        return <div />;
      }
      expect(() => render(<BadComponent />)).toThrow(
        'useCarbon must be used within a CarbonProvider'
      );
    });
  });

  // ─── addActivity ────────────────────────────────────────────
  describe('addActivity', () => {
    it('adds an activity to the activities list', () => {
      let capturedCtx: ReturnType<typeof useCarbon> | null = null;

      function Tester() {
        const ctx = useCarbon();
        capturedCtx = ctx;
        return (
          <div>
            <span data-testid="count">{ctx.activities.length}</span>
            <button onClick={() => ctx.addActivity('car-drive', 10)}>Add</button>
          </div>
        );
      }

      renderWithProvider(<Tester />);

      const initialCount = parseInt(screen.getByTestId('count').textContent || '0');

      act(() => {
        screen.getByText('Add').click();
      });

      const newCount = parseInt(screen.getByTestId('count').textContent || '0');
      expect(newCount).toBe(initialCount + 1);
    });

    it('calculates emissions correctly when adding', () => {
      let lastActivity: any = null;

      function Tester() {
        const ctx = useCarbon();
        lastActivity = ctx.activities[ctx.activities.length - 1];
        return (
          <div>
            <button onClick={() => ctx.addActivity('car-drive', 10)}>Add</button>
            <span data-testid="emissions">{lastActivity?.emissions ?? 'none'}</span>
          </div>
        );
      }

      renderWithProvider(<Tester />);

      act(() => {
        screen.getByText('Add').click();
      });

      // car-drive factor=0.21, qty=10, emissions = 2.1
      expect(screen.getByTestId('emissions').textContent).toBe('2.1');
    });
  });

  // ─── removeActivity ─────────────────────────────────────────
  describe('removeActivity', () => {
    it('removes an activity from the list', () => {
      function Tester() {
        const ctx = useCarbon();
        return (
          <div>
            <span data-testid="count">{ctx.activities.length}</span>
            <button onClick={() => ctx.addActivity('car-drive', 5)}>Add</button>
            <button onClick={() => {
              if (ctx.activities.length > 0) {
                ctx.removeActivity(ctx.activities[ctx.activities.length - 1].id);
              }
            }}>Remove</button>
          </div>
        );
      }

      renderWithProvider(<Tester />);

      act(() => { screen.getByText('Add').click(); });
      const countAfterAdd = parseInt(screen.getByTestId('count').textContent || '0');

      act(() => { screen.getByText('Remove').click(); });
      const countAfterRemove = parseInt(screen.getByTestId('count').textContent || '0');

      expect(countAfterRemove).toBe(countAfterAdd - 1);
    });
  });

  // ─── getTodayEmissions ──────────────────────────────────────
  describe('getTodayEmissions', () => {
    it('returns the sum of emissions for today', () => {
      function Tester() {
        const ctx = useCarbon();
        return (
          <div>
            <span data-testid="today">{ctx.getTodayEmissions()}</span>
            <button onClick={() => ctx.addActivity('car-drive', 10)}>Add</button>
          </div>
        );
      }

      renderWithProvider(<Tester />);

      // Initial state is empty, so today's emissions should be 0
      expect(parseFloat(screen.getByTestId('today').textContent || '0')).toBe(0);

      act(() => { screen.getByText('Add').click(); });
      act(() => { screen.getByText('Add').click(); });

      // 2 activities × 2.1 each = 4.2
      expect(parseFloat(screen.getByTestId('today').textContent || '0')).toBeCloseTo(4.2, 1);
    });
  });

  // ─── getWeekEmissions ───────────────────────────────────────
  describe('getWeekEmissions', () => {
    it('includes activities from the last 7 days', () => {
      function Tester() {
        const ctx = useCarbon();
        return (
          <div>
            <span data-testid="week">{ctx.getWeekEmissions()}</span>
            <button onClick={() => ctx.addActivity('car-drive', 10)}>Add Today</button>
          </div>
        );
      }

      renderWithProvider(<Tester />);

      act(() => { screen.getByText('Add Today').click(); });

      const weekEmissions = parseFloat(screen.getByTestId('week').textContent || '0');
      expect(weekEmissions).toBeGreaterThanOrEqual(2.1);
    });
  });

  // ─── getEmissionsByCategory ─────────────────────────────────
  describe('getEmissionsByCategory', () => {
    it('groups emissions by category', () => {
      function Tester() {
        const ctx = useCarbon();
        const byCategory = ctx.getEmissionsByCategory(30);
        return (
          <div>
            <span data-testid="transport">{byCategory.transport}</span>
            <span data-testid="food">{byCategory.food}</span>
            <button onClick={() => ctx.addActivity('car-drive', 10)}>Add Transport</button>
            <button onClick={() => ctx.addActivity('beef-meal', 1)}>Add Food</button>
          </div>
        );
      }

      renderWithProvider(<Tester />);

      // Start from clean state
      expect(parseFloat(screen.getByTestId('transport').textContent || '0')).toBe(0);

      act(() => { screen.getByText('Add Transport').click(); });
      act(() => { screen.getByText('Add Food').click(); });

      expect(parseFloat(screen.getByTestId('transport').textContent || '0')).toBeCloseTo(2.1, 1);
      expect(parseFloat(screen.getByTestId('food').textContent || '0')).toBeCloseTo(7, 0);
    });

    it('returns zero for categories with no activities', () => {
      function Tester() {
        const ctx = useCarbon();
        const byCategory = ctx.getEmissionsByCategory(30);
        return (
          <div>
            <span data-testid="shopping">{byCategory.shopping}</span>
            <span data-testid="waste">{byCategory.waste}</span>
          </div>
        );
      }

      renderWithProvider(<Tester />);

      expect(screen.getByTestId('shopping').textContent).toBe('0');
      expect(screen.getByTestId('waste').textContent).toBe('0');
    });
  });

  // ─── localStorage persistence ───────────────────────────────
  describe('localStorage persistence', () => {
    it('reads from localStorage on mount', () => {
      const savedState = {
        activities: [],
        profile: { name: 'Test User', weeklyGoalKg: 30, monthlyGoalKg: 120, joinDate: '2025-01-01', streak: 5 },
        challengeProgress: [],
      };
      (window.localStorage.getItem as jest.Mock).mockReturnValue(JSON.stringify(savedState));

      function Tester() {
        const ctx = useCarbon();
        return <span data-testid="name">{ctx.profile.name}</span>;
      }

      renderWithProvider(<Tester />);

      expect(screen.getByTestId('name').textContent).toBe('Test User');
    });

    it('writes to localStorage on state changes', () => {
      function Tester() {
        const ctx = useCarbon();
        return <button onClick={() => ctx.addActivity('car-drive', 5)}>Add</button>;
      }

      renderWithProvider(<Tester />);

      // localStorage.setItem is called during initial load
      const initialCallCount = (window.localStorage.setItem as jest.Mock).mock.calls.length;

      act(() => { screen.getByText('Add').click(); });

      // Should have called setItem more times
      expect((window.localStorage.setItem as jest.Mock).mock.calls.length).toBeGreaterThan(initialCallCount);
    });
  });

  // ─── updateProfile ──────────────────────────────────────────
  describe('updateProfile', () => {
    it('updates the user profile', () => {
      function Tester() {
        const ctx = useCarbon();
        return (
          <div>
            <span data-testid="name">{ctx.profile.name}</span>
            <span data-testid="goal">{ctx.profile.weeklyGoalKg}</span>
            <button onClick={() => ctx.updateProfile({ name: 'Green Warrior', weeklyGoalKg: 35 })}>
              Update
            </button>
          </div>
        );
      }

      renderWithProvider(<Tester />);

      act(() => { screen.getByText('Update').click(); });

      expect(screen.getByTestId('name').textContent).toBe('Green Warrior');
      expect(screen.getByTestId('goal').textContent).toBe('35');
    });

    it('preserves fields not included in update', () => {
      function Tester() {
        const ctx = useCarbon();
        return (
          <div>
            <span data-testid="name">{ctx.profile.name}</span>
            <span data-testid="monthlyGoal">{ctx.profile.monthlyGoalKg}</span>
            <button onClick={() => ctx.updateProfile({ name: 'New Name' })}>Update</button>
          </div>
        );
      }

      renderWithProvider(<Tester />);

      const originalMonthlyGoal = screen.getByTestId('monthlyGoal').textContent;

      act(() => { screen.getByText('Update').click(); });

      expect(screen.getByTestId('name').textContent).toBe('New Name');
      // monthlyGoalKg should remain unchanged
      expect(screen.getByTestId('monthlyGoal').textContent).toBe(originalMonthlyGoal);
    });
  });

  // ─── startChallenge ─────────────────────────────────────────
  describe('startChallenge', () => {
    it('adds a new challenge progress entry', () => {
      function Tester() {
        const ctx = useCarbon();
        const challenge = ctx.challengeProgress.find(c => c.challengeId === 'ch-3');
        return (
          <div>
            <span data-testid="found">{challenge ? 'yes' : 'no'}</span>
            <span data-testid="active">{challenge?.isActive ? 'true' : 'false'}</span>
            <span data-testid="days">{challenge?.completedDays ?? -1}</span>
            <button onClick={() => ctx.startChallenge('ch-3')}>Start</button>
          </div>
        );
      }

      renderWithProvider(<Tester />);

      act(() => { screen.getByText('Start').click(); });

      expect(screen.getByTestId('found').textContent).toBe('yes');
      expect(screen.getByTestId('active').textContent).toBe('true');
      expect(screen.getByTestId('days').textContent).toBe('0');
    });
  });

  // ─── incrementChallenge ─────────────────────────────────────
  describe('incrementChallenge', () => {
    it('increments completedDays on a started challenge', () => {
      function Tester() {
        const ctx = useCarbon();
        const challenge = ctx.challengeProgress.find(c => c.challengeId === 'ch-3');
        return (
          <div>
            <span data-testid="days">{challenge?.completedDays ?? -1}</span>
            <button onClick={() => ctx.startChallenge('ch-3')}>Start</button>
            <button onClick={() => ctx.incrementChallenge('ch-3')}>Increment</button>
          </div>
        );
      }

      renderWithProvider(<Tester />);

      act(() => { screen.getByText('Start').click(); });
      expect(screen.getByTestId('days').textContent).toBe('0');

      act(() => { screen.getByText('Increment').click(); });
      expect(screen.getByTestId('days').textContent).toBe('1');

      act(() => { screen.getByText('Increment').click(); });
      expect(screen.getByTestId('days').textContent).toBe('2');
    });
  });

  // ─── completeChallenge ──────────────────────────────────────
  describe('completeChallenge', () => {
    it('sets isActive to false', () => {
      function Tester() {
        const ctx = useCarbon();
        const challenge = ctx.challengeProgress.find(c => c.challengeId === 'ch-3');
        return (
          <div>
            <span data-testid="active">{challenge?.isActive ? 'true' : 'false'}</span>
            <button onClick={() => ctx.startChallenge('ch-3')}>Start</button>
            <button onClick={() => ctx.completeChallenge('ch-3')}>Complete</button>
          </div>
        );
      }

      renderWithProvider(<Tester />);

      act(() => { screen.getByText('Start').click(); });
      expect(screen.getByTestId('active').textContent).toBe('true');

      act(() => { screen.getByText('Complete').click(); });
      expect(screen.getByTestId('active').textContent).toBe('false');
    });
  });

  // ─── localStorage: first visit generates sample data ────────
  describe('localStorage first visit', () => {
    it('generates sample data when localStorage returns null', () => {
      // Return null so loadState() takes the generateSampleData branch
      (window.localStorage.getItem as jest.Mock).mockReturnValue(null);

      function Tester() {
        const ctx = useCarbon();
        return (
          <div>
            <span data-testid="count">{ctx.activities.length}</span>
            <span data-testid="challenges">{ctx.challengeProgress.length}</span>
          </div>
        );
      }

      renderWithProvider(<Tester />);

      // generateSampleData creates 31 days × 2-4 activities per day
      const count = parseInt(screen.getByTestId('count').textContent || '0');
      expect(count).toBeGreaterThan(0);

      // Default challenge progress should include ch-1 and ch-4
      const challenges = parseInt(screen.getByTestId('challenges').textContent || '0');
      expect(challenges).toBe(2);
    });

    it('persists the generated sample data to localStorage', () => {
      (window.localStorage.getItem as jest.Mock).mockReturnValue(null);

      function Tester() {
        const ctx = useCarbon();
        return <span data-testid="count">{ctx.activities.length}</span>;
      }

      renderWithProvider(<Tester />);

      // safeLocalStorageSet should have been called with the generated state
      expect(window.localStorage.setItem).toHaveBeenCalled();
      const calls = (window.localStorage.setItem as jest.Mock).mock.calls;
      // At least one call should be for the 'carbonlens-state' key
      const stateCall = calls.find((c: any[]) => c[0] === 'carbonlens-state');
      expect(stateCall).toBeTruthy();
    });
  });

  // ─── localStorage: loads saved state with activities ────────
  describe('localStorage with saved activities', () => {
    it('restores activities from localStorage', () => {
      const today = new Date().toISOString().split('T')[0];
      const savedState = {
        activities: [
          { id: 'saved-1', templateId: 'car-drive', quantity: 15, date: today, emissions: 3.15 },
          { id: 'saved-2', templateId: 'beef-meal', quantity: 2, date: today, emissions: 14 },
        ],
        profile: { name: 'Saved User', weeklyGoalKg: 40, monthlyGoalKg: 160, joinDate: '2025-06-01', streak: 10 },
        challengeProgress: [
          { challengeId: 'ch-2', startDate: '2025-06-01', completedDays: 4, isActive: true },
        ],
      };
      (window.localStorage.getItem as jest.Mock).mockReturnValue(JSON.stringify(savedState));

      function Tester() {
        const ctx = useCarbon();
        return (
          <div>
            <span data-testid="count">{ctx.activities.length}</span>
            <span data-testid="name">{ctx.profile.name}</span>
            <span data-testid="streak">{ctx.profile.streak}</span>
            <span data-testid="ch-count">{ctx.challengeProgress.length}</span>
          </div>
        );
      }

      renderWithProvider(<Tester />);

      expect(screen.getByTestId('count').textContent).toBe('2');
      expect(screen.getByTestId('name').textContent).toBe('Saved User');
      expect(screen.getByTestId('streak').textContent).toBe('10');
      expect(screen.getByTestId('ch-count').textContent).toBe('1');
    });
  });

  // ─── addActivity validation ─────────────────────────────────
  describe('addActivity validation', () => {
    it('rejects an invalid template ID', () => {
      const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});

      function Tester() {
        const ctx = useCarbon();
        return (
          <div>
            <span data-testid="count">{ctx.activities.length}</span>
            <button onClick={() => ctx.addActivity('nonexistent-template', 10)}>Add Bad</button>
          </div>
        );
      }

      renderWithProvider(<Tester />);
      const before = screen.getByTestId('count').textContent;

      act(() => { screen.getByText('Add Bad').click(); });

      expect(screen.getByTestId('count').textContent).toBe(before);
      expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('Invalid template ID'));
      warnSpy.mockRestore();
    });

    it('rejects a zero or negative quantity', () => {
      const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});

      function Tester() {
        const ctx = useCarbon();
        return (
          <div>
            <span data-testid="count">{ctx.activities.length}</span>
            <button onClick={() => ctx.addActivity('car-drive', 0)}>Add Zero</button>
            <button onClick={() => ctx.addActivity('car-drive', -5)}>Add Neg</button>
          </div>
        );
      }

      renderWithProvider(<Tester />);
      const before = screen.getByTestId('count').textContent;

      act(() => { screen.getByText('Add Zero').click(); });
      expect(screen.getByTestId('count').textContent).toBe(before);

      act(() => { screen.getByText('Add Neg').click(); });
      expect(screen.getByTestId('count').textContent).toBe(before);

      expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('Invalid quantity'));
      warnSpy.mockRestore();
    });

    it('adds activity with a custom valid date', () => {
      function Tester() {
        const ctx = useCarbon();
        const last = ctx.activities[ctx.activities.length - 1];
        return (
          <div>
            <span data-testid="date">{last?.date ?? 'none'}</span>
            <button onClick={() => ctx.addActivity('car-drive', 5, '2025-06-15')}>Add Dated</button>
          </div>
        );
      }

      renderWithProvider(<Tester />);

      act(() => { screen.getByText('Add Dated').click(); });

      expect(screen.getByTestId('date').textContent).toBe('2025-06-15');
    });

    it('adds activity with a sanitized note', () => {
      function Tester() {
        const ctx = useCarbon();
        const last = ctx.activities[ctx.activities.length - 1];
        return (
          <div>
            <span data-testid="note">{last?.note ?? 'none'}</span>
            <button onClick={() => ctx.addActivity('car-drive', 5, undefined, 'My commute')}>Add Noted</button>
          </div>
        );
      }

      renderWithProvider(<Tester />);

      act(() => { screen.getByText('Add Noted').click(); });

      expect(screen.getByTestId('note').textContent).toBe('My commute');
    });
  });

  // ─── getMonthEmissions ──────────────────────────────────────
  describe('getMonthEmissions', () => {
    it('returns total emissions for the past 30 days', () => {
      const today = new Date().toISOString().split('T')[0];
      const savedState = {
        activities: [
          { id: 'm1', templateId: 'car-drive', quantity: 10, date: today, emissions: 2.1 },
          { id: 'm2', templateId: 'beef-meal', quantity: 1, date: today, emissions: 7 },
        ],
        profile: { name: 'Eco Explorer', weeklyGoalKg: 50, monthlyGoalKg: 200, joinDate: '2025-01-01', streak: 0 },
        challengeProgress: [],
      };
      (window.localStorage.getItem as jest.Mock).mockReturnValue(JSON.stringify(savedState));

      function Tester() {
        const ctx = useCarbon();
        return <span data-testid="month">{ctx.getMonthEmissions()}</span>;
      }

      renderWithProvider(<Tester />);

      expect(parseFloat(screen.getByTestId('month').textContent || '0')).toBeCloseTo(9.1, 1);
    });

    it('excludes activities older than 30 days', () => {
      const oldDate = new Date();
      oldDate.setDate(oldDate.getDate() - 45);
      const oldDateStr = oldDate.toISOString().split('T')[0];

      const savedState = {
        activities: [
          { id: 'old1', templateId: 'car-drive', quantity: 100, date: oldDateStr, emissions: 21 },
        ],
        profile: { name: 'Eco Explorer', weeklyGoalKg: 50, monthlyGoalKg: 200, joinDate: '2025-01-01', streak: 0 },
        challengeProgress: [],
      };
      (window.localStorage.getItem as jest.Mock).mockReturnValue(JSON.stringify(savedState));

      function Tester() {
        const ctx = useCarbon();
        return <span data-testid="month">{ctx.getMonthEmissions()}</span>;
      }

      renderWithProvider(<Tester />);

      expect(parseFloat(screen.getByTestId('month').textContent || '0')).toBe(0);
    });
  });

  // ─── getWeeklyData ──────────────────────────────────────────
  describe('getWeeklyData', () => {
    it('returns 7 daily entries with emissions', () => {
      // Use the same date logic as the source: getDaysAgo(0) sets local midnight,
      // then getISODate converts to UTC ISO string.
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      const todayLocal = d.toISOString().split('T')[0];

      const savedState = {
        activities: [
          { id: 'w1', templateId: 'car-drive', quantity: 10, date: todayLocal, emissions: 2.1 },
        ],
        profile: { name: 'Eco Explorer', weeklyGoalKg: 50, monthlyGoalKg: 200, joinDate: '2025-01-01', streak: 0 },
        challengeProgress: [],
      };
      (window.localStorage.getItem as jest.Mock).mockReturnValue(JSON.stringify(savedState));

      let weeklyData: { day: string; emissions: number }[] = [];

      function Tester() {
        const ctx = useCarbon();
        weeklyData = ctx.getWeeklyData();
        return <span data-testid="len">{weeklyData.length}</span>;
      }

      renderWithProvider(<Tester />);

      expect(weeklyData).toHaveLength(7);
      // Today's entry should be the last one and have emissions
      const todayEntry = weeklyData[weeklyData.length - 1];
      expect(todayEntry.emissions).toBeCloseTo(2.1, 1);
      // Each entry should have a day name
      expect(todayEntry.day).toMatch(/^(Sun|Mon|Tue|Wed|Thu|Fri|Sat)$/);
    });

    it('returns zero emissions for days with no activities', () => {
      // Empty activities
      const savedState = {
        activities: [],
        profile: { name: 'Eco Explorer', weeklyGoalKg: 50, monthlyGoalKg: 200, joinDate: '2025-01-01', streak: 0 },
        challengeProgress: [],
      };
      (window.localStorage.getItem as jest.Mock).mockReturnValue(JSON.stringify(savedState));

      let weeklyData: { day: string; emissions: number }[] = [];

      function Tester() {
        const ctx = useCarbon();
        weeklyData = ctx.getWeeklyData();
        return <span data-testid="len">{weeklyData.length}</span>;
      }

      renderWithProvider(<Tester />);

      expect(weeklyData).toHaveLength(7);
      weeklyData.forEach(d => {
        expect(d.emissions).toBe(0);
      });
    });
  });

  // ─── getMonthlyData ─────────────────────────────────────────
  describe('getMonthlyData', () => {
    it('returns 6 monthly entries', () => {
      const today = new Date().toISOString().split('T')[0];
      const savedState = {
        activities: [
          { id: 'mm1', templateId: 'car-drive', quantity: 10, date: today, emissions: 2.1 },
        ],
        profile: { name: 'Eco Explorer', weeklyGoalKg: 50, monthlyGoalKg: 200, joinDate: '2025-01-01', streak: 0 },
        challengeProgress: [],
      };
      (window.localStorage.getItem as jest.Mock).mockReturnValue(JSON.stringify(savedState));

      let monthlyData: { month: string; emissions: number }[] = [];

      function Tester() {
        const ctx = useCarbon();
        monthlyData = ctx.getMonthlyData();
        return <span data-testid="len">{monthlyData.length}</span>;
      }

      renderWithProvider(<Tester />);

      expect(monthlyData).toHaveLength(6);
      // The last entry (current month) should have emissions from today's activity
      const currentMonthEntry = monthlyData[monthlyData.length - 1];
      expect(currentMonthEntry.emissions).toBeGreaterThan(0);
      // Month names should be valid abbreviated month names
      const validMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      monthlyData.forEach(m => {
        expect(validMonths).toContain(m.month);
      });
    });

    it('places activities in the correct month buckets', () => {
      // Create activity 2 months ago
      const twoMonthsAgo = new Date();
      twoMonthsAgo.setMonth(twoMonthsAgo.getMonth() - 2);
      twoMonthsAgo.setDate(15); // mid-month to be safe
      const twoMonthsAgoStr = twoMonthsAgo.toISOString().split('T')[0];

      const today = new Date().toISOString().split('T')[0];
      const savedState = {
        activities: [
          { id: 'mm-old', templateId: 'car-drive', quantity: 50, date: twoMonthsAgoStr, emissions: 10.5 },
          { id: 'mm-new', templateId: 'car-drive', quantity: 10, date: today, emissions: 2.1 },
        ],
        profile: { name: 'Eco Explorer', weeklyGoalKg: 50, monthlyGoalKg: 200, joinDate: '2025-01-01', streak: 0 },
        challengeProgress: [],
      };
      (window.localStorage.getItem as jest.Mock).mockReturnValue(JSON.stringify(savedState));

      let monthlyData: { month: string; emissions: number }[] = [];

      function Tester() {
        const ctx = useCarbon();
        monthlyData = ctx.getMonthlyData();
        return <span data-testid="len">{monthlyData.length}</span>;
      }

      renderWithProvider(<Tester />);

      // Current month (last entry) should have 2.1
      const currentMonth = monthlyData[monthlyData.length - 1];
      expect(currentMonth.emissions).toBe(Math.round(2.1));

      // The month 2 months ago (index 3) should have 10.5 rounded
      const twoMonthsAgoEntry = monthlyData[monthlyData.length - 3];
      expect(twoMonthsAgoEntry.emissions).toBe(Math.round(10.5));
    });
  });

  // ─── getActivitiesByDate ────────────────────────────────────
  describe('getActivitiesByDate', () => {
    it('returns only activities for the specified date', () => {
      const today = new Date().toISOString().split('T')[0];
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];

      const savedState = {
        activities: [
          { id: 'abd-1', templateId: 'car-drive', quantity: 10, date: today, emissions: 2.1 },
          { id: 'abd-2', templateId: 'beef-meal', quantity: 1, date: today, emissions: 7 },
          { id: 'abd-3', templateId: 'bus-ride', quantity: 20, date: yesterdayStr, emissions: 1.78 },
        ],
        profile: { name: 'Eco Explorer', weeklyGoalKg: 50, monthlyGoalKg: 200, joinDate: '2025-01-01', streak: 0 },
        challengeProgress: [],
      };
      (window.localStorage.getItem as jest.Mock).mockReturnValue(JSON.stringify(savedState));

      let todayActivities: any[] = [];
      let yesterdayActivities: any[] = [];

      function Tester() {
        const ctx = useCarbon();
        todayActivities = ctx.getActivitiesByDate(today);
        yesterdayActivities = ctx.getActivitiesByDate(yesterdayStr);
        return <span data-testid="done">ready</span>;
      }

      renderWithProvider(<Tester />);

      expect(todayActivities).toHaveLength(2);
      expect(yesterdayActivities).toHaveLength(1);
      expect(yesterdayActivities[0].id).toBe('abd-3');
    });

    it('returns empty array for date with no activities', () => {
      let result: any[] = [];

      function Tester() {
        const ctx = useCarbon();
        result = ctx.getActivitiesByDate('2020-01-01');
        return <span data-testid="done">ready</span>;
      }

      renderWithProvider(<Tester />);

      expect(result).toHaveLength(0);
    });
  });

  // ─── getStreak ──────────────────────────────────────────────
  describe('getStreak', () => {
    it('returns the number of consecutive days with activities', () => {
      // Use getDaysAgo-equivalent logic to match source date generation
      const dates: string[] = [];
      for (let i = 0; i < 3; i++) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        d.setHours(0, 0, 0, 0);
        dates.push(d.toISOString().split('T')[0]);
      }

      const savedState = {
        activities: dates.map((date, i) => ({
          id: `streak-${i}`,
          templateId: 'car-drive',
          quantity: 5,
          date,
          emissions: 1.05,
        })),
        profile: { name: 'Eco Explorer', weeklyGoalKg: 50, monthlyGoalKg: 200, joinDate: '2025-01-01', streak: 0 },
        challengeProgress: [],
      };
      (window.localStorage.getItem as jest.Mock).mockReturnValue(JSON.stringify(savedState));

      function Tester() {
        const ctx = useCarbon();
        return <span data-testid="streak">{ctx.getStreak()}</span>;
      }

      renderWithProvider(<Tester />);

      expect(screen.getByTestId('streak').textContent).toBe('3');
    });

    it('returns 0 when there are no activities at all', () => {
      function Tester() {
        const ctx = useCarbon();
        return <span data-testid="streak">{ctx.getStreak()}</span>;
      }

      renderWithProvider(<Tester />);

      expect(screen.getByTestId('streak').textContent).toBe('0');
    });

    it('handles a streak that skips today but has yesterday', () => {
      // No activity today, but yesterday and day before: streak=0 because
      // getStreak starts from day 0 (today), if no activity on day 0 it still
      // continues (because of the `i > 0` check), but since today has nothing,
      // the loop breaks at i=0 only if i>0. Actually: at i=0 if no activity,
      // streak stays 0, then it does NOT break (since i > 0 is false at i=0).
      // At i=1 if activity, streak=1. At i=2, if activity, streak=2. At i=3, no activity, break.
      // So streak = 2 (yesterday and day before).
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      yesterday.setHours(0, 0, 0, 0);
      const dayBefore = new Date();
      dayBefore.setDate(dayBefore.getDate() - 2);
      dayBefore.setHours(0, 0, 0, 0);

      const savedState = {
        activities: [
          { id: 'sk-1', templateId: 'car-drive', quantity: 5, date: yesterday.toISOString().split('T')[0], emissions: 1.05 },
          { id: 'sk-2', templateId: 'car-drive', quantity: 5, date: dayBefore.toISOString().split('T')[0], emissions: 1.05 },
        ],
        profile: { name: 'Eco Explorer', weeklyGoalKg: 50, monthlyGoalKg: 200, joinDate: '2025-01-01', streak: 0 },
        challengeProgress: [],
      };
      (window.localStorage.getItem as jest.Mock).mockReturnValue(JSON.stringify(savedState));

      function Tester() {
        const ctx = useCarbon();
        return <span data-testid="streak">{ctx.getStreak()}</span>;
      }

      renderWithProvider(<Tester />);

      // Today (i=0): no activity, streak stays 0, but no break because i=0
      // Yesterday (i=1): activity, streak=1
      // Day before (i=2): activity, streak=2
      // i=3: no activity, break
      expect(screen.getByTestId('streak').textContent).toBe('2');
    });
  });

  // ─── startChallenge replaces existing ───────────────────────
  describe('startChallenge edge cases', () => {
    it('replaces an existing challenge with the same ID', () => {
      function Tester() {
        const ctx = useCarbon();
        const challenge = ctx.challengeProgress.find(c => c.challengeId === 'ch-3');
        return (
          <div>
            <span data-testid="days">{challenge?.completedDays ?? -1}</span>
            <span data-testid="active">{challenge?.isActive ? 'true' : 'false'}</span>
            <span data-testid="total">{ctx.challengeProgress.length}</span>
            <button onClick={() => ctx.startChallenge('ch-3')}>Start</button>
            <button onClick={() => ctx.incrementChallenge('ch-3')}>Increment</button>
          </div>
        );
      }

      renderWithProvider(<Tester />);

      // Start challenge and increment twice
      act(() => { screen.getByText('Start').click(); });
      act(() => { screen.getByText('Increment').click(); });
      act(() => { screen.getByText('Increment').click(); });
      expect(screen.getByTestId('days').textContent).toBe('2');

      const totalBefore = parseInt(screen.getByTestId('total').textContent || '0');

      // Restart the same challenge — should reset to 0 days, not duplicate
      act(() => { screen.getByText('Start').click(); });

      expect(screen.getByTestId('days').textContent).toBe('0');
      expect(screen.getByTestId('active').textContent).toBe('true');
      // Should not have duplicate entries
      expect(parseInt(screen.getByTestId('total').textContent || '0')).toBe(totalBefore);
    });

    it('ignores empty challengeId string', () => {
      function Tester() {
        const ctx = useCarbon();
        return (
          <div>
            <span data-testid="total">{ctx.challengeProgress.length}</span>
            <button onClick={() => ctx.startChallenge('')}>Start Empty</button>
          </div>
        );
      }

      renderWithProvider(<Tester />);
      const before = screen.getByTestId('total').textContent;

      act(() => { screen.getByText('Start Empty').click(); });

      expect(screen.getByTestId('total').textContent).toBe(before);
    });
  });

  // ─── completeChallenge preserves completedDays ──────────────
  describe('completeChallenge edge cases', () => {
    it('preserves completedDays when completing', () => {
      function Tester() {
        const ctx = useCarbon();
        const challenge = ctx.challengeProgress.find(c => c.challengeId === 'ch-5');
        return (
          <div>
            <span data-testid="days">{challenge?.completedDays ?? -1}</span>
            <span data-testid="active">{challenge?.isActive ? 'true' : 'false'}</span>
            <button onClick={() => ctx.startChallenge('ch-5')}>Start</button>
            <button onClick={() => ctx.incrementChallenge('ch-5')}>Increment</button>
            <button onClick={() => ctx.completeChallenge('ch-5')}>Complete</button>
          </div>
        );
      }

      renderWithProvider(<Tester />);

      act(() => { screen.getByText('Start').click(); });
      act(() => { screen.getByText('Increment').click(); });
      act(() => { screen.getByText('Increment').click(); });
      act(() => { screen.getByText('Increment').click(); });
      expect(screen.getByTestId('days').textContent).toBe('3');

      act(() => { screen.getByText('Complete').click(); });

      // completedDays should still be 3, but isActive should be false
      expect(screen.getByTestId('days').textContent).toBe('3');
      expect(screen.getByTestId('active').textContent).toBe('false');
    });
  });

  // ─── getEmissionsByCategory with multiple same-category ─────
  describe('getEmissionsByCategory advanced', () => {
    it('sums multiple activities in the same category', () => {
      const today = new Date().toISOString().split('T')[0];
      const savedState = {
        activities: [
          { id: 'ec-1', templateId: 'car-drive', quantity: 10, date: today, emissions: 2.1 },
          { id: 'ec-2', templateId: 'bus-ride', quantity: 20, date: today, emissions: 1.78 },
          { id: 'ec-3', templateId: 'train-ride', quantity: 30, date: today, emissions: 1.23 },
        ],
        profile: { name: 'Eco Explorer', weeklyGoalKg: 50, monthlyGoalKg: 200, joinDate: '2025-01-01', streak: 0 },
        challengeProgress: [],
      };
      (window.localStorage.getItem as jest.Mock).mockReturnValue(JSON.stringify(savedState));

      function Tester() {
        const ctx = useCarbon();
        const byCategory = ctx.getEmissionsByCategory(30);
        return (
          <div>
            <span data-testid="transport">{byCategory.transport}</span>
            <span data-testid="food">{byCategory.food}</span>
            <span data-testid="energy">{byCategory.energy}</span>
          </div>
        );
      }

      renderWithProvider(<Tester />);

      // All 3 are transport: 2.1 + 1.78 + 1.23 = 5.11
      const transport = parseFloat(screen.getByTestId('transport').textContent || '0');
      expect(transport).toBeCloseTo(5.11, 1);
      expect(screen.getByTestId('food').textContent).toBe('0');
      expect(screen.getByTestId('energy').textContent).toBe('0');
    });

    it('filters activities by the days parameter', () => {
      const today = new Date().toISOString().split('T')[0];
      const tenDaysAgo = new Date();
      tenDaysAgo.setDate(tenDaysAgo.getDate() - 10);
      const tenDaysAgoStr = tenDaysAgo.toISOString().split('T')[0];

      const savedState = {
        activities: [
          { id: 'ec-new', templateId: 'car-drive', quantity: 10, date: today, emissions: 2.1 },
          { id: 'ec-old', templateId: 'car-drive', quantity: 10, date: tenDaysAgoStr, emissions: 2.1 },
        ],
        profile: { name: 'Eco Explorer', weeklyGoalKg: 50, monthlyGoalKg: 200, joinDate: '2025-01-01', streak: 0 },
        challengeProgress: [],
      };
      (window.localStorage.getItem as jest.Mock).mockReturnValue(JSON.stringify(savedState));

      function Tester() {
        const ctx = useCarbon();
        // Only get last 5 days — should exclude the 10-day-old activity
        const byCategory = ctx.getEmissionsByCategory(5);
        return <span data-testid="transport">{byCategory.transport}</span>;
      }

      renderWithProvider(<Tester />);

      const transport = parseFloat(screen.getByTestId('transport').textContent || '0');
      expect(transport).toBeCloseTo(2.1, 1);
    });
  });

  // ─── updateProfile edge cases ───────────────────────────────
  describe('updateProfile edge cases', () => {
    it('updates non-name fields without changing the name', () => {
      function Tester() {
        const ctx = useCarbon();
        return (
          <div>
            <span data-testid="name">{ctx.profile.name}</span>
            <span data-testid="wgoal">{ctx.profile.weeklyGoalKg}</span>
            <span data-testid="mgoal">{ctx.profile.monthlyGoalKg}</span>
            <button onClick={() => ctx.updateProfile({ weeklyGoalKg: 25, monthlyGoalKg: 100 })}>Update Goals</button>
          </div>
        );
      }

      renderWithProvider(<Tester />);

      const originalName = screen.getByTestId('name').textContent;

      act(() => { screen.getByText('Update Goals').click(); });

      expect(screen.getByTestId('name').textContent).toBe(originalName);
      expect(screen.getByTestId('wgoal').textContent).toBe('25');
      expect(screen.getByTestId('mgoal').textContent).toBe('100');
    });
  });

  // ─── removeActivity edge cases ──────────────────────────────
  describe('removeActivity edge cases', () => {
    it('ignores empty string id', () => {
      function Tester() {
        const ctx = useCarbon();
        return (
          <div>
            <span data-testid="count">{ctx.activities.length}</span>
            <button onClick={() => ctx.addActivity('car-drive', 10)}>Add</button>
            <button onClick={() => ctx.removeActivity('')}>Remove Empty</button>
          </div>
        );
      }

      renderWithProvider(<Tester />);

      act(() => { screen.getByText('Add').click(); });
      const afterAdd = screen.getByTestId('count').textContent;

      act(() => { screen.getByText('Remove Empty').click(); });
      expect(screen.getByTestId('count').textContent).toBe(afterAdd);
    });
  });
});
