/**
 * HOME TAB SCREEN COMPONENT
 * 
 * Clean, reusable component for the Home tab functionality.
 * Handles legal area display, quick access, and navigation.
 * 
 * @author Access Alberta Legal Development Team
 * @version 1.0.0
 */

import React, { useState } from 'react';
import { ScrollView, YStack, View, useMedia, Spinner, Text } from 'tamagui';
import { useQuery } from 'convex/react';
import { api } from '../../../convex/_generated/api';
import type { Id } from '../../../convex/_generated/dataModel';
import { 
  HeaderSection, 
  SectionTitle,
  QuickAccessCarousel,
  LegalResourcesGrid,
  QuickAccessItem,
  LegalResource
} from '../../home';
import { useErrorHandler } from '../../ErrorBoundary';
import LegalAreaDetailSheet from '../../home/LegalAreaDetailSheet';

export interface HomeTabScreenProps {
  onMenuPress?: () => void;
  showLoadingStates?: boolean;
}

/**
 * Clean Home Tab Screen component
 */
export function HomeTabScreen({ 
  onMenuPress, 
  showLoadingStates = true 
}: HomeTabScreenProps) {
  const media = useMedia();
  const handleError = useErrorHandler();
  
  // Sheet state
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [selectedLegalAreaId, setSelectedLegalAreaId] = useState<Id<"legalAreaDetails"> | null>(null);
  
  // Data queries
  const criminalLaw = useQuery(api.legalAreaDetails.getLegalAreaBySlug, { slug: 'criminal-law' });
  const familyLaw = useQuery(api.legalAreaDetails.getLegalAreaBySlug, { slug: 'family-law' });
  const immigrationLaw = useQuery(api.legalAreaDetails.getLegalAreaBySlug, { slug: 'immigration-law' });
  const allLegalAreas = useQuery(api.legalAreaDetails.getActiveLegalAreas, { limit: 20 });

  // Responsive spacing
  const spacing = media.gtSm ? 
    { quickAccess: { top: 32, bottom: 20 }, resources: { top: 40, bottom: 20 }, scroll: 32 } :
    media.gtXs ?
    { quickAccess: { top: 24, bottom: 16 }, resources: { top: 32, bottom: 16 }, scroll: 24 } :
    { quickAccess: { top: 20, bottom: 12 }, resources: { top: 28, bottom: 12 }, scroll: 20 };

  // Prepare carousel data
  const carouselData: QuickAccessItem[] = [];
  if (criminalLaw) carouselData.push({
    id: criminalLaw._id,
    title: criminalLaw.title,
    imageUrl: require('../../../assets/images/carousel/legal-aid.jpg'),
    route: '#'
  });
  if (familyLaw) carouselData.push({
    id: familyLaw._id,
    title: familyLaw.title,
    imageUrl: require('../../../assets/images/carousel/family-law.jpg.webp'),
    route: '#'
  });
  if (immigrationLaw) carouselData.push({
    id: immigrationLaw._id,
    title: immigrationLaw.title,
    imageUrl: require('../../../assets/images/carousel/immigration.png'),
    route: '#'
  });
  
  // Prepare grid data (exclude carousel items)
  const gridData: LegalResource[] = [];
  if (allLegalAreas) {
    const carouselAreaIds = [criminalLaw?._id, familyLaw?._id, immigrationLaw?._id].filter(Boolean);
    const filteredAreas = allLegalAreas.filter(area => !carouselAreaIds.includes(area._id));
    
    gridData.push(...filteredAreas.map(area => ({
      id: area._id,
      title: area.title,
      description: area.shortDescription,
      icon: 'Scale' as const,
      route: '#'
    })));
  }

  // Event handlers
  const handleMenuPressInternal = () => onMenuPress?.() || console.log('Menu pressed');
  
  const handleOpenSheet = (areaId: Id<"legalAreaDetails">) => {
    setSelectedLegalAreaId(areaId);
    setIsSheetOpen(true);
  };
  
  const handleItemPress = (item: QuickAccessItem | LegalResource) => {
    try {
      handleOpenSheet(item.id as Id<"legalAreaDetails">);
    } catch (error) {
      handleError(new Error('Failed to open legal area'));
    }
  };

  // Loading states
  const isCarouselLoading = !criminalLaw || !familyLaw || !immigrationLaw;
  const isGridLoading = !allLegalAreas;

  return (
    <View flex={1} backgroundColor="$background">
      <ScrollView
        flex={1}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: spacing.scroll }}
      >
        <YStack>
          <HeaderSection onMenuPress={handleMenuPressInternal} />

          <SectionTitle 
            title="Quick Access" 
            marginTop={spacing.quickAccess.top} 
            marginBottom={spacing.quickAccess.bottom} 
          />
          {showLoadingStates && isCarouselLoading ? (
            <YStack alignItems="center" paddingVertical="$6">
              <Spinner size="large" />
              <Text fontSize="$3" color="$gray10" marginTop="$2">Loading legal areas...</Text>
            </YStack>
          ) : (
            <QuickAccessCarousel items={carouselData} onItemPress={handleItemPress} />
          )}

          <SectionTitle 
            title="Explore Legal Resources" 
            marginTop={spacing.resources.top} 
            marginBottom={spacing.resources.bottom} 
          />
          {showLoadingStates && isGridLoading ? (
            <YStack alignItems="center" paddingVertical="$6">
              <Spinner size="large" />
              <Text fontSize="$3" color="$gray10" marginTop="$2">Loading resources...</Text>
            </YStack>
          ) : (
            <LegalResourcesGrid resources={gridData} onResourcePress={handleItemPress} />
          )}
        </YStack>
      </ScrollView>
      
      <LegalAreaDetailSheet
        isOpen={isSheetOpen}
        onOpenChange={() => setIsSheetOpen(false)}
        legalAreaId={selectedLegalAreaId}
      />
    </View>
  );
}

export default HomeTabScreen;