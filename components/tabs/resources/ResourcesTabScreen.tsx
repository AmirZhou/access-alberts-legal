/**
 * RESOURCES TAB SCREEN COMPONENT
 * 
 * Clean, reusable component for the Resources tab functionality.
 * Handles lawyer and legal aid service browsing with search, filters, and favorites.
 * 
 * @author Access Alberta Legal Development Team
 * @version 1.0.0
 */

import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  YStack,
  XStack,
  Input,
  Button,
  Spinner,
  Tabs,
  Separator
} from 'tamagui';
import { usePaginatedQuery, useMutation, useQuery } from 'convex/react';
import { api } from '../../../convex/_generated/api';
import type { Id } from '../../../convex/_generated/dataModel';
import { Ionicons } from '@expo/vector-icons';
import { Linking, Alert, ActivityIndicator } from 'react-native';
import { useErrorHandler } from '../../ErrorBoundary';
import { PageHeader } from '../../shared';
import { LawyerCard, ServiceCard, FilterSheet, FilterState } from '../../resources';
// Simple debounce utility function
const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

type TabType = 'lawyers' | 'services';

export interface ResourcesTabScreenProps {
  defaultTab?: TabType;
  showHeader?: boolean;
  enableSearch?: boolean;
  enableFilters?: boolean;
}

/**
 * Clean Resources Tab Screen component
 */
