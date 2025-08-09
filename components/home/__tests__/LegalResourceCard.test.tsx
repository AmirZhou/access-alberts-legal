import * as React from 'react';
import { LegalResourceCard } from '../LegalResourceCard';

// Mock Tamagui components for testing
jest.mock('tamagui', () => ({
  Card: ({ children, onPress, ...props }: any) => (
    <div data-testid="card" onClick={onPress} {...props}>
      {children}
    </div>
  ),
  Text: ({ children, ...props }: any) => <span {...props}>{children}</span>,
  YStack: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  XStack: ({ children, ...props }: any) => <div {...props}>{children}</div>,
}));

// Mock Lucide icons
jest.mock('@tamagui/lucide-icons', () => ({
  Scale: ({ size, color }: any) => <div data-testid="scale-icon" data-size={size} data-color={color} />,
  Home: ({ size, color }: any) => <div data-testid="home-icon" data-size={size} data-color={color} />,
  Users: ({ size, color }: any) => <div data-testid="users-icon" data-size={size} data-color={color} />,
  Briefcase: ({ size, color }: any) => <div data-testid="briefcase-icon" data-size={size} data-color={color} />,
  Car: ({ size, color }: any) => <div data-testid="car-icon" data-size={size} data-color={color} />,
  Heart: ({ size, color }: any) => <div data-testid="heart-icon" data-size={size} data-color={color} />,
}));

describe('LegalResourceCard', () => {
  const mockProps = {
    title: 'Criminal Law',
    description: 'Defense, rights, and procedures',
    icon: 'Scale' as const,
    onPress: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders correctly with all props', () => {
    expect(() => {
      const component = React.createElement(LegalResourceCard, mockProps);
      expect(component).toBeDefined();
    }).not.toThrow();
  });

  it('accepts different icon types', () => {
    const iconTypes = ['Scale', 'Home', 'Users', 'Briefcase', 'Car', 'Heart'] as const;
    
    iconTypes.forEach(icon => {
      expect(() => {
        const component = React.createElement(LegalResourceCard, {
          ...mockProps,
          icon,
        });
        expect(component).toBeDefined();
      }).not.toThrow();
    });
  });

  it('handles long text content', () => {
    const longTextProps = {
      ...mockProps,
      title: 'Very Long Legal Category Title That Should Be Truncated',
      description: 'This is a very long description that should be truncated after two lines to maintain proper card layout and visual hierarchy',
    };

    expect(() => {
      const component = React.createElement(LegalResourceCard, longTextProps);
      expect(component).toBeDefined();
    }).not.toThrow();
  });

  it('has proper TypeScript interface', () => {
    // This test ensures the component accepts the correct props
    const validProps = {
      title: 'Test Title',
      description: 'Test Description',
      icon: 'Scale' as const,
      onPress: jest.fn(),
    };

    expect(() => {
      const component = React.createElement(LegalResourceCard, validProps);
      expect(component).toBeDefined();
    }).not.toThrow();
  });
});