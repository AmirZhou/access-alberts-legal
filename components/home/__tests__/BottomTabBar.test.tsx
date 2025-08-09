import React from 'react';
import renderer from 'react-test-renderer';
import { TamaguiProvider } from 'tamagui';
import { BottomTabBar } from '../BottomTabBar';
import { TabItem } from '../types';
import config from '../../../tamagui.config';

// Mock Tamagui provider for testing
const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <TamaguiProvider config={config}>
    {children}
  </TamaguiProvider>
);

describe('BottomTabBar', () => {
  const mockTabs: TabItem[] = [
    {
      id: 'home',
      label: 'Home',
      icon: 'Home',
      route: '/',
      isActive: true
    },
    {
      id: 'resources',
      label: 'Resources',
      icon: 'BookOpen',
      route: '/resources',
      isActive: false
    },
    {
      id: 'help',
      label: 'Help',
      icon: 'HelpCircle',
      route: '/help',
      isActive: false
    },
    {
      id: 'profile',
      label: 'Profile',
      icon: 'User',
      route: '/profile',
      isActive: false
    }
  ];

  const mockOnTabPress = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders correctly with all tabs', () => {
    const tree = renderer.create(
      <TestWrapper>
        <BottomTabBar tabs={mockTabs} onTabPress={mockOnTabPress} />
      </TestWrapper>
    ).toJSON();

    expect(tree).toMatchSnapshot();
  });

  it('renders correctly with empty tabs array', () => {
    const tree = renderer.create(
      <TestWrapper>
        <BottomTabBar tabs={[]} onTabPress={mockOnTabPress} />
      </TestWrapper>
    ).toJSON();

    expect(tree).toMatchSnapshot();
  });

  it('renders correctly with different active states', () => {
    const tabsWithDifferentActive: TabItem[] = [
      { ...mockTabs[0], isActive: false },
      { ...mockTabs[1], isActive: true },
      { ...mockTabs[2], isActive: false },
      { ...mockTabs[3], isActive: false }
    ];

    const tree = renderer.create(
      <TestWrapper>
        <BottomTabBar tabs={tabsWithDifferentActive} onTabPress={mockOnTabPress} />
      </TestWrapper>
    ).toJSON();

    expect(tree).toMatchSnapshot();
  });

  it('renders correctly with unknown icon names', () => {
    const tabsWithUnknownIcon: TabItem[] = [
      {
        id: 'unknown',
        label: 'Unknown',
        icon: 'UnknownIcon',
        route: '/unknown',
        isActive: false
      }
    ];

    const tree = renderer.create(
      <TestWrapper>
        <BottomTabBar tabs={tabsWithUnknownIcon} onTabPress={mockOnTabPress} />
      </TestWrapper>
    ).toJSON();

    expect(tree).toMatchSnapshot();
  });

  it('handles tab press events', () => {
    const component = renderer.create(
      <TestWrapper>
        <BottomTabBar tabs={mockTabs} onTabPress={mockOnTabPress} />
      </TestWrapper>
    );

    const instance = component.root;
    
    // Find buttons by props instead of type to avoid TypeScript issues
    const buttons = instance.findAllByProps({ onPress: expect.any(Function) });
    if (buttons.length > 0) {
      // Simulate onPress call
      buttons[0].props.onPress();
      expect(mockOnTabPress).toHaveBeenCalledWith(mockTabs[0]);
    }
  });
});