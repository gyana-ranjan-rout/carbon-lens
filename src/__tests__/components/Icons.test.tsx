import React from 'react';
import { render } from '@testing-library/react';
import { Icon, resolveIconName, ICON_MAP } from '@/components/Icons';

jest.mock('next/navigation', () => ({
  usePathname: () => '/',
  useRouter: () => ({ push: jest.fn() }),
}));

describe('Icon', () => {
  it('renders an SVG for a known icon name', () => {
    const { container } = render(<Icon name="car" />);
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
    expect(svg).toHaveAttribute('aria-hidden', 'true');
  });

  it('renders a fallback for unknown icon name', () => {
    const { container } = render(<Icon name="nonexistent" />);
    const svg = container.querySelector('svg');
    expect(svg).toBeNull();
  });

  it('applies custom className', () => {
    const { container } = render(<Icon name="car" className="w-8 h-8" />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveClass('w-8', 'h-8');
  });

  it('renders all transport icons without errors', () => {
    ['car', 'bus', 'train', 'plane', 'bike', 'battery'].forEach(name => {
      const { container } = render(<Icon name={name} />);
      expect(container.querySelector('svg')).toBeInTheDocument();
    });
  });

  it('renders all energy icons without errors', () => {
    ['lightbulb', 'flame', 'snowflake', 'shirt', 'basket'].forEach(name => {
      const { container } = render(<Icon name={name} />);
      expect(container.querySelector('svg')).toBeInTheDocument();
    });
  });

  it('renders all food icons without errors', () => {
    ['meat', 'drumstick', 'fish', 'leaf', 'cheese', 'coffee'].forEach(name => {
      const { container } = render(<Icon name={name} />);
      expect(container.querySelector('svg')).toBeInTheDocument();
    });
  });

  it('renders all misc icons without errors', () => {
    ['globe', 'drop', 'trash', 'recycle', 'sprout', 'tree', 'cloud'].forEach(name => {
      const { container } = render(<Icon name={name} />);
      expect(container.querySelector('svg')).toBeInTheDocument();
    });
  });
});

describe('resolveIconName', () => {
  it('returns the icon key for a known emoji', () => {
    expect(resolveIconName('car')).toBe('car');
  });

  it('returns the input if no mapping exists', () => {
    expect(resolveIconName('unknown')).toBe('unknown');
  });

  it('maps old emoji strings to icon keys', () => {
    Object.entries(ICON_MAP).forEach(([emoji, key]) => {
      expect(resolveIconName(emoji)).toBe(key);
    });
  });
});
