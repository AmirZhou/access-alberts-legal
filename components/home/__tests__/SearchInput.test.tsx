import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { TamaguiProvider } from 'tamagui';
import { SearchInput } from '../SearchInput';
import config from '../../../tamagui.config';

// Mock Tamagui provider for testing
const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <TamaguiProvider config={config}>
    {children}
  </TamaguiProvider>
);

describe('SearchInput', () => {
  const mockOnSearch = jest.fn();
  const mockOnChangeText = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders with placeholder text', () => {
    const { getByPlaceholderText } = render(
      <TestWrapper>
        <SearchInput
          placeholder="Search for legal topics"
          onSearch={mockOnSearch}
          value=""
          onChangeText={mockOnChangeText}
        />
      </TestWrapper>
    );
    
    expect(getByPlaceholderText('Search for legal topics')).toBeTruthy();
  });

  it('displays the current value', () => {
    const { getByDisplayValue } = render(
      <TestWrapper>
        <SearchInput
          placeholder="Search"
          onSearch={mockOnSearch}
          value="family law"
          onChangeText={mockOnChangeText}
        />
      </TestWrapper>
    );
    
    expect(getByDisplayValue('family law')).toBeTruthy();
  });

  it('calls onChangeText when text is entered', () => {
    const { getByPlaceholderText } = render(
      <TestWrapper>
        <SearchInput
          placeholder="Search"
          onSearch={mockOnSearch}
          value=""
          onChangeText={mockOnChangeText}
        />
      </TestWrapper>
    );
    
    const input = getByPlaceholderText('Search');
    fireEvent.changeText(input, 'criminal law');
    
    expect(mockOnChangeText).toHaveBeenCalledWith('criminal law');
  });

  it('calls onSearch when submit is pressed', () => {
    const { getByPlaceholderText } = render(
      <TestWrapper>
        <SearchInput
          placeholder="Search"
          onSearch={mockOnSearch}
          value="housing law"
          onChangeText={mockOnChangeText}
        />
      </TestWrapper>
    );
    
    const input = getByPlaceholderText('Search');
    fireEvent(input, 'submitEditing');
    
    expect(mockOnSearch).toHaveBeenCalledWith('housing law');
  });

  it('handles focus and blur events', () => {
    const { getByPlaceholderText } = render(
      <TestWrapper>
        <SearchInput
          placeholder="Search"
          onSearch={mockOnSearch}
          value=""
          onChangeText={mockOnChangeText}
        />
      </TestWrapper>
    );
    
    const input = getByPlaceholderText('Search');
    
    fireEvent(input, 'focus');
    // Focus state is handled internally, no external callback
    
    fireEvent(input, 'blur');
    // Blur state is handled internally, no external callback
    
    // Test passes if no errors are thrown
    expect(input).toBeTruthy();
  });
});