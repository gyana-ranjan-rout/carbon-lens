import React from 'react';
import { render, screen, act } from '@testing-library/react';
import { StatCard } from '@/components/StatCard';

// Mock timers for animation control
beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('StatCard', () => {
  it('renders the title', () => {
    render(<StatCard title="Total Emissions" value="42.5kg" />);
    expect(screen.getByText('Total Emissions')).toBeInTheDocument();
  });

  it('renders the icon when provided', () => {
    const { container } = render(<StatCard title="Energy" value="10" icon="lightbulb" />);
    // Icon component renders an SVG element
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
  });

  it('does not render icon span when icon is not provided', () => {
    const { container } = render(<StatCard title="Test" value="10" />);
    // The icon is rendered as a <span> with text-lg class. If no icon, no such span.
    const spans = container.querySelectorAll('span.text-lg');
    expect(spans.length).toBe(0);
  });

  it('renders with a string value', () => {
    render(<StatCard title="Status" value="Good" />);
    // String value is set immediately (no animation)
    expect(screen.getByText('Good')).toBeInTheDocument();
  });

  it('renders with a numeric value after animation', () => {
    render(<StatCard title="Score" value={50} delay={0} />);
    // Trigger visibility (delay=0)
    act(() => { jest.advanceTimersByTime(0); });
    // Run through the counting animation (1000ms total, 40 steps of 25ms)
    act(() => { jest.advanceTimersByTime(1100); });
    expect(screen.getByText('50')).toBeInTheDocument();
  });

  it('shows subtitle when provided', () => {
    render(<StatCard title="Emissions" value="10" subtitle="kg CO₂" />);
    expect(screen.getByText('kg CO₂')).toBeInTheDocument();
  });

  describe('trend indicator', () => {
    it('shows the trend label and percentage', () => {
      render(
        <StatCard
          title="Weekly"
          value="30"
          trend={{ value: -12, label: 'vs last week' }}
        />
      );
      // Trend text: "12% vs last week" (Math.abs of -12)
      expect(screen.getByText('12% vs last week')).toBeInTheDocument();
    });

    it('applies green color (emerald-400) for negative or zero trend', () => {
      const { container } = render(
        <StatCard
          title="Weekly"
          value="30"
          trend={{ value: -5, label: 'down' }}
        />
      );
      const trendDiv = container.querySelector('.text-emerald-400');
      expect(trendDiv).toBeInTheDocument();
    });

    it('applies red color (red-400) for positive trend', () => {
      const { container } = render(
        <StatCard
          title="Weekly"
          value="30"
          trend={{ value: 10, label: 'up' }}
        />
      );
      const trendDiv = container.querySelector('.text-red-400');
      expect(trendDiv).toBeInTheDocument();
    });

    it('rotates arrow 180deg for positive trend (upward = bad)', () => {
      const { container } = render(
        <StatCard
          title="Weekly"
          value="30"
          trend={{ value: 10, label: 'up' }}
        />
      );
      const svg = container.querySelector('svg');
      expect(svg).toHaveClass('rotate-180');
    });

    it('does not rotate arrow for negative trend (downward = good)', () => {
      const { container } = render(
        <StatCard
          title="Weekly"
          value="30"
          trend={{ value: -5, label: 'down' }}
        />
      );
      const svg = container.querySelector('svg');
      expect(svg).not.toHaveClass('rotate-180');
    });
  });

  describe('animation', () => {
    it('starts hidden (opacity-0) then becomes visible', () => {
      const { container } = render(<StatCard title="Test" value="10" delay={100} />);
      const card = container.firstElementChild!;
      expect(card.className).toContain('opacity-0');

      act(() => { jest.advanceTimersByTime(150); });
      expect(card.className).toContain('opacity-100');
    });

    it('applies staggered delay correctly', () => {
      const { container } = render(<StatCard title="Delayed" value="5" delay={500} />);
      const card = container.firstElementChild!;

      // Still hidden at 400ms
      act(() => { jest.advanceTimersByTime(400); });
      expect(card.className).toContain('opacity-0');

      // Visible at 500ms
      act(() => { jest.advanceTimersByTime(100); });
      expect(card.className).toContain('opacity-100');
    });
  });
});
