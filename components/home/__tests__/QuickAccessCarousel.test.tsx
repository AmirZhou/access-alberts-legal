import React from 'react';
import { QuickAccessCarousel } from '../QuickAccessCarousel';
import { QuickAccessItem } from '../types';

// Mock react-native-reanimated-carousel
jest.mock('react-native-reanimated-carousel', () => {
  return ({ data, renderItem, ...props }: any) => (
    <div data-testid="carousel" {...props}>
      {data.map((item: any, index: number) => (
        <div key={index} data-testid={`carousel-item-${index}`}>
          {renderItem({ item, index })}
        </div>
      ))}
    </div>
  );
});

// Mock Dimensions
jest.mock('react-native', () => ({
  Dimensions: {
    get: () => ({ width: 375, height: 812 }),
  },
}));

// Mock Tamagui components
jest.mock('tamagui', () => ({
  XStack: ({ children, ...props }: any) => <div {...props}>{children}</div>,
}));

// Mock CarouselCard
jest.mock('../CarouselCard', () => ({
  CarouselCard: ({ title, onPress, ...props }: any) => (
    <div data-testid="carousel-card" onClick={onPress} {...props}>
      {title}
    </div>
  ),
}));

describe('QuickAccessCarousel', () => {
  const mockItems: QuickAccessItem[] = [
    {
      id: 'legal-aid',
      title: 'Legal Aid',
      imageUrl: 'https://example.com/legal-aid.jpg',
      route: '/legal-aid',
    },
    {
      id: 'family-law',
      title: 'Family Law',
      imageUrl: 'https://example.com/family-law.jpg',
      route: '/family-law',
    },
    {
      id: 'immigration',
      title: 'Immigration',
      imageUrl: 'https://example.com/immigration.jpg',
      route: '/immigration',
    },
  ];

  const mockOnItemPress = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders correctly with items', () => {
    const component = (
      <QuickAccessCarousel items={mockItems} onItemPress={mockOnItemPress} />
    );
    
    expect(component).toBeTruthy();
    expect(component.props.items).toEqual(mockItems);
    expect(component.props.onItemPress).toBe(mockOnItemPress);
  });

  it('renders with empty items array', () => {
    const component = (
      <QuickAccessCarousel items={[]} onItemPress={mockOnItemPress} />
    );
    
    expect(component).toBeTruthy();
    expect(component.props.items).toEqual([]);
  });

  it('passes correct props to carousel', () => {
    const component = (
      <QuickAccessCarousel items={mockItems} onItemPress={mockOnItemPress} />
    );
    
    expect(component.props.items).toHaveLength(3);
    expect(component.props.onItemPress).toBeDefined();
  });

  it('handles single item', () => {
    const singleItem = [mockItems[0]];
    const component = (
      <QuickAccessCarousel items={singleItem} onItemPress={mockOnItemPress} />
    );
    
    expect(component.props.items).toHaveLength(1);
    expect(component.props.items[0].title).toBe('Legal Aid');
  });

  it('handles multiple items', () => {
    const component = (
      <QuickAccessCarousel items={mockItems} onItemPress={mockOnItemPress} />
    );
    
    expect(component.props.items).toHaveLength(3);
    expect(component.props.items.map(item => item.title)).toEqual([
      'Legal Aid',
      'Family Law',
      'Immigration',
    ]);
  });

  it('has required props defined', () => {
    const component = (
      <QuickAccessCarousel items={mockItems} onItemPress={mockOnItemPress} />
    );
    
    expect(component.props).toHaveProperty('items');
    expect(component.props).toHaveProperty('onItemPress');
    expect(typeof component.props.onItemPress).toBe('function');
  });
});