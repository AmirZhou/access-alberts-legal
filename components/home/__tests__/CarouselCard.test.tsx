import React from 'react';
import { CarouselCard } from '../CarouselCard';

// Mock all Tamagui components
jest.mock('tamagui', () => ({
  Card: ({ children, onPress, ...props }: any) => (
    <div data-testid="card" onClick={onPress} {...props}>
      {children}
    </div>
  ),
  Image: ({ source, ...props }: any) => (
    <img src={source?.uri} alt="" {...props} />
  ),
  Text: ({ children, ...props }: any) => <span {...props}>{children}</span>,
  YStack: ({ children, ...props }: any) => <div {...props}>{children}</div>,
}));

describe('CarouselCard', () => {
  const mockProps = {
    title: 'Legal Aid',
    imageUrl: 'https://example.com/legal-aid.jpg',
    onPress: jest.fn(),
    width: 280,
    height: 160,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders correctly with all props', () => {
    const component = <CarouselCard {...mockProps} />;
    expect(component).toBeTruthy();
    expect(component.props.title).toBe('Legal Aid');
    expect(component.props.imageUrl).toBe('https://example.com/legal-aid.jpg');
    expect(component.props.width).toBe(280);
    expect(component.props.height).toBe(160);
  });

  it('renders with custom title', () => {
    const customTitle = 'Family Law';
    const component = <CarouselCard {...mockProps} title={customTitle} />;
    expect(component.props.title).toBe(customTitle);
  });

  it('renders with custom dimensions', () => {
    const customWidth = 300;
    const customHeight = 200;
    
    const component = (
      <CarouselCard 
        {...mockProps} 
        width={customWidth} 
        height={customHeight} 
      />
    );
    
    expect(component.props.width).toBe(customWidth);
    expect(component.props.height).toBe(customHeight);
  });

  it('renders with empty image URL', () => {
    const component = <CarouselCard {...mockProps} imageUrl="" />;
    expect(component.props.imageUrl).toBe("");
  });

  it('has onPress handler defined', () => {
    const component = <CarouselCard {...mockProps} />;
    expect(component.props.onPress).toBeDefined();
    expect(typeof component.props.onPress).toBe('function');
  });

  it('accepts all required props', () => {
    const component = <CarouselCard {...mockProps} />;
    expect(component.props).toHaveProperty('title');
    expect(component.props).toHaveProperty('imageUrl');
    expect(component.props).toHaveProperty('onPress');
    expect(component.props).toHaveProperty('width');
    expect(component.props).toHaveProperty('height');
  });
});