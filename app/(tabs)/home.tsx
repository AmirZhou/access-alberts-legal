import React, { useState } from 'react';
import { ScrollView, YStack, View, useMedia } from 'tamagui';
import { useRouter } from 'expo-router';
import { 
  HeaderSection, 
  SearchInput,
  SectionTitle,
  QuickAccessCarousel,
  LegalResourcesGrid,
  BottomTabBar,
  HomeScreenProps,
  QuickAccessItem,
  LegalResource,
  TabItem,
  quickAccessData,
  legalResourcesData,
  tabsData
} from '../../components/home';
import { navigateToRoute, navigateToTab } from '../../components/home/navigation';

/**
 * Main HomeScreen component that serves as the entry point for the Access Alberta Legal app
 * Implements a responsive scrollable layout with header, search, and content sections
 */
export default function HomeScreen(props: HomeScreenProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const media = useMedia();

  // Responsive spacing configuration
  const getSpacing = () => {
    if (media.gtSm) {
      return {
        quickAccessMarginTop: 32,
        quickAccessMarginBottom: 20,
        legalResourcesMarginTop: 40,
        legalResourcesMarginBottom: 20,
        scrollPaddingBottom: 32,
      };
    } else if (media.gtXs) {
      return {
        quickAccessMarginTop: 24,
        quickAccessMarginBottom: 16,
        legalResourcesMarginTop: 32,
        legalResourcesMarginBottom: 16,
        scrollPaddingBottom: 24,
      };
    } else {
      return {
        quickAccessMarginTop: 20,
        quickAccessMarginBottom: 12,
        legalResourcesMarginTop: 28,
        legalResourcesMarginBottom: 12,
        scrollPaddingBottom: 20,
      };
    }
  };

  const {
    quickAccessMarginTop,
    quickAccessMarginBottom,
    legalResourcesMarginTop,
    legalResourcesMarginBottom,
    scrollPaddingBottom,
  } = getSpacing();

  // Navigation handlers
  const handleMenuPress = () => {
    // TODO: Implement menu/drawer navigation when menu component is available
    console.log('Menu pressed - drawer navigation not yet implemented');
  };

  const handleSearch = (query: string) => {
    // TODO: Implement search functionality when search screen is available
    console.log('Search query:', query);
    // For now, just update the search state
  };

  const handleQuickAccessPress = (item: QuickAccessItem) => {
    console.log('Navigating to quick access item:', item.title);
    navigateToRoute(item.route, {
      fallbackRoute: '/(tabs)/home',
      onError: (error) => {
        console.error('Failed to navigate to quick access item:', error);
      }
    });
  };

  const handleLegalResourcePress = (resource: LegalResource) => {
    console.log('Navigating to legal resource:', resource.title);
    navigateToRoute(resource.route, {
      fallbackRoute: '/(tabs)/home',
      onError: (error) => {
        console.error('Failed to navigate to legal resource:', error);
      }
    });
  };

  const handleTabPress = (tab: TabItem) => {
    console.log('Navigating to tab:', tab.label);
    navigateToTab(tab.route, {
      fallbackRoute: '/(tabs)/home',
      onError: (error) => {
        console.error('Failed to navigate to tab:', error);
      }
    });
  };

  return (
    <View flex={1} backgroundColor="$background">
      <ScrollView
        flex={1}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: scrollPaddingBottom }}
      >
        <YStack>
          {/* Header Section */}
          <HeaderSection onMenuPress={handleMenuPress} />
          
          {/* Search Input */}
          <SearchInput
            placeholder="Search for legal topics, lawyers, or services"
            onSearch={handleSearch}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />

          {/* Quick Access Section */}
          <SectionTitle 
            title="Quick Access" 
            marginTop={quickAccessMarginTop} 
            marginBottom={quickAccessMarginBottom} 
          />
          <QuickAccessCarousel
            items={quickAccessData}
            onItemPress={handleQuickAccessPress}
          />

          {/* Legal Resources Section */}
          <SectionTitle 
            title="Explore Legal Resources" 
            marginTop={legalResourcesMarginTop} 
            marginBottom={legalResourcesMarginBottom} 
          />
          <LegalResourcesGrid
            resources={legalResourcesData}
            onResourcePress={handleLegalResourcePress}
          />
        </YStack>
      </ScrollView>

      {/* Bottom Tab Bar */}
      <BottomTabBar
        tabs={tabsData}
        onTabPress={handleTabPress}
      />
    </View>
  );
}