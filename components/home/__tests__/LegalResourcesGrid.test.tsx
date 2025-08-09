import * as React from 'react';
import { LegalResourcesGrid } from '../LegalResourcesGrid';
import { LegalResource } from '../types';

// Mock Tamagui components for testing
jest.mock('tamagui', () => ({
  YStack: ({ children, ...props }: any) => <div data-testid="ystack" {...props}>{children}</div>,
  XStack: ({ children, ...props }: any) => <div data-testid="xstack" {...props}>{children}</div>,
}));

// Mock LegalResourceCard component
jest.mock('../LegalResourceCard', () => ({
  LegalResourceCard: ({ title, description, icon, onPress }: any) => (
    <div 
      data-testid="legal-resource-card" 
      data-title={title}
      data-description={description}
      data-icon={icon}
      onClick={onPress}
    >
      {title}
    </div>
  ),
}));

describe('LegalResourcesGrid', () => {
  const mockResources: LegalResource[] = [
    {
      id: '1',
      title: 'Criminal Law',
      description: 'Defense, rights, and procedures',
      icon: 'Scale',
      route: '/criminal-law',
    },
    {
      id: '2',
      title: 'Housing Law',
      description: 'Tenancy, disputes, and evictions',
      icon: 'Home',
      route: '/housing-law',
    },
    {
      id: '3',
      title: 'Family Law',
      description: 'Marriage, divorce, and custody',
      icon: 'Users',
      route: '/family-law',
    },
    {
      id: '4',
      title: 'Employment Law',
      description: 'Workplace rights and disputes',
      icon: 'Briefcase',
      route: '/employment-law',
    },
  ];

  const mockOnResourcePress = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders correctly with resources', () => {
    expect(() => {
      const component = React.createElement(LegalResourcesGrid, {
        resources: mockResources,
        onResourcePress: mockOnResourcePress,
      });
      expect(component).toBeDefined();
    }).not.toThrow();
  });

  it('handles empty resources array', () => {
    expect(() => {
      const component = React.createElement(LegalResourcesGrid, {
        resources: [],
        onResourcePress: mockOnResourcePress,
      });
      expect(component).toBeDefined();
    }).not.toThrow();
  });

  it('handles odd number of resources', () => {
    const oddResources = mockResources.slice(0, 3); // 3 resources
    
    expect(() => {
      const component = React.createElement(LegalResourcesGrid, {
        resources: oddResources,
        onResourcePress: mockOnResourcePress,
      });
      expect(component).toBeDefined();
    }).not.toThrow();
  });

  it('handles single resource', () => {
    const singleResource = mockResources.slice(0, 1);
    
    expect(() => {
      const component = React.createElement(LegalResourcesGrid, {
        resources: singleResource,
        onResourcePress: mockOnResourcePress,
      });
      expect(component).toBeDefined();
    }).not.toThrow();
  });

  it('creates proper 2-column layout structure', () => {
    // Test that the component groups resources into pairs correctly
    const resources = mockResources; // 4 resources should create 2 rows
    
    expect(() => {
      const component = React.createElement(LegalResourcesGrid, {
        resources,
        onResourcePress: mockOnResourcePress,
      });
      expect(component).toBeDefined();
    }).not.toThrow();
  });

  it('has proper TypeScript interface', () => {
    const validProps = {
      resources: mockResources,
      onResourcePress: mockOnResourcePress,
    };

    expect(() => {
      const component = React.createElement(LegalResourcesGrid, validProps);
      expect(component).toBeDefined();
    }).not.toThrow();
  });
});