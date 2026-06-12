import React from 'react';
import { render, screen } from '@testing-library/react';
import { BarChart } from '@/components/BarChart';

const sampleData = [
  { label: 'Mon', value: 10 },
  { label: 'Tue', value: 20 },
  { label: 'Wed', value: 15 },
];

describe('BarChart', () => {
  it('renders without crashing', () => {
    const { container } = render(<BarChart data={sampleData} />);
    expect(container.firstChild).toBeInTheDocument();
  });

  it('renders a bar container for each data point', () => {
    const { container } = render(<BarChart data={sampleData} />);
    // Each bar is wrapped in a div with class "group"
    const barGroups = container.querySelectorAll('.group');
    expect(barGroups.length).toBe(3);
  });

  it('renders labels for each data point', () => {
    render(<BarChart data={sampleData} />);
    expect(screen.getByText('Mon')).toBeInTheDocument();
    expect(screen.getByText('Tue')).toBeInTheDocument();
    expect(screen.getByText('Wed')).toBeInTheDocument();
  });

  it('renders tooltip text showing value with unit for each bar', () => {
    render(<BarChart data={sampleData} />);
    // Tooltips are present in the DOM but hidden via opacity-0
    expect(screen.getByText('10 kg')).toBeInTheDocument();
    expect(screen.getByText('20 kg')).toBeInTheDocument();
    expect(screen.getByText('15 kg')).toBeInTheDocument();
  });

  it('uses custom unit in tooltips', () => {
    render(<BarChart data={sampleData} unit="tonnes" />);
    expect(screen.getByText('10 tonnes')).toBeInTheDocument();
  });

  it('renders with custom height', () => {
    const { container } = render(<BarChart data={sampleData} height={300} />);
    const chartArea = container.querySelector('.relative');
    expect(chartArea).toHaveStyle({ height: '300px' });
  });

  it('renders grid lines', () => {
    const { container } = render(<BarChart data={sampleData} />);
    // 5 grid lines at 0%, 25%, 50%, 75%, 100%
    const gridLines = container.querySelectorAll('.border-t');
    expect(gridLines.length).toBe(5);
  });

  it('handles empty data without crashing', () => {
    const { container } = render(<BarChart data={[]} />);
    expect(container.firstChild).toBeInTheDocument();
    const barGroups = container.querySelectorAll('.group');
    expect(barGroups.length).toBe(0);
  });

  it('renders bars with custom colors', () => {
    const coloredData = [
      { label: 'A', value: 10, color: '#ff0000' },
      { label: 'B', value: 20, color: '#00ff00' },
    ];
    const { container } = render(<BarChart data={coloredData} />);
    const bars = container.querySelectorAll('.rounded-t-lg');
    // The component uses linear-gradient with the color, check style attribute
    const styleA = bars[0]?.getAttribute('style') || '';
    const styleB = bars[1]?.getAttribute('style') || '';
    expect(styleA).toContain('#ff0000');
    expect(styleB).toContain('#00ff00');
  });

  it('handles single data point', () => {
    const singleData = [{ label: 'Only', value: 42 }];
    render(<BarChart data={singleData} />);
    expect(screen.getByText('Only')).toBeInTheDocument();
    expect(screen.getByText('42 kg')).toBeInTheDocument();
  });

  it('handles all-zero values', () => {
    const zeroData = [
      { label: 'A', value: 0 },
      { label: 'B', value: 0 },
    ];
    const { container } = render(<BarChart data={zeroData} />);
    // Should render without errors; bars should have 0% height
    const barGroups = container.querySelectorAll('.group');
    expect(barGroups.length).toBe(2);
  });
});
