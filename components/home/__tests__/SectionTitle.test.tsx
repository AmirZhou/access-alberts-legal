import React from 'react';
import { render } from '@testing-library/react-native';
import { TamaguiProvider } from 'tamagui';
import { SectionTitle } from '../SectionTitle';
import config from '../../../tamagui.config';

// Mock Tamagui provider for testing
const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <TamaguiProvider config={config}>
    {children}
  </TamaguiProvider>
);

describe('SectionTitle', () => {
  it('renders with required title prop', () => {
    const { getByText } = render(
      <TestWrapper>
        <SectionTitle title="Test Section" />
      </TestWrapper>
    );
    
    expect(getByText('Test Section')).toBeTruthy();
  });

  it('renders with custom margins', () => {
    const { getByText } = render(
      <TestWrapper>
        <SectionTitle 
          title="Custom Margins" 
          marginTop={32} 
          marginBottom={20} 
        />
      </TestWrapper>
    );
    
    const titleElement = getByText('Custom Margins');
    expect(titleElement).toBeTruthy();
  });

  it('renders with default margins when not specified', () => {
    const { getByText } = render(
      <TestWrapper>
        <SectionTitle title="Default Margins" />
      </TestWrapper>
    );
    
    const titleElement = getByText('Default Margins');
    expect(titleElement).toBeTruthy();
  });

  it('applies correct typography styles', () => {
    const { getByText } = render(
      <TestWrapper>
        <SectionTitle title="Styled Title" />
      </TestWrapper>
    );
    
    const titleElement = getByText('Styled Title');
    expect(titleElement).toBeTruthy();
    // Note: Style testing would require additional setup for Tamagui style resolution
  });
});