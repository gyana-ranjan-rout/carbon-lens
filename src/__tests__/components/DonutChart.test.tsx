import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { DonutChart } from '@/components/DonutChart';

const sampleData = [
  { label: 'Transport', value: 30, color: '#3b82f6' },
  { label: 'Energy', value: 20, color: '#f59e0b' },
  { label: 'Food', value: 50, color: '#22c55e' },
];

describe('DonutChart', () => {
  it('renders an SVG element', () => {
    const { container } = render(<DonutChart data={sampleData} />);
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
  });

  it('renders SVG with correct default dimensions (200x200)', () => {
    const { container } = render(<DonutChart data={sampleData} />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('width', '200');
    expect(svg).toHaveAttribute('height', '200');
  });

  it('renders SVG with custom size', () => {
    const { container } = render(<DonutChart data={sampleData} size={300} />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('width', '300');
    expect(svg).toHaveAttribute('height', '300');
  });

  it('renders one background circle plus one circle per data segment', () => {
    const { container } = render(<DonutChart data={sampleData} />);
    const circles = container.querySelectorAll('circle');
    // 1 background + 3 segments = 4
    expect(circles.length).toBe(4);
  });

  it('renders correct number of segments for different data lengths', () => {
    const twoItems = [
      { label: 'A', value: 10, color: '#000' },
      { label: 'B', value: 20, color: '#111' },
    ];
    const { container } = render(<DonutChart data={twoItems} />);
    const circles = container.querySelectorAll('circle');
    expect(circles.length).toBe(3); // 1 bg + 2 segments
  });

  it('renders legend items for each data segment', () => {
    render(<DonutChart data={sampleData} />);
    expect(screen.getByText('Transport')).toBeInTheDocument();
    expect(screen.getByText('Energy')).toBeInTheDocument();
    expect(screen.getByText('Food')).toBeInTheDocument();
  });

  it('renders legend color dots', () => {
    const { container } = render(<DonutChart data={sampleData} />);
    const dots = container.querySelectorAll('.rounded-full');
    expect(dots.length).toBe(3);
  });

  it('displays default center content (total and label) when not hovered', () => {
    render(<DonutChart data={sampleData} />);
    // total = 30+20+50 = 100
    expect(screen.getByText('100')).toBeInTheDocument();
    expect(screen.getByText('Total kg CO₂')).toBeInTheDocument();
  });

  it('displays custom innerLabel and innerValue when provided', () => {
    render(
      <DonutChart data={sampleData} innerLabel="This Week" innerValue="42.5" />
    );
    expect(screen.getByText('42.5')).toBeInTheDocument();
    expect(screen.getByText('This Week')).toBeInTheDocument();
  });

  it('shows segment details on hover (via legend item)', () => {
    render(<DonutChart data={sampleData} />);
    const legendItem = screen.getByText('Transport').closest('div[class*="cursor-pointer"]')!;
    fireEvent.mouseEnter(legendItem);
    // Should show the value and label of the hovered segment
    expect(screen.getByText('30.0 kg')).toBeInTheDocument();
    // Percentage: 30/100 = 30%
    expect(screen.getByText('30%')).toBeInTheDocument();
  });

  it('returns to default center content on mouse leave', () => {
    render(<DonutChart data={sampleData} />);
    const legendItem = screen.getByText('Transport').closest('div[class*="cursor-pointer"]')!;
    fireEvent.mouseEnter(legendItem);
    fireEvent.mouseLeave(legendItem);
    expect(screen.getByText('100')).toBeInTheDocument();
    expect(screen.getByText('Total kg CO₂')).toBeInTheDocument();
  });

  it('handles empty data without crashing', () => {
    const { container } = render(<DonutChart data={[]} />);
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
    // Only background circle
    const circles = container.querySelectorAll('circle');
    expect(circles.length).toBe(1);
  });

  it('renders total as 0 for empty data', () => {
    render(<DonutChart data={[]} />);
    expect(screen.getByText('0')).toBeInTheDocument();
  });
});