export function ResourcesTabScreen({
  defaultTab = 'lawyers',
  showHeader = true,
  enableSearch = true,
  enableFilters = true
}: ResourcesTabScreenProps) {
  const [activeTab, setActiveTab] = useState<TabType>(defaultTab);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const [filters, setFilters] = useState<FilterState>({});
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);
  const handleError = useErrorHandler();

  // Debounced search
  const debouncedSearch = useCallback(
    debounce((query: string) => {
      setDebouncedSearchQuery(query);
    }, 500),
    []
  );

  useEffect(() => {
    debouncedSearch(searchQuery);
  }, [searchQuery, debouncedSearch]);

  // Lawyers query
  const {
    results: lawyers,
    status: lawyersStatus,
    loadMore: loadMoreLawyers
  } = usePaginatedQuery(
    debouncedSearchQuery.length > 2 ? api.lawyers.searchLawyers : api.lawyers.getAllLawyers,
    debouncedSearchQuery.length > 2 ? { 
      searchQuery: debouncedSearchQuery,
      filters: {
        acceptsLegalAid: filters.acceptsLegalAid,
        city: filters.city
      }
    } : { 
      filters: {
        acceptsLegalAid: filters.acceptsLegalAid,
        city: filters.city,
        province: filters.province,
        minRating: filters.minRating,
        languages: filters.languages
      }
    },
    { initialNumItems: 10 }
  );

  // Services query
  const {
    results: services,
    status: servicesStatus,
    loadMore: loadMoreServices
  } = usePaginatedQuery(
    debouncedSearchQuery.length > 2 ? api.legalAidServices.searchServices : api.legalAidServices.getAllServices,
    debouncedSearchQuery.length > 2 ? { 
      searchQuery: debouncedSearchQuery,
      filters: {
        isFree: filters.isFree,
        isEmergency: filters.isEmergency,
        city: filters.city
      }
    } : {
      filters: {
        isFree: filters.isFree,
        isEmergency: filters.isEmergency,
        city: filters.city,
        province: filters.province
      }
    },
    { initialNumItems: 10 }
  );

  // Favorites
  const favoriteLawyerIds = useQuery(api.lawyers.getUserFavoriteLawyerIds, {}) || [];
  const favoriteServiceIds = useQuery(api.legalAidServices.getUserFavoriteServiceIds, {}) || [];

  // Mutations
  const toggleLawyerFavorite = useMutation(api.lawyers.toggleLawyerFavorite);
  const toggleServiceFavorite = useMutation(api.legalAidServices.toggleServiceFavorite);
  const trackLawyerInteraction = useMutation(api.lawyers.trackLawyerInteraction);
  const trackServiceInteraction = useMutation(api.legalAidServices.trackServiceInteraction);

  // Contact handlers
  const handleContact = async (type: 'phone' | 'email' | 'website', value: string, id: string, resourceType: 'lawyer' | 'service') => {
    try {
      // Track interaction
      if (resourceType === 'lawyer') {
        await trackLawyerInteraction({
          lawyerId: id as Id<"lawyers">,
          interactionType: type === 'phone' ? 'phone_call' : type === 'email' ? 'email' : 'website',
          searchContext: debouncedSearchQuery ? { searchQuery: debouncedSearchQuery } : undefined
        });
      } else {
        await trackServiceInteraction({
          serviceId: id as Id<"legalAidServices">,
          interactionType: type === 'phone' ? 'phone_call' : type === 'email' ? 'email' : 'website',
          searchContext: debouncedSearchQuery ? { searchQuery: debouncedSearchQuery } : undefined
        });
      }
      
      // Handle contact
      let url = '';
      if (type === 'phone') url = `tel:${value}`;
      else if (type === 'email') url = `mailto:${value}`;
      else url = value.startsWith('http') ? value : `https://${value}`;

      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', `${type} is not supported on this device`);
      }
    } catch (error) {
      console.error(`Error with ${type}:`, error);
      handleError(new Error(`Failed to ${type}`));
    }
  };

  // Favorite handlers
  const handleToggleFavorite = async (id: string, type: 'lawyer' | 'service') => {
    try {
      if (type === 'lawyer') {
        await toggleLawyerFavorite({ lawyerId: id as Id<"lawyers"> });
      } else {
        await toggleServiceFavorite({ serviceId: id as Id<"legalAidServices"> });
      }
    } catch (error) {
      handleError(new Error('Failed to update favorites'));
    }
  };

  const activeResults = activeTab === 'lawyers' ? lawyers : services;
  const activeStatus = activeTab === 'lawyers' ? lawyersStatus : servicesStatus;
  const activeLoadMore = activeTab === 'lawyers' ? loadMoreLawyers : loadMoreServices;

  const clearFilters = () => setFilters({});

  return (
    <View flex={1} backgroundColor="$background">
      {showHeader && <PageHeader title="Legal Resources" onMenuPress={() => {}} />}
      
      <YStack flex={1} paddingTop="$2">
        {enableSearch && (
          <XStack paddingHorizontal="$4" marginBottom="$3" gap="$2">
            <View flex={1} position="relative">
              <Input
                placeholder={`Search ${activeTab}...`}
                value={searchQuery}
                onChangeText={setSearchQuery}
                paddingLeft="$10"
                backgroundColor="$gray1"
                borderColor="$gray5"
              />
              <View position="absolute" left="$3" top="50%" transform={[{ translateY: -10 }]}>
                <Ionicons name="search" size={16} color="gray" />
              </View>
            </View>
            {enableFilters && (
              <Button
                size="$4"
                backgroundColor="$blue2"
                color="$blue11"
                onPress={() => setIsFilterSheetOpen(true)}
                icon={<Ionicons name="options" size={16} color="#0ea5e9" />}
              >
                Filter
              </Button>
            )}
          </XStack>
        )}

        <Tabs
          value={activeTab}
          onValueChange={(value) => setActiveTab(value as TabType)}
          orientation="horizontal"
          flexDirection="column"
          flex={1}
        >
          <Tabs.List backgroundColor="$background" paddingHorizontal="$4">
            <Tabs.Tab flex={1} value="lawyers">
              <Text fontSize="$4" fontWeight={activeTab === 'lawyers' ? '600' : '400'}>
                Lawyers ({lawyers?.length || 0})
              </Text>
            </Tabs.Tab>
            <Tabs.Tab flex={1} value="services">
              <Text fontSize="$4" fontWeight={activeTab === 'services' ? '600' : '400'}>
                Services ({services?.length || 0})
              </Text>
            </Tabs.Tab>
          </Tabs.List>

          <Separator />

          <ScrollView 
            flex={1}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 100 }}
          >
            <YStack padding="$4" gap="$2">
              {activeResults?.length === 0 && activeStatus === "Exhausted" ? (
                <YStack flex={1} justifyContent="center" alignItems="center" gap="$4">
                  <Ionicons name="search" size={48} color="gray" />
                  <Text fontSize="$5" color="$gray11">No results found</Text>
                  <Text fontSize="$3" color="$gray10" textAlign="center">
                    Try adjusting your search or filters
                  </Text>
                  {Object.keys(filters).length > 0 && (
                    <Button onPress={clearFilters} backgroundColor="$blue9">
                      Clear Filters
                    </Button>
                  )}
                </YStack>
              ) : (
                <>
                  {activeTab === 'lawyers' ? (
                    lawyers?.map((lawyer) => (
                      <LawyerCard
                        key={lawyer._id}
                        lawyer={lawyer}
                        onCall={(phone) => handleContact('phone', phone, lawyer._id, 'lawyer')}
                        onEmail={(email) => handleContact('email', email, lawyer._id, 'lawyer')}
                        onWebsite={(website) => handleContact('website', website, lawyer._id, 'lawyer')}
                        onToggleFavorite={() => handleToggleFavorite(lawyer._id, 'lawyer')}
                        isFavorited={favoriteLawyerIds.includes(lawyer._id)}
                      />
                    ))
                  ) : (
                    services?.map((service) => (
                      <ServiceCard
                        key={service._id}
                        service={service}
                        onCall={(phone) => handleContact('phone', phone, service._id, 'service')}
                        onEmail={(email) => handleContact('email', email, service._id, 'service')}
                        onWebsite={(website) => handleContact('website', website, service._id, 'service')}
                        onToggleFavorite={() => handleToggleFavorite(service._id, 'service')}
                        isFavorited={favoriteServiceIds.includes(service._id)}
                      />
                    ))
                  )}

                  {(activeStatus === "CanLoadMore" || activeStatus === "LoadingMore") && (
                    <Button
                      onPress={() => activeLoadMore(5)}
                      backgroundColor="$gray3"
                      disabled={activeStatus === "LoadingMore"}
                      icon={activeStatus === "LoadingMore" ? <ActivityIndicator size="small" /> : undefined}
                    >
                      {activeStatus === "LoadingMore" ? "Loading..." : "Load More"}
                    </Button>
                  )}
                </>
              )}
            </YStack>
          </ScrollView>
        </Tabs>
      </YStack>

      {enableFilters && (
        <FilterSheet
          isOpen={isFilterSheetOpen}
          onOpenChange={setIsFilterSheetOpen}
          activeTab={activeTab}
          filters={filters}
          onFiltersChange={setFilters}
        />
      )}
    </View>
  );
}

export default ResourcesTabScreen;