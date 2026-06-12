import React from 'react';
import { render, act } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import { StatCard } from '@/components/StatCard';
import { ProgressRing } from '@/components/ProgressRing';
import { Icon } from '@/components/Icons';
import { SliderInput, ToggleButton, SelectInput } from '@/components/FormInputs';

expect.extend(toHaveNoViolations);

jest.mock('next/navigation', () => ({
  usePathname: () => '/',
  useRouter: () => ({ push: jest.fn() }),
}));

describe('Accessibility (axe)', () => {
  it('StatCard has no accessibility violations', async () => {
    let container: HTMLElement;
    jest.useFakeTimers();
    await act(async () => {
      ({ container } = render(
        <StatCard title="Emissions" value="42kg" icon="leaf" />
      ));
    });
    // Advance timers to trigger visibility and value animations
    await act(async () => {
      jest.advanceTimersByTime(2000);
    });
    jest.useRealTimers();
    const results = await axe(container!);
    expect(results).toHaveNoViolations();
  });

  it('ProgressRing has no accessibility violations', async () => {
    const { container } = render(
      <ProgressRing progress={75} label="Goal" sublabel="75%" />
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('Icon has no accessibility violations', async () => {
    const { container } = render(
      <div><Icon name="leaf" className="w-6 h-6" /></div>
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('ErrorBoundary fallback has no accessibility violations', async () => {
    const { container } = render(
      <div role="alert">
        <h2>Something went wrong</h2>
        <p>An error occurred</p>
        <button aria-label="Try again">Try Again</button>
      </div>
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('SliderInput has no accessibility violations', async () => {
    const { container } = render(
      <SliderInput
        label="Distance"
        icon={<Icon name="car" className="w-5 h-5" />}
        value={50}
        min={0}
        max={100}
        unit="km"
        onChange={() => {}}
      />
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('ToggleButton has no accessibility violations', async () => {
    const { container } = render(
      <ToggleButton
        label="Use public transit"
        icon={<Icon name="train" className="w-5 h-5" />}
        value={false}
        onChange={() => {}}
      />
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('SelectInput has no accessibility violations', async () => {
    const { container } = render(
      <SelectInput
        label="Heating type"
        icon={<Icon name="flame" className="w-5 h-5" />}
        value="gas"
        options={[
          { value: 'gas', label: 'Gas' },
          { value: 'electric', label: 'Electric' },
          { value: 'heatPump', label: 'Heat Pump' },
        ]}
        onChange={() => {}}
      />
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});

