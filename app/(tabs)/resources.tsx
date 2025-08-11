import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  YStack,
  XStack,
  Input,
  Button,
  Card,
  H3,
  H4,
  Paragraph,
  Separator,
  Spinner,
  useMedia
} from 'tamagui';
import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Ionicons } from '@expo/vector-icons';
import { Linking, Alert, RefreshControl } from 'react-native';
import ErrorBoundary, { useErrorHandler } from '@/components/ErrorBoundary';

type FilterType = 'all' | 'free' | 'emergency' | 'guides' | 'forms' | 'services';

interface ResourceItem {
  _id: string;
  title: string;
  description: string;
  category: string;
  type: string;
  url?: string;
  phone?: string;
  email?: string;
  address?: string;
  tags: string[];
  isEmergency: boolean;
  isFree: boolean;
  eligibilityRequirements?: string;
  hoursOfOperation?: string;
  languages?: string[];
  serviceArea?: string;
  lastUpdated?: number;
  createdAt: number;
}

function ResourcesScreenContent() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [refreshing, setRefreshing] = useState(false);
  
  const media = useMedia();
  const handleError = useErrorHandler();

  // Convex queries with error handling
  const allResources = useQuery(api.legalResources.getAll);
  const freeResources = useQuery(api.legalResources.getFreeResources);
  const emergencyResources = useQuery(api.legalResources.getEmergency);

  // Filter data based on active filter
  const filteredResources = useMemo(() => {
    let resources: ResourceItem[] = [];
    
    switch (activeFilter) {
      case 'free':
        resources = freeResources || [];
        break;
      case 'emergency':
        resources = emergencyResources || [];
        break;
      case 'guides':
        resources = (allResources || []).filter(r => r.type === 'guide');
        break;
      case 'forms':
        resources = (allResources || []).filter(r => r.type === 'form');
        break;
      case 'services':
        resources = (allResources || []).filter(r => r.type === 'service');
        break;
      default:
        resources = allResources || [];
    }

    // Apply search filter
    if (searchQuery) {
      return resources.filter(resource =>
        resource.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        resource.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        resource.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        resource.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    return resources;
  }, [allResources, freeResources, emergencyResources, activeFilter, searchQuery]);

  // Loading state
  if (allResources === undefined) {
    return (
      <View flex={1} justifyContent="center" alignItems="center" backgroundColor="$background">
        <YStack gap="$4" alignItems="center">
          <Spinner size="large" />
          <Text fontSize="$4" color="$gray10">Loading legal resources...</Text>
        </YStack>
      </View>
    );
  }

  // Handlers
  const handleRefresh = async () => {
    setRefreshing(true);
    // Simulate refresh - Convex handles real-time updates automatically
    setTimeout(() => setRefreshing(false), 1000);
  };

  const handleCall = (phone: string) => {
    try {
      const cleanPhone = phone.replace(/[^\d-]/g, '');
      Linking.openURL(`tel:${cleanPhone}`);
    } catch (error) {
      console.error('Failed to initiate call:', error);
      handleError(new Error('Failed to initiate phone call'));
    }
  };

  const handleEmail = (email: string) => {
    try {
      Linking.openURL(`mailto:${email}`);
    } catch (error) {
      console.error('Failed to open email client:', error);
      handleError(new Error('Failed to open email client'));
    }
  };

  const handleWebsite = (url: string) => {
    try {
      if (url.startsWith('http://') || url.startsWith('https://')) {
        Linking.openURL(url);
      } else {
        Linking.openURL(`https://${url}`);
      }
    } catch (error) {
      console.error('Failed to open website:', error);
      handleError(new Error('Failed to open website'));
    }
  };

  const handleAddress = (address: string) => {
    try {
      const encodedAddress = encodeURIComponent(address);
      Linking.openURL(`https://maps.google.com/?q=${encodedAddress}`);
    } catch (error) {
      console.error('Failed to open maps:', error);
      handleError(new Error('Failed to open maps application'));
    }
  };

  const FilterButton = ({ filter, label, icon }: { filter: FilterType; label: string; icon: string }) => (
    <Button
      size="$3"
      backgroundColor={activeFilter === filter ? "$blue9" : "$gray2"}
      color={activeFilter === filter ? "white" : "$gray11"}
      onPress={() => setActiveFilter(filter)}
      pressStyle={{ 
        backgroundColor: activeFilter === filter ? "$blue10" : "$gray3" 
      }}
      borderRadius="$4"
      icon={<Ionicons 
        name={icon as any} 
        size={16} 
        color={activeFilter === filter ? "white" : "gray"} 
      />}
    >
      {label}
    </Button>
  );

  const ResourceCard = ({ resource }: { resource: ResourceItem }) => (
    <Card size="$4" bordered marginBottom="$3" elevate>
      <Card.Header>
        <XStack alignItems="flex-start" gap="$3">
          <YStack flex={1} gap="$2">
            {/* Title and Emergency Badge */}
            <XStack alignItems="center" gap="$2">
              <H4 color="$color" flex={1} numberOfLines={2}>
                {resource.title}
              </H4>
              {resource.isEmergency && (
                <View backgroundColor="$red9" paddingHorizontal="$2" paddingVertical="$1" borderRadius="$2">
                  <Text fontSize="$1" color="white" fontWeight="600">
                    EMERGENCY
                  </Text>
                </View>
              )}
              {resource.isFree && (
                <View backgroundColor="$green9" paddingHorizontal="$2" paddingVertical="$1" borderRadius="$2">
                  <Text fontSize="$1" color="white" fontWeight="600">
                    FREE
                  </Text>
                </View>
              )}
            </XStack>

            {/* Category and Type */}
            <XStack gap="$2" alignItems="center">
              <Text fontSize="$2" color="$blue10" fontWeight="500">
                {resource.category}
              </Text>
              <Text fontSize="$2" color="$gray9">
                • {resource.type.charAt(0).toUpperCase() + resource.type.slice(1)}
              </Text>
            </XStack>

            {/* Description */}
            <Paragraph fontSize="$3" color="$gray11" numberOfLines={3}>
              {resource.description}
            </Paragraph>

            {/* Service Area & Languages */}
            {(resource.serviceArea || resource.languages?.length) && (
              <XStack gap="$3" alignItems="center">
                {resource.serviceArea && (
                  <XStack alignItems="center" gap="$1">
                    <Ionicons name="location-outline" size={14} color="gray" />
                    <Text fontSize="$2" color="$gray10">
                      {resource.serviceArea}
                    </Text>
                  </XStack>
                )}
                {resource.languages && resource.languages.length > 0 && (
                  <XStack alignItems="center" gap="$1">
                    <Ionicons name="language-outline" size={14} color="gray" />
                    <Text fontSize="$2" color="$gray10">
                      {resource.languages.slice(0, 2).join(', ')}
                      {resource.languages.length > 2 && ` +${resource.languages.length - 2} more`}
                    </Text>
                  </XStack>
                )}
              </XStack>
            )}

            {/* Hours of Operation */}
            {resource.hoursOfOperation && (
              <XStack alignItems="center" gap="$1">
                <Ionicons name="time-outline" size={14} color="gray" />
                <Text fontSize="$2" color="$gray10">
                  {resource.hoursOfOperation}
                </Text>
              </XStack>
            )}
          </YStack>
        </XStack>

        <Separator marginVertical="$3" />

        {/* Action Buttons */}
        <XStack gap="$2" flexWrap="wrap">
          {resource.phone && (
            <Button
              size="$3"
              variant="outlined"
              onPress={() => handleCall(resource.phone!)}
              icon={<Ionicons name="call" size={16} color="#007AFF" />}
              flex={1}
              minWidth="$8"
            >
              Call
            </Button>
          )}
          {resource.email && (
            <Button
              size="$3"
              variant="outlined"
              onPress={() => handleEmail(resource.email!)}
              icon={<Ionicons name="mail" size={16} color="#007AFF" />}
              flex={1}
              minWidth="$8"
            >
              Email
            </Button>
          )}
          {resource.url && (
            <Button
              size="$3"
              variant="outlined"
              onPress={() => handleWebsite(resource.url!)}
              icon={<Ionicons name="globe" size={16} color="#007AFF" />}
              flex={1}
              minWidth="$8"
            >
              Website
            </Button>
          )}
          {resource.address && (
            <Button
              size="$3"
              variant="outlined"
              onPress={() => handleAddress(resource.address!)}
              icon={<Ionicons name="location" size={16} color="#007AFF" />}
              flex={1}
              minWidth="$8"
            >
              Directions
            </Button>
          )}
        </XStack>
      </Card.Header>
    </Card>
  );

  return (
    <View flex={1} backgroundColor="$background">
      <ScrollView
        flex={1}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        <YStack padding="$4" gap="$4">
          {/* Header */}
          <YStack gap="$2">
            <H3 color="$color" fontWeight="bold">
              Legal Resources
            </H3>
            <Text fontSize="$3" color="$gray10">
              Find legal help, forms, guides, and services across Alberta
            </Text>
          </YStack>

          {/* Search Input */}
          <XStack alignItems="center" gap="$2">
            <View flex={1} position="relative">
              <Input
                placeholder="Search resources, categories, or topics..."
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
            {searchQuery.length > 0 && (
              <Button
                size="$3"
                circular
                icon={<Ionicons name="close" size={16} color="gray" />}
                onPress={() => setSearchQuery('')}
                backgroundColor="$gray3"
              />
            )}
          </XStack>

          {/* Filter Buttons */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <XStack gap="$2" paddingHorizontal="$1">
              <FilterButton filter="all" label="All" icon="list" />
              <FilterButton filter="emergency" label="Emergency" icon="warning" />
              <FilterButton filter="free" label="Free" icon="checkmark-circle" />
              <FilterButton filter="guides" label="Guides" icon="book" />
              <FilterButton filter="forms" label="Forms" icon="document" />
              <FilterButton filter="services" label="Services" icon="business" />
            </XStack>
          </ScrollView>

          {/* Results Count */}
          <Text fontSize="$3" color="$gray10">
            {filteredResources.length} resource{filteredResources.length !== 1 ? 's' : ''} found
            {activeFilter !== 'all' && ` in ${activeFilter}`}
            {searchQuery && ` for "${searchQuery}"`}
          </Text>

          {/* Resources List */}
          {filteredResources.length > 0 ? (
            filteredResources.map((resource) => (
              <ResourceCard key={resource._id} resource={resource} />
            ))
          ) : (
            <Card size="$4" bordered>
              <Card.Header>
                <YStack alignItems="center" gap="$3" padding="$4">
                  <Ionicons name="search" size={48} color="gray" />
                  <Text fontSize="$4" color="$gray10" textAlign="center">
                    No resources found matching your criteria
                  </Text>
                  <Button
                    size="$3"
                    onPress={() => {
                      setSearchQuery('');
                      setActiveFilter('all');
                    }}
                  >
                    Clear Filters
                  </Button>
                </YStack>
              </Card.Header>
            </Card>
          )}

          {/* Bottom spacing for tab bar */}
          <View height="$6" />
        </YStack>
      </ScrollView>
    </View>
  );
}

export default function ResourcesScreen() {
  const handleResourcesError = (error: Error, errorInfo: any) => {
    console.error('Resources Screen Error:', error, errorInfo);
    // In production, send to error tracking service
  };

  return (
    <ErrorBoundary onError={handleResourcesError}>
      <ResourcesScreenContent />
    </ErrorBoundary>
  );
}