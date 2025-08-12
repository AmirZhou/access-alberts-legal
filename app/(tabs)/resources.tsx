import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  YStack,
  XStack,
  Input,
  Button,
  Card,
  Separator,
  Spinner,
  Tabs
} from 'tamagui';
import { usePaginatedQuery, useMutation, useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import type { Doc, Id } from '@/convex/_generated/dataModel';
import { Ionicons } from '@expo/vector-icons';
import { Linking, Alert, ActivityIndicator } from 'react-native';
import ErrorBoundary, { useErrorHandler } from '@/components/ErrorBoundary';
import { PageHeader } from '@/components/shared';
import { LawyerCard, ServiceCard, FilterSheet, FilterState } from '@/components/resources';
import { debounce } from 'lodash';

type TabType = 'lawyers' | 'services';

function ResourcesScreenContent() {
  const [activeTab, setActiveTab] = useState<TabType>('lawyers');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const [filters, setFilters] = useState<FilterState>({});
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);
  
  const handleError = useErrorHandler();

  // Debounced search update
  const debouncedSearch = useCallback(
    debounce((query: string) => {
      setDebouncedSearchQuery(query);
    }, 500),
    []
  );

  useEffect(() => {
    debouncedSearch(searchQuery);
  }, [searchQuery, debouncedSearch]);

  // Lawyers query with pagination
  const {
    results: lawyers,
    status: lawyersStatus,
    loadMore: loadMoreLawyers
  } = usePaginatedQuery(
    debouncedSearchQuery.length > 2 
      ? api.lawyers.searchLawyers 
      : api.lawyers.getAllLawyers,
    debouncedSearchQuery.length > 2
      ? { 
          searchQuery: debouncedSearchQuery,
          filters: {
            acceptsLegalAid: filters.acceptsLegalAid,
            city: filters.city
          }
        }
      : { 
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

  // Legal Aid Services query with pagination
  const {
    results: services,
    status: servicesStatus,
    loadMore: loadMoreServices
  } = usePaginatedQuery(
    debouncedSearchQuery.length > 2
      ? api.legalAidServices.searchServices
      : api.legalAidServices.getAllServices,
    debouncedSearchQuery.length > 2
      ? { 
          searchQuery: debouncedSearchQuery,
          filters: {
            isFree: filters.isFree,
            isEmergency: filters.isEmergency,
            city: filters.city
          }
        }
      : {
          filters: {
            isFree: filters.isFree,
            isEmergency: filters.isEmergency,
            city: filters.city,
            province: filters.province
          }
        },
    { initialNumItems: 10 }
  );

  // Favorite queries for efficient UI state management
  const favoriteLawyerIds = useQuery(api.lawyers.getUserFavoriteLawyerIds, {}) || [];
  const favoriteServiceIds = useQuery(api.legalAidServices.getUserFavoriteServiceIds, {}) || [];

  // Mutations
  const toggleLawyerFavorite = useMutation(api.lawyers.toggleLawyerFavorite);
  const toggleServiceFavorite = useMutation(api.legalAidServices.toggleServiceFavorite);
  const trackLawyerInteraction = useMutation(api.lawyers.trackLawyerInteraction);
  const trackServiceInteraction = useMutation(api.legalAidServices.trackServiceInteraction);

  // Contact handlers
  const handleLawyerCall = async (phone: string, id: Id<"lawyers">) => {
    try {
      await trackLawyerInteraction({
        lawyerId: id,
        interactionType: "phone_call",
        searchContext: debouncedSearchQuery ? { searchQuery: debouncedSearchQuery } : undefined
      });
      
      const url = `tel:${phone}`;
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Phone calling is not supported on this device');
      }
    } catch (error) {
      console.error('Failed to initiate call:', error);
      handleError(new Error('Failed to initiate phone call'));
    }
  };

  const handleLawyerEmail = async (email: string, id: Id<"lawyers">) => {
    try {
      await trackLawyerInteraction({
        lawyerId: id,
        interactionType: "email",
        searchContext: debouncedSearchQuery ? { searchQuery: debouncedSearchQuery } : undefined
      });
      
      const url = `mailto:${email}`;
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Email is not supported on this device');
      }
    } catch (error) {
      console.error('Failed to open email client:', error);
      handleError(new Error('Failed to open email client'));
    }
  };

  const handleLawyerWebsite = async (website: string, id: Id<"lawyers">) => {
    try {
      await trackLawyerInteraction({
        lawyerId: id,
        interactionType: "website",
        searchContext: debouncedSearchQuery ? { searchQuery: debouncedSearchQuery } : undefined
      });
      
      const url = website.startsWith('http') ? website : `https://${website}`;
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Web browsing is not supported on this device');
      }
    } catch (error) {
      console.error('Failed to open website:', error);
      handleError(new Error('Failed to open website'));
    }
  };

  const handleServiceCall = async (phone: string, id: Id<"legalAidServices">) => {
    try {
      await trackServiceInteraction({
        serviceId: id,
        interactionType: "phone_call",
        searchContext: debouncedSearchQuery ? { searchQuery: debouncedSearchQuery } : undefined
      });
      
      const url = `tel:${phone}`;
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Phone calling is not supported on this device');
      }
    } catch (error) {
      console.error('Failed to initiate call:', error);
      handleError(new Error('Failed to initiate phone call'));
    }
  };

  const handleServiceEmail = async (email: string, id: Id<"legalAidServices">) => {
    try {
      await trackServiceInteraction({
        serviceId: id,
        interactionType: "email",
        searchContext: debouncedSearchQuery ? { searchQuery: debouncedSearchQuery } : undefined
      });
      
      const url = `mailto:${email}`;
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Email is not supported on this device');
      }
    } catch (error) {
      console.error('Failed to open email client:', error);
      handleError(new Error('Failed to open email client'));
    }
  };

  const handleServiceWebsite = async (website: string, id: Id<"legalAidServices">) => {
    try {
      const url = website.startsWith('http') ? website : `https://${website}`;
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Web browsing is not supported on this device');
      }
    } catch (error) {
      console.error('Failed to open website:', error);
      handleError(new Error('Failed to open website'));
    }
  };

  const handleToggleLawyerFavorite = async (id: Id<"lawyers">) => {
    try {
      await toggleLawyerFavorite({ lawyerId: id });
    } catch (error) {
      console.error('Failed to toggle favorite:', error);
      handleError(new Error('Failed to update favorites'));
    }
  };

  const handleToggleServiceFavorite = async (id: Id<"legalAidServices">) => {
    try {
      await toggleServiceFavorite({ serviceId: id });
    } catch (error) {
      console.error('Failed to toggle favorite:', error);
      handleError(new Error('Failed to update favorites'));
    }
  };

  const clearFilters = () => {
    setFilters({});
    setSearchQuery('');
    setDebouncedSearchQuery('');
  };

  const hasActiveFilters = filters.acceptsLegalAid !== undefined || 
                          filters.city || 
                          filters.isFree || 
                          filters.isEmergency;

  // Loading state
  if ((activeTab === 'lawyers' && !lawyers) || (activeTab === 'services' && !services)) {
    return (
      <View flex={1} justifyContent="center" alignItems="center" backgroundColor="$background">
        <YStack gap="$4" alignItems="center">
          <Spinner size="large" />
          <Text fontSize="$4" color="$gray10">
            Loading {activeTab === 'lawyers' ? 'lawyers' : 'legal aid services'}...
          </Text>
        </YStack>
      </View>
    );
  }

  const activeResults = activeTab === 'lawyers' ? lawyers : services;
  const activeStatus = activeTab === 'lawyers' ? lawyersStatus : servicesStatus;
  const activeLoadMore = activeTab === 'lawyers' ? loadMoreLawyers : loadMoreServices;

  return (
    <View flex={1} backgroundColor="$background">
      <PageHeader title="Legal Resources" onMenuPress={() => {}} />
      
      <YStack flex={1}>
        {/* Search & Filters */}
        <YStack padding="$4" paddingBottom="$2" gap="$3">
          <XStack alignItems="center" gap="$2">
            <View flex={1} position="relative">
              <Input
                placeholder={`Search ${activeTab === 'lawyers' ? 'lawyers by name or firm' : 'services by name or type'}...`}
                value={searchQuery}
                onChangeText={setSearchQuery}
                backgroundColor="$gray2"
                borderColor="$gray5"
                paddingLeft="$10"
                fontSize="$3"
              />
              <View position="absolute" left="$3" top="50%" transform={[{ translateY: -10 }]}>
                <Ionicons name="search" size={20} color="gray" />
              </View>
            </View>
            <Button
              size="$3"
              circular
              backgroundColor="$gray3"
              onPress={() => setIsFilterSheetOpen(true)}
              icon={<Ionicons name="filter" size={18} color="gray" />}
            />
          </XStack>

          {/* Active Filters */}
          {hasActiveFilters && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <XStack gap="$2">
                {filters.acceptsLegalAid !== undefined && (
                  <View backgroundColor="$blue2" paddingHorizontal="$2" paddingVertical="$1" borderRadius="$3">
                    <Text fontSize="$2" color="$blue11">
                      {filters.acceptsLegalAid ? 'Legal Aid' : 'Private'}
                    </Text>
                  </View>
                )}
                {filters.city && (
                  <View backgroundColor="$blue2" paddingHorizontal="$2" paddingVertical="$1" borderRadius="$3">
                    <Text fontSize="$2" color="$blue11">{filters.city}</Text>
                  </View>
                )}
                {filters.isFree && (
                  <View backgroundColor="$green2" paddingHorizontal="$2" paddingVertical="$1" borderRadius="$3">
                    <Text fontSize="$2" color="$green11">Free</Text>
                  </View>
                )}
                {filters.isEmergency && (
                  <View backgroundColor="$red2" paddingHorizontal="$2" paddingVertical="$1" borderRadius="$3">
                    <Text fontSize="$2" color="$red11">Emergency</Text>
                  </View>
                )}
                <Button size="$2" backgroundColor="$gray3" onPress={clearFilters} paddingHorizontal="$2">
                  Clear
                </Button>
              </XStack>
            </ScrollView>
          )}
        </YStack>

        {/* Tabs */}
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

          {/* Content */}
          <ScrollView 
            flex={1}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 100 }}
          >
            <YStack padding="$4" gap="$2">
              {/* Results */}
              {activeTab === 'lawyers' ? (
                lawyers?.map((lawyer) => (
                  <LawyerCard
                    key={lawyer._id}
                    lawyer={lawyer}
                    onCall={handleLawyerCall}
                    onEmail={handleLawyerEmail}
                    onWebsite={handleLawyerWebsite}
                    onToggleFavorite={handleToggleLawyerFavorite}
                    isFavorited={favoriteLawyerIds.includes(lawyer._id)}
                  />
                ))
              ) : (
                services?.map((service) => (
                  <ServiceCard
                    key={service._id}
                    service={service}
                    onCall={handleServiceCall}
                    onEmail={handleServiceEmail}
                    onWebsite={handleServiceWebsite}
                    onToggleFavorite={handleToggleServiceFavorite}
                    isFavorited={favoriteServiceIds.includes(service._id)}
                  />
                ))
              )}

              {/* Load More */}
              {(activeStatus === "CanLoadMore" || activeStatus === "LoadingMore") && (
                <Button
                  onPress={() => activeLoadMore(5)}
                  backgroundColor="$gray3"
                  disabled={activeStatus === "LoadingMore"}
                  marginVertical="$4"
                  icon={
                    activeStatus === "LoadingMore" ? (
                      <ActivityIndicator size="small" />
                    ) : (
                      <Ionicons name="chevron-down" size={16} color="gray" />
                    )
                  }
                >
                  {activeStatus === "LoadingMore" ? "Loading..." : "Load More"}
                </Button>
              )}

              {/* Empty State */}
              {activeResults?.length === 0 && (
                <Card size="$4" bordered marginTop="$4">
                  <Card.Header>
                    <YStack alignItems="center" gap="$3" padding="$4">
                      <Ionicons name="search" size={48} color="gray" />
                      <Text fontSize="$4" color="$gray10" textAlign="center">
                        No {activeTab === 'lawyers' ? 'lawyers' : 'services'} found
                      </Text>
                      <Text fontSize="$3" color="$gray9" textAlign="center">
                        Try adjusting your search or filters
                      </Text>
                      <Button size="$3" onPress={clearFilters}>
                        Clear Filters
                      </Button>
                    </YStack>
                  </Card.Header>
                </Card>
              )}
            </YStack>
          </ScrollView>
        </Tabs>
      </YStack>

      {/* Filter Sheet */}
      <FilterSheet
        isOpen={isFilterSheetOpen}
        onOpenChange={setIsFilterSheetOpen}
        filters={filters}
        onFiltersChange={setFilters}
        activeTab={activeTab}
      />
    </View>
  );
}

export default function ResourcesScreen() {
  return (
    <ErrorBoundary onError={(error, errorInfo) => {
      console.error('Resources Screen Error:', error, errorInfo);
    }}>
      <ResourcesScreenContent />
    </ErrorBoundary>
  );
}