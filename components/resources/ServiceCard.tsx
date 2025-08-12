import React from 'react';
import { XStack, YStack, Text, Button, Card, View, H4 } from 'tamagui';
import { Ionicons } from '@expo/vector-icons';
import type { Doc, Id } from '../../convex/_generated/dataModel';

interface ServiceCardProps {
  service: Doc<"legalAidServices">;
  onCall: (phone: string, id: Id<"legalAidServices">) => void;
  onEmail: (email: string, id: Id<"legalAidServices">) => void;
  onWebsite: (website: string, id: Id<"legalAidServices">) => void;
  onToggleFavorite: (id: Id<"legalAidServices">) => void;
  isFavorited?: boolean;
}

export function ServiceCard({ 
  service, 
  onCall, 
  onEmail, 
  onWebsite, 
  onToggleFavorite,
  isFavorited = false 
}: ServiceCardProps) {
  return (
    <Card 
      size="$4" 
      bordered 
      marginBottom="$3"
      animation="quick"
      pressStyle={{ scale: 0.98 }}
    >
      <Card.Header>
        <YStack gap="$2">
          <XStack justifyContent="space-between" alignItems="flex-start">
            <YStack flex={1} gap="$1">
              <H4 color="$color">
                {service.name}
              </H4>
              <Text fontSize="$3" color="$gray11" numberOfLines={2}>
                {service.description}
              </Text>
            </YStack>
            
            <Button
              size="$2"
              circular
              backgroundColor="transparent"
              onPress={() => onToggleFavorite(service._id)}
              icon={<Ionicons 
                name={isFavorited ? "heart" : "heart-outline"} 
                size={20} 
                color={isFavorited ? "#ef4444" : "gray"} 
              />}
            />
          </XStack>

          <XStack gap="$2" alignItems="center" flexWrap="wrap">
            {service.location && (
              <XStack alignItems="center" gap="$1">
                <Ionicons name="location-outline" size={14} color="gray" />
                <Text fontSize="$2" color="$gray10">
                  {service.location.city}, {service.location.province}
                </Text>
              </XStack>
            )}
            {service.isFree && (
              <View backgroundColor="$green2" paddingHorizontal="$2" paddingVertical="$1" borderRadius="$2">
                <Text fontSize="$1" color="$green11" fontWeight="600">
                  FREE
                </Text>
              </View>
            )}
            {service.isEmergency && (
              <View backgroundColor="$red2" paddingHorizontal="$2" paddingVertical="$1" borderRadius="$2">
                <Text fontSize="$1" color="$red11" fontWeight="600">
                  EMERGENCY
                </Text>
              </View>
            )}
            {service.isWalkInAvailable && (
              <View backgroundColor="$blue2" paddingHorizontal="$2" paddingVertical="$1" borderRadius="$2">
                <Text fontSize="$1" color="$blue11" fontWeight="600">
                  WALK-IN
                </Text>
              </View>
            )}
          </XStack>

          {service.hoursOfOperation && (
            <XStack alignItems="center" gap="$1">
              <Ionicons name="time-outline" size={14} color="gray" />
              <Text fontSize="$2" color="$gray10">
                {service.hoursOfOperation}
              </Text>
            </XStack>
          )}

          {service.languages && service.languages.length > 0 && (
            <XStack alignItems="center" gap="$1">
              <Ionicons name="language-outline" size={14} color="gray" />
              <Text fontSize="$2" color="$gray10">
                {service.languages.join(', ')}
              </Text>
            </XStack>
          )}

          <XStack gap="$2" marginTop="$2">
            <Button
              size="$2"
              backgroundColor="$green2"
              color="$green11"
              onPress={() => onCall(service.phone, service._id)}
              icon={<Ionicons name="call" size={14} color="#22c55e" />}
              flex={1}
            >
              Call
            </Button>
            {service.email && (
              <Button
                size="$2"
                backgroundColor="$blue2"
                color="$blue11"
                onPress={() => onEmail(service.email!, service._id)}
                icon={<Ionicons name="mail" size={14} color="#0ea5e9" />}
                flex={1}
              >
                Email
              </Button>
            )}
            {service.website && (
              <Button
                size="$2"
                backgroundColor="$purple2"
                color="$purple11"
                onPress={() => onWebsite(service.website!, service._id)}
                icon={<Ionicons name="globe" size={14} color="#8b5cf6" />}
                flex={1}
              >
                Website
              </Button>
            )}
          </XStack>
        </YStack>
      </Card.Header>
    </Card>
  );
}