import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { TamaguiProvider } from 'tamagui';
import { HeaderSection } from '../HeaderSection';
import config from '../../../tamagui.config';

// Mock Tamagui provider for testing
const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <TamaguiProvider config={config}>
    {children}
  </TamaguiProvider>
);

describe('HeaderSection', () => {
  const mockOnMenuPress = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the app title', () => {
    const { getByText } = render(
      <TestWrapper>
        <HeaderSection onMenuPress={mockOnMenuPress} />
      </TestWrapper>
    );
    
    expect(getByText('Access Alberta Legal')).toBeTruthy();
  });

  it('renders the tagline', () => {
    const { getByText } = render(
      <TestWrapper>
        <HeaderSection onMenuPress={mockOnMenuPress} />
      </TestWrapper>
    );
    
    expect(getByText('Your guide to legal resources')).toBeTruthy();
  });

  it('renders the hamburger menu button', () => {
    const { getByRole } = render(
      <TestWrapper>
        <HeaderSection onMenuPress={mockOnMenuPress} />
      </TestWrapper>
    );
    
    const menuButton = getByRole('button');
    expect(menuButton).toBeTruthy();
  });

  it('calls onMenuPress when hamburger menu is pressed', () => {
    const { getByRole } = render(
      <TestWrapper>
        <HeaderSection onMenuPress={mockOnMenuPress} />
      </TestWrapper>
    );
    
    const menuButton = getByRole('button');
    fireEvent.press(menuButton);
    
    expect(mockOnMenuPress).toHaveBeenCalledTimes(1);
  });

  it('has proper layout structure', () => {
    const { getByText, getByRole } = render(
      <TestWrapper>
        <HeaderSection onMenuPress={mockOnMenuPress} />
      </TestWrapper>
    );
    
    // Verify both title and tagline are present
    expect(getByText('Access Alberta Legal')).toBeTruthy();
    expect(getByText('Your guide to legal resources')).toBeTruthy();
    
    // Verify menu button is present
    expect(getByRole('button')).toBeTruthy();
  });
});