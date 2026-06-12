import React from 'react';
import { render, screen, act } from '@testing-library/react';
import { ProgressRing } from '@/components/ProgressRing';

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('ProgressRing', () => {
  it('renders an SVG element', () => {
    const { container } = render(<ProgressRing progress={50} />);
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
  });

  it('renders SVG with correct default dimensions (160x160)', () => {
    const { container } = render(<ProgressRing progress={50} />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('width', '160');
    expect(svg).toHaveAttribute('height', '160');
  });

  it('renders SVG with custom size', () => {
    const { container } = render(<ProgressRing progress={50} size={200} />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('width', '200');
    expect(svg).toHaveAttribute('height', '200');
  });

  it('renders 3 circle elements (background, progress, glow)', () => {
    const { container } = render(<ProgressRing progress={50} />);
    const circles = container.querySelectorAll('circle');
    expect(circles.length).toBe(3);
  });

  it('renders the label when provided', () => {
    render(<ProgressRing progress={50} label="Weekly Goal" />);
    expect(screen.getByText('Weekly Goal')).toBeInTheDocument();
  });

  it('renders the sublabel when provided', () => {
    render(<ProgressRing progress={50} sublabel="25 of 50 kg" />);
    expect(screen.getByText('25 of 50 kg')).toBeInTheDocument();
  });

  it('does not render label when not provided', () => {
    const { container } = render(<ProgressRing progress={50} />);
    // Only the percentage text should be in the absolute center div
    const centerDiv = container.querySelector('.absolute.flex.flex-col');
    const spans = centerDiv?.querySelectorAll('span');
    // 1 span for percentage only
    expect(spans?.length).toBe(1);
  });

  it('displays 0% initially (before animation fires)', () => {
    render(<ProgressRing progress={75} />);
    // Before the 300ms timeout, animatedProgress = 0
    expect(screen.getByText('0%')).toBeInTheDocument();
  });

  it('displays correct percentage after animation timeout', () => {
    render(<ProgressRing progress={75} />);
    act(() => { jest.advanceTimersByTime(300); });
    expect(screen.getByText('75%')).toBeInTheDocument();
  });

  it('handles 0% progress', () => {
    render(<ProgressRing progress={0} />);
    act(() => { jest.advanceTimersByTime(300); });
    expect(screen.getByText('0%')).toBeInTheDocument();
  });

  it('handles 100% progress', () => {
    render(<ProgressRing progress={100} />);
    act(() => { jest.advanceTimersByTime(300); });
    expect(screen.getByText('100%')).toBeInTheDocument();
  });

  it('caps progress at 100% even if given higher value', () => {
    render(<ProgressRing progress={150} />);
    act(() => { jest.advanceTimersByTime(300); });
    expect(screen.getByText('100%')).toBeInTheDocument();
  });

  it('applies the custom color to the progress circle stroke', () => {
    const { container } = render(<ProgressRing progress={50} color="#ff0000" />);
    const circles = container.querySelectorAll('circle');
    // Second circle is the progress ring
    expect(circles[1]).toHaveAttribute('stroke', '#ff0000');
  });
});
