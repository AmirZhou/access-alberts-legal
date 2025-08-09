import React from 'react';
import { XStack, YStack, Text, Button } from 'tamagui';
import { Home, BookOpen, HelpCircle, User } from '@tamagui/lucide-icons';
import { BottomTabBarProps, TabItem } from './types';

/**
 * Bottom navigation tab bar component with four tabs
 * Uses Tamagui XStack for horizontal layout and Lucide Icons
 */
export const BottomTabBar: React.FC<BottomTabBarProps> = ({
  tabs,
  onTabPress,
}) => {
  // Icon mapping for tab items
  const getTabIcon = (iconName: string, isActive: boolean) => {
    const iconProps = {
      size: 24,
      color: isActive ? '$blue10' : '$color10',
    };

    switch (iconName) {
      case 'Home':
        return <Home {...iconProps} />;
      case 'BookOpen':
        return <BookOpen {...iconProps} />;
      case 'HelpCircle':
        return <HelpCircle {...iconProps} />;
      case 'User':
        return <User {...iconProps} />;
      default:
        return <Home {...iconProps} />;
    }
  };

  return (
    <XStack
      backgroundColor="$background"
      borderTopWidth={1}
      borderTopColor="$borderColor"
      paddingVertical="$2"
      paddingHorizontal="$2"
      justifyContent="space-around"
      alignItems="center"
      elevation={8}
      shadowColor="$shadowColor"
      shadowOffset={{ width: 0, height: -2 }}
      shadowOpacity={0.1}
      shadowRadius={4}
    >
      {tabs.map((tab: TabItem) => (
        <Button
          key={tab.id}
          unstyled
          onPress={() => onTabPress(tab)}
          flex={1}
          alignItems="center"
          justifyContent="center"
          paddingVertical="$2"
          paddingHorizontal="$1"
          pressStyle={{
            opacity: 0.7,
            scale: 0.95,
          }}
          animation="quick"
        >
          <YStack alignItems="center" gap="$1">
            {getTabIcon(tab.icon, tab.isActive)}
            <Text
              fontSize="$2"
              fontWeight={tab.isActive ? '600' : '400'}
              color={tab.isActive ? '$blue10' : '$color10'}
              textAlign="center"
            >
              {tab.label}
            </Text>
          </YStack>
        </Button>
      ))}
    </XStack>
  );
};

export default BottomTabBar;