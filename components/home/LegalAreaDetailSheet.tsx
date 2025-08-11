/**
 * LEGAL AREA DETAIL SHEET - PROFESSIONAL SLIDING MODAL
 * 
 * Features:
 * - Tamagui Sheet with smooth slide-in animation
 * - Convex queries with proper pagination for related data
 * - Type-safe implementation with Doc<"legalAreaDetails">
 * - Professional loading states and error handling
 * - Responsive design and accessibility support
 */

import React, { useState } from 'react';
import {
  Sheet,
  YStack,
  XStack,
  Text,
  Button,
  ScrollView,
  Card,
  Avatar,
  Separator,
  H2,
  H3,
  H4,
  View,
  Spinner
} from 'tamagui';
import { useQuery, usePaginatedQuery } from 'convex/react';
import { api } from '../../convex/_generated/api';
import type { Doc, Id } from '../../convex/_generated/dataModel';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Linking, Alert } from 'react-native';
import ErrorBoundary, { useErrorHandler } from '../ErrorBoundary';

interface LegalAreaDetailSheetProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  legalAreaId: Id<"legalAreaDetails"> | null;
}

function LegalAreaDetailSheetContent({
  isOpen,
  onOpenChange,
  legalAreaId
}: LegalAreaDetailSheetProps) {
  const handleError = useErrorHandler();

  // Basic area details (small dataset, non-paginated)
  const areaDetails = useQuery(
    api.legalAreaDetails.getLegalAreaBasicDetails,
    legalAreaId ? { areaId: legalAreaId } : "skip"
  );

  // Related lawyers (potentially large, paginated)
  const {
    results: lawyers,
    status: lawyersStatus,
    loadMore: loadMoreLawyers
  } = usePaginatedQuery(
    api.lawyers.getLawyersByLegalArea,
    legalAreaId ? { legalAreaId } : "skip",
    { initialNumItems: 5 }
  );

  // Related legal aid services (potentially large, paginated)
  const {
    results: services,
    status: servicesStatus,
    loadMore: loadMoreServices
  } = usePaginatedQuery(
    api.legalAidServices.getServicesByLegalArea,
    legalAreaId ? { legalAreaId } : "skip",
    { initialNumItems: 3 }
  );

  // Handle phone call
  const handleCall = async (phoneNumber: string) => {
    try {
      const url = `tel:${phoneNumber}`;
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Phone calling is not supported on this device');
      }
    } catch (error) {
      console.error('Error opening phone:', error);
      handleError(new Error('Failed to open phone app'));
    }
  };

  // Handle email
  const handleEmail = async (email: string) => {
    try {
      const url = `mailto:${email}`;
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Email is not supported on this device');
      }
    } catch (error) {
      console.error('Error opening email:', error);
      handleError(new Error('Failed to open email app'));
    }
  };

  // Handle website
  const handleWebsite = async (website: string) => {
    try {
      const url = website.startsWith('http') ? website : `https://${website}`;
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Web browsing is not supported on this device');
      }
    } catch (error) {
      console.error('Error opening website:', error);
      handleError(new Error('Failed to open website'));
    }
  };

  // Loading state
  if (areaDetails === undefined) {
    return (
      <Sheet modal open={isOpen} onOpenChange={onOpenChange} snapPoints={[85]} dismissOnSnapToBottom>
        <Sheet.Overlay backgroundColor="rgba(0, 0, 0, 0.5)" />
        <Sheet.Handle />
        <Sheet.Frame padding="$4" backgroundColor="$background">
          <YStack flex={1} justifyContent="center" alignItems="center" gap="$4">
            <Spinner size="large" />
            <Text color="$gray10">Loading legal area details...</Text>
          </YStack>
        </Sheet.Frame>
      </Sheet>
    );
  }

  // Error state or no data
  if (!areaDetails?.area) {
    return (
      <Sheet modal open={isOpen} onOpenChange={onOpenChange} snapPoints={[85]} dismissOnSnapToBottom>
        <Sheet.Overlay backgroundColor="rgba(0, 0, 0, 0.5)" />
        <Sheet.Handle />
        <Sheet.Frame padding="$4" backgroundColor="$background">
          <YStack flex={1} justifyContent="center" alignItems="center" gap="$4">
            <Ionicons name="alert-circle-outline" size={48} color="#ef4444" />
            <Text fontSize="$5" color="$red10">Legal area not found</Text>
            <Text fontSize="$3" color="$gray10" textAlign="center">
              The requested legal area could not be loaded. Please try again.
            </Text>
            <Button onPress={() => onOpenChange(false)}>
              Close
            </Button>
          </YStack>
        </Sheet.Frame>
      </Sheet>
    );
  }

  const { area, keyConsiderations, commonScenarios, relatedAreas } = areaDetails;

  return (
    <Sheet modal open={isOpen} onOpenChange={onOpenChange} snapPoints={[85]} dismissOnSnapToBottom>
      <Sheet.Overlay backgroundColor="rgba(0, 0, 0, 0.5)" />
      <Sheet.Handle />
      <Sheet.Frame backgroundColor="$background">
        <ScrollView flex={1} showsVerticalScrollIndicator={false}>
          <YStack gap="$4" padding="$4" paddingBottom="$8">

            {/* Header Section */}
            <YStack gap="$3">
              <XStack justifyContent="space-between" alignItems="flex-start">
                <YStack flex={1} gap="$2">
                  <H2 color="$color" fontSize="$7" fontWeight="bold">
                    {area.title}
                  </H2>
                  <Text fontSize="$4" color="$gray10" lineHeight="$4">
                    {area.shortDescription}
                  </Text>
                </YStack>
                <Button
                  size="$3"
                  circular
                  backgroundColor="$gray3"
                  onPress={() => onOpenChange(false)}
                  icon={<Ionicons name="close" size={18} color="gray" />}
                />
              </XStack>

              {/* Tags */}
              {area.tags && area.tags.length > 0 && (
                <XStack gap="$2" flexWrap="wrap">
                  {area.tags.map((tag, index) => (
                    <View
                      key={index}
                      backgroundColor="$blue2"
                      paddingHorizontal="$3"
                      paddingVertical="$1.5"
                      borderRadius="$4"
                    >
                      <Text fontSize="$2" color="$blue11" fontWeight="500">
                        {tag}
                      </Text>
                    </View>
                  ))}
                </XStack>
              )}
            </YStack>

            <Separator />

            {/* Key Considerations Section */}
            {keyConsiderations && keyConsiderations.length > 0 && (
              <YStack gap="$3">
                <H3 color="$color" fontSize="$5" fontWeight="600">
                  Key Considerations
                </H3>
                {keyConsiderations.map((consideration) => (
                  <Card key={consideration._id} padding="$3" bordered>
                    <YStack gap="$2">
                      <H4 fontSize="$4" fontWeight="500" color="$color">
                        {consideration.title}
                      </H4>
                      <Text fontSize="$3" color="$gray11" lineHeight="$3">
                        {consideration.description}
                      </Text>
                    </YStack>
                  </Card>
                ))}
              </YStack>
            )}

            {/* Common Scenarios Section */}
            {commonScenarios && commonScenarios.length > 0 && (
              <YStack gap="$3">
                <H3 color="$color" fontSize="$5" fontWeight="600">
                  Common Scenarios
                </H3>
                {commonScenarios.map((scenario) => (
                  <Card key={scenario._id} padding="$3" bordered>
                    <YStack gap="$2">
                      <H4 fontSize="$4" fontWeight="500" color="$color">
                        {scenario.title}
                      </H4>
                      <Text fontSize="$3" color="$gray11" lineHeight="$3">
                        {scenario.description}
                      </Text>
                    </YStack>
                  </Card>
                ))}
              </YStack>
            )}

            {/* Related Legal Professionals Section */}
            {lawyers && lawyers.length > 0 && (
              <YStack gap="$3">
                <H3 color="$color" fontSize="$5" fontWeight="600">
                  Legal Professionals
                </H3>
                {lawyers.map((lawyer) => (
                  <Card key={lawyer._id} padding="$3" bordered pressStyle={{ backgroundColor: "$gray2" }}>
                    <XStack gap="$3" alignItems="center">
                      <Avatar circular size="$4">
                        <Avatar.Image src={lawyer.profileImage?.thumbnail} />
                        <Avatar.Fallback backgroundColor="$blue10">
                          <Text color="white" fontWeight="bold">
                            {lawyer.name.charAt(0)}
                          </Text>
                        </Avatar.Fallback>
                      </Avatar>

                      <YStack flex={1} gap="$1">
                        <Text fontSize="$4" fontWeight="600" color="$color">
                          {lawyer.name}
                        </Text>
                        {lawyer.firm && (
                          <Text fontSize="$3" color="$gray10">
                            {lawyer.firm}
                          </Text>
                        )}
                        {lawyer.location && (
                          <Text fontSize="$2" color="$gray9">
                            {lawyer.location.city}, {lawyer.location.province}
                          </Text>
                        )}
                      </YStack>

                      <XStack gap="$2">
                        <Button
                          size="$2"
                          circular
                          backgroundColor="$green2"
                          onPress={() => handleCall(lawyer.phone)}
                          icon={<Ionicons name="call" size={16} color="#22c55e" />}
                        />
                        {lawyer.email && (
                          <Button
                            size="$2"
                            circular
                            backgroundColor="$blue2"
                            onPress={() => handleEmail(lawyer.email!)}
                            icon={<Ionicons name="mail" size={16} color="#0ea5e9" />}
                          />
                        )}
                      </XStack>
                    </XStack>
                  </Card>
                ))}

                {/* Load More Lawyers */}
                {(lawyersStatus === "CanLoadMore" || lawyersStatus === "LoadingMore") && (
                  <Button
                    onPress={() => loadMoreLawyers(3)}
                    backgroundColor="$gray3"
                    color="$gray12"
                    disabled={lawyersStatus === "LoadingMore"}
                    icon={
                      lawyersStatus === "LoadingMore" ? (
                        <ActivityIndicator size="small" />
                      ) : (
                        <Ionicons name="chevron-down" size={16} color="gray" />
                      )
                    }
                  >
                    {lawyersStatus === "LoadingMore" ? "Loading..." : "Load More Lawyers"}
                  </Button>
                )}
              </YStack>
            )}

            {/* Legal Aid Services Section */}
            {services && services.length > 0 && (
              <YStack gap="$3">
                <H3 color="$color" fontSize="$5" fontWeight="600">
                  Legal Aid Services
                </H3>
                {services.map((service) => (
                  <Card key={service._id} padding="$3" bordered pressStyle={{ backgroundColor: "$gray2" }}>
                    <YStack gap="$2">
                      <XStack justifyContent="space-between" alignItems="flex-start">
                        <YStack flex={1} gap="$1">
                          <Text fontSize="$4" fontWeight="600" color="$color">
                            {service.name}
                          </Text>
                          <Text fontSize="$3" color="$gray11" lineHeight="$3">
                            {service.description}
                          </Text>
                          {service.location && (
                            <Text fontSize="$2" color="$gray10">
                              📍 {service.location.city}, {service.location.province}
                            </Text>
                          )}
                        </YStack>

                        <XStack gap="$2" marginLeft="$2">
                          <Button
                            size="$2"
                            circular
                            backgroundColor="$green2"
                            onPress={() => handleCall(service.phone)}
                            icon={<Ionicons name="call" size={16} color="#22c55e" />}
                          />
                          {service.email && (
                            <Button
                              size="$2"
                              circular
                              backgroundColor="$blue2"
                              onPress={() => handleEmail(service.email!)}
                              icon={<Ionicons name="mail" size={16} color="#0ea5e9" />}
                            />
                          )}
                          {service.website && (
                            <Button
                              size="$2"
                              circular
                              backgroundColor="$purple2"
                              onPress={() => handleWebsite(service.website!)}
                              icon={<Ionicons name="globe" size={16} color="#8b5cf6" />}
                            />
                          )}
                        </XStack>
                      </XStack>

                      {/* Service badges */}
                      <XStack gap="$2" flexWrap="wrap">
                        {service.isFree && (
                          <View backgroundColor="$green2" paddingHorizontal="$2" paddingVertical="$1" borderRadius="$3">
                            <Text fontSize="$1" color="$green11" fontWeight="600">FREE</Text>
                          </View>
                        )}
                        {service.isEmergency && (
                          <View backgroundColor="$red2" paddingHorizontal="$2" paddingVertical="$1" borderRadius="$3">
                            <Text fontSize="$1" color="$red11" fontWeight="600">EMERGENCY</Text>
                          </View>
                        )}
                        {service.isWalkInAvailable && (
                          <View backgroundColor="$blue2" paddingHorizontal="$2" paddingVertical="$1" borderRadius="$3">
                            <Text fontSize="$1" color="$blue11" fontWeight="600">WALK-IN</Text>
                          </View>
                        )}
                      </XStack>
                    </YStack>
                  </Card>
                ))}

                {/* Load More Services */}
                {(servicesStatus === "CanLoadMore" || servicesStatus === "LoadingMore") && (
                  <Button
                    onPress={() => loadMoreServices(2)}
                    backgroundColor="$gray3"
                    color="$gray12"
                    disabled={servicesStatus === "LoadingMore"}
                    icon={
                      servicesStatus === "LoadingMore" ? (
                        <ActivityIndicator size="small" />
                      ) : (
                        <Ionicons name="chevron-down" size={16} color="gray" />
                      )
                    }
                  >
                    {servicesStatus === "LoadingMore" ? "Loading..." : "Load More Services"}
                  </Button>
                )}
              </YStack>
            )}

            {/* Related Areas Section */}
            {relatedAreas && relatedAreas.length > 0 && (
              <YStack gap="$3">
                <H3 color="$color" fontSize="$5" fontWeight="600">
                  Related Legal Areas
                </H3>
                {relatedAreas.filter((area): area is NonNullable<typeof area> => Boolean(area)).map((relatedArea) => (
                  <Card
                    key={relatedArea._id}
                    padding="$3"
                    bordered
                    pressStyle={{ backgroundColor: "$gray2" }}
                    onPress={() => {
                      // Navigate to related area (to be implemented)
                      console.log('Navigate to related area:', relatedArea.title);
                    }}
                  >
                    <XStack justifyContent="space-between" alignItems="center">
                      <YStack flex={1}>
                        <Text fontSize="$4" fontWeight="500" color="$color">
                          {relatedArea.title}
                        </Text>
                        <Text fontSize="$3" color="$gray10" numberOfLines={2}>
                          {relatedArea.shortDescription}
                        </Text>
                      </YStack>
                      <Ionicons name="chevron-forward" size={16} color="gray" />
                    </XStack>
                  </Card>
                ))}
              </YStack>
            )}

          </YStack>
        </ScrollView>
      </Sheet.Frame>
    </Sheet>
  );
}

export default function LegalAreaDetailSheet(props: LegalAreaDetailSheetProps) {
  const handleSheetError = (error: Error, errorInfo: any) => {
    console.error('Legal Area Detail Sheet Error:', error, errorInfo);
    // In production, send to error tracking service
  };

  return (
    <ErrorBoundary onError={handleSheetError}>
      <LegalAreaDetailSheetContent {...props} />
    </ErrorBoundary>
  );
}