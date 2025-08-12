import React, { useState } from 'react';
import { ScrollView, YStack, View, useMedia, Spinner, Text } from 'tamagui';
import { useRouter } from 'expo-router';
import { useQuery } from 'convex/react';
import { api } from '../../convex/_generated/api';
import type { Doc, Id } from '../../convex/_generated/dataModel';
import { 
  HeaderSection, 
  SectionTitle,
  QuickAccessCarousel,
  LegalResourcesGrid,
  QuickAccessItem,
  LegalResource
} from '../../components/home';
import ErrorBoundary, { useErrorHandler } from '@/components/ErrorBoundary';
import LegalAreaDetailSheet from '../../components/home/LegalAreaDetailSheet';

/**
 * Main HomeScreen component that serves as the entry point for the Access Alberta Legal app
 * Implements a responsive scrollable layout with header, search, and content sections
 */
function HomeScreenContent() {
  const router = useRouter();
  const media = useMedia();
  const handleError = useErrorHandler();
  
  // Sheet state management
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [selectedLegalAreaId, setSelectedLegalAreaId] = useState<Id<"legalAreaDetails"> | null>(null);
  
  // Fixed carousel slugs
  const carouselSlugs = ['criminal-law', 'family-law', 'immigration-law'];
  
  // Convex queries
  const criminalLaw = useQuery(api.legalAreaDetails.getLegalAreaBySlug, { slug: 'criminal-law' });
  const familyLaw = useQuery(api.legalAreaDetails.getLegalAreaBySlug, { slug: 'family-law' });
  const immigrationLaw = useQuery(api.legalAreaDetails.getLegalAreaBySlug, { slug: 'immigration-law' });
  const allLegalAreas = useQuery(api.legalAreaDetails.getActiveLegalAreas, { limit: 20 });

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

  // Prepare carousel data with existing images mapped to database areas
  const carouselData: QuickAccessItem[] = [];
  
  if (criminalLaw) {
    carouselData.push({
      id: criminalLaw._id,
      title: criminalLaw.title,
      imageUrl: require('../../assets/images/carousel/legal-aid.jpg'), // Keep existing image
      route: '#' // Not used, will open sheet instead
    });
  }
  
  if (familyLaw) {
    carouselData.push({
      id: familyLaw._id,
      title: familyLaw.title,
      imageUrl: require('../../assets/images/carousel/family-law.jpg.webp'), // Keep existing image
      route: '#'
    });
  }
  
  if (immigrationLaw) {
    carouselData.push({
      id: immigrationLaw._id,
      title: immigrationLaw.title,
      imageUrl: require('../../assets/images/carousel/immigration.png'), // Keep existing image
      route: '#'
    });
  }
  
  // Prepare grid data (exclude carousel items)
  const gridData: LegalResource[] = [];
  if (allLegalAreas) {
    const carouselAreaIds = [criminalLaw?._id, familyLaw?._id, immigrationLaw?._id].filter(Boolean);
    const filteredAreas = allLegalAreas.filter(area => !carouselAreaIds.includes(area._id));
    
    filteredAreas.forEach(area => {
      gridData.push({
        id: area._id,
        title: area.title,
        description: area.shortDescription,
        icon: 'Scale', // Default icon, could be enhanced later
        route: '#' // Not used, will open sheet instead
      });
    });
  }

  // Navigation handlers
  const handleMenuPress = () => {
    // TODO: Implement menu/drawer navigation when menu component is available
    console.log('Menu pressed - drawer navigation not yet implemented');
  };

  // Sheet handlers
  const handleOpenSheet = (areaId: Id<"legalAreaDetails">) => {
    setSelectedLegalAreaId(areaId);
    setIsSheetOpen(true);
  };
  
  const handleCloseSheet = () => {
    setIsSheetOpen(false);
    setSelectedLegalAreaId(null);
  };

  const handleQuickAccessPress = (item: QuickAccessItem) => {
    try {
      // Open sheet instead of navigation
      handleOpenSheet(item.id as Id<"legalAreaDetails">);
    } catch (error) {
      console.error('Failed to open legal area sheet:', error);
      handleError(new Error('Failed to open legal area sheet'));
    }
  };

  const handleLegalResourcePress = (resource: LegalResource) => {
    try {
      // Open sheet instead of navigation
      handleOpenSheet(resource.id as Id<"legalAreaDetails">);
    } catch (error) {
      console.error('Failed to open legal area sheet:', error);
      handleError(new Error('Failed to open legal area sheet'));
    }
  };

  // Loading state
  const isCarouselLoading = criminalLaw === undefined || familyLaw === undefined || immigrationLaw === undefined;
  const isGridLoading = allLegalAreas === undefined;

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

          {/* Quick Access Section */}
          <SectionTitle 
            title="Quick Access" 
            marginTop={quickAccessMarginTop} 
            marginBottom={quickAccessMarginBottom} 
          />
          {isCarouselLoading ? (
            <YStack alignItems="center" paddingVertical="$6">
              <Spinner size="large" />
              <Text fontSize="$3" color="$gray10" marginTop="$2">Loading legal areas...</Text>
            </YStack>
          ) : (
            <QuickAccessCarousel
              items={carouselData}
              onItemPress={handleQuickAccessPress}
            />
          )}

          {/* Legal Resources Section */}
          <SectionTitle 
            title="Explore Legal Resources" 
            marginTop={legalResourcesMarginTop} 
            marginBottom={legalResourcesMarginBottom} 
          />
          {isGridLoading ? (
            <YStack alignItems="center" paddingVertical="$6">
              <Spinner size="large" />
              <Text fontSize="$3" color="$gray10" marginTop="$2">Loading resources...</Text>
            </YStack>
          ) : (
            <LegalResourcesGrid
              resources={gridData}
              onResourcePress={handleLegalResourcePress}
            />
          )}
        </YStack>
      </ScrollView>
      
      {/* Legal Area Detail Sheet */}
      <LegalAreaDetailSheet
        isOpen={isSheetOpen}
        onOpenChange={handleCloseSheet}
        legalAreaId={selectedLegalAreaId}
      />
    </View>
  );
}

export default function HomeScreen() {
  const handleHomeError = (error: Error, errorInfo: any) => {
    console.error('Home Screen Error:', error, errorInfo);
    // In production, send to error tracking service
  };

  return (
    <ErrorBoundary onError={handleHomeError}>
      <HomeScreenContent />
    </ErrorBoundary>
  );
}