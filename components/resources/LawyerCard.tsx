import React from 'react';
import { XStack, YStack, Text, Button, Card, Avatar, View, H4 } from 'tamagui';
import { Ionicons } from '@expo/vector-icons';
import type { Doc, Id } from '../../convex/_generated/dataModel';

interface LawyerCardProps {
  lawyer: Doc<"lawyers">;
  onCall: (phone: string, id: Id<"lawyers">) => void;
  onEmail: (email: string, id: Id<"lawyers">) => void;
  onWebsite: (website: string, id: Id<"lawyers">) => void;
  onToggleFavorite: (id: Id<"lawyers">) => void;
  isFavorited?: boolean;
}

export function LawyerCard({ 
  lawyer, 
  onCall, 
  onEmail, 
  onWebsite, 
  onToggleFavorite,
  isFavorited = false 
}: LawyerCardProps) {
  return (
    <Card 
      size="$4" 
      bordered 
      marginBottom="$3"
      animation="quick"
      pressStyle={{ scale: 0.98 }}
    >
      <Card.Header>
        <XStack gap="$3" alignItems="flex-start">
          <Avatar circular size="$5">
            <Avatar.Image src={lawyer.profileImage?.thumbnail} />
            <Avatar.Fallback backgroundColor="$blue10">
              <Text color="white" fontWeight="bold" fontSize="$5">
                {lawyer.name.charAt(0)}
              </Text>
            </Avatar.Fallback>
          </Avatar>

          <YStack flex={1} gap="$2">
            <XStack justifyContent="space-between" alignItems="flex-start">
              <YStack flex={1}>
                <H4 color="$color" numberOfLines={1}>
                  {lawyer.name}
                </H4>
                {lawyer.firm && (
                  <Text fontSize="$3" color="$gray10" numberOfLines={1}>
                    {lawyer.firm}
                  </Text>
                )}
              </YStack>
              
              <Button
                size="$2"
                circular
                backgroundColor="transparent"
                onPress={() => onToggleFavorite(lawyer._id)}
                icon={<Ionicons 
                  name={isFavorited ? "heart" : "heart-outline"} 
                  size={20} 
                  color={isFavorited ? "#ef4444" : "gray"} 
                />}
              />
            </XStack>

            <XStack gap="$2" alignItems="center">
              {lawyer.location && (
                <XStack alignItems="center" gap="$1">
                  <Ionicons name="location-outline" size={14} color="gray" />
                  <Text fontSize="$2" color="$gray10">
                    {lawyer.location.city}, {lawyer.location.province}
                  </Text>
                </XStack>
              )}
              {lawyer.acceptsLegalAid && (
                <View backgroundColor="$green2" paddingHorizontal="$2" paddingVertical="$1" borderRadius="$2">
                  <Text fontSize="$1" color="$green11" fontWeight="600">
                    LEGAL AID
                  </Text>
                </View>
              )}
            </XStack>

            {lawyer.rating && (
              <XStack alignItems="center" gap="$1">
                <Ionicons name="star" size={14} color="#FFB800" />
                <Text fontSize="$2" color="$gray11">
                  {lawyer.rating.toFixed(1)} ({lawyer.reviewCount} reviews)
                </Text>
                {lawyer.yearsOfExperience && (
                  <Text fontSize="$2" color="$gray10" marginLeft="$2">
                    • {lawyer.yearsOfExperience} years exp.
                  </Text>
                )}
              </XStack>
            )}

            {lawyer.languages && lawyer.languages.length > 1 && (
              <XStack gap="$1" alignItems="center">
                <Ionicons name="language-outline" size={14} color="gray" />
                <Text fontSize="$2" color="$gray10">
                  {lawyer.languages.join(', ')}
                </Text>
              </XStack>
            )}

            <XStack gap="$2" marginTop="$2">
              <Button
                size="$2"
                backgroundColor="$green2"
                color="$green11"
                onPress={() => onCall(lawyer.phone, lawyer._id)}
                icon={<Ionicons name="call" size={14} color="#22c55e" />}
                flex={1}
              >
                Call
              </Button>
              {lawyer.email && (
                <Button
                  size="$2"
                  backgroundColor="$blue2"
                  color="$blue11"
                  onPress={() => onEmail(lawyer.email!, lawyer._id)}
                  icon={<Ionicons name="mail" size={14} color="#0ea5e9" />}
                  flex={1}
                >
                  Email
                </Button>
              )}
              {lawyer.website && (
                <Button
                  size="$2"
                  backgroundColor="$purple2"
                  color="$purple11"
                  onPress={() => onWebsite(lawyer.website!, lawyer._id)}
                  icon={<Ionicons name="globe" size={14} color="#8b5cf6" />}
                  flex={1}
                >
                  Website
                </Button>
              )}
            </XStack>
          </YStack>
        </XStack>
      </Card.Header>
    </Card>
  );
}