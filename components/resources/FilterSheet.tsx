import React from 'react';
import { Sheet, YStack, XStack, Text, Button, ScrollView, H3 } from 'tamagui';
import { Ionicons } from '@expo/vector-icons';

export interface FilterState {
  acceptsLegalAid?: boolean;
  city?: string;
  province?: string;
  minRating?: number;
  languages?: string[];
  isFree?: boolean;
  isEmergency?: boolean;
}

interface FilterSheetProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  activeTab: 'lawyers' | 'services';
}

const ALBERTA_CITIES = ['Calgary', 'Edmonton', 'Red Deer', 'Lethbridge', 'Medicine Hat'];

export function FilterSheet({ 
  isOpen, 
  onOpenChange, 
  filters, 
  onFiltersChange,
  activeTab 
}: FilterSheetProps) {
  return (
    <Sheet 
      modal 
      open={isOpen} 
      onOpenChange={onOpenChange}
      snapPoints={[70]}
      dismissOnSnapToBottom
    >
      <Sheet.Overlay backgroundColor="rgba(0, 0, 0, 0.5)" />
      <Sheet.Handle />
      <Sheet.Frame padding="$4" backgroundColor="$background">
        <YStack gap="$4">
          <H3>Filter Options</H3>
          
          {activeTab === 'lawyers' && (
            <YStack gap="$2">
              <Text fontSize="$3" fontWeight="600">Legal Aid</Text>
              <XStack gap="$2">
                <Button
                  size="$3"
                  backgroundColor={filters.acceptsLegalAid === true ? "$blue9" : "$gray2"}
                  onPress={() => onFiltersChange({ ...filters, acceptsLegalAid: true })}
                >
                  Accepts Legal Aid
                </Button>
                <Button
                  size="$3"
                  backgroundColor={filters.acceptsLegalAid === false ? "$blue9" : "$gray2"}
                  onPress={() => onFiltersChange({ ...filters, acceptsLegalAid: false })}
                >
                  Private Only
                </Button>
                <Button
                  size="$3"
                  backgroundColor={filters.acceptsLegalAid === undefined ? "$blue9" : "$gray2"}
                  onPress={() => onFiltersChange({ ...filters, acceptsLegalAid: undefined })}
                >
                  All
                </Button>
              </XStack>
            </YStack>
          )}

          {activeTab === 'services' && (
            <YStack gap="$2">
              <Text fontSize="$3" fontWeight="600">Service Type</Text>
              <XStack gap="$2" flexWrap="wrap">
                <Button
                  size="$3"
                  backgroundColor={filters.isFree ? "$green9" : "$gray2"}
                  onPress={() => onFiltersChange({ ...filters, isFree: !filters.isFree })}
                  icon={<Ionicons name="checkmark-circle" size={16} />}
                >
                  Free Services
                </Button>
                <Button
                  size="$3"
                  backgroundColor={filters.isEmergency ? "$red9" : "$gray2"}
                  onPress={() => onFiltersChange({ ...filters, isEmergency: !filters.isEmergency })}
                  icon={<Ionicons name="warning" size={16} />}
                >
                  Emergency
                </Button>
              </XStack>
            </YStack>
          )}

          <YStack gap="$2">
            <Text fontSize="$3" fontWeight="600">Location</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <XStack gap="$2">
                {ALBERTA_CITIES.map(city => (
                  <Button
                    key={city}
                    size="$3"
                    backgroundColor={filters.city === city ? "$blue9" : "$gray2"}
                    onPress={() => onFiltersChange({ 
                      ...filters, 
                      city: filters.city === city ? undefined : city 
                    })}
                  >
                    {city}
                  </Button>
                ))}
              </XStack>
            </ScrollView>
          </YStack>

          <XStack gap="$3">
            <Button
              flex={1}
              size="$4"
              backgroundColor="$gray3"
              onPress={() => {
                onFiltersChange({});
                onOpenChange(false);
              }}
            >
              Clear All
            </Button>
            <Button
              flex={1}
              size="$4"
              backgroundColor="$blue9"
              color="white"
              onPress={() => onOpenChange(false)}
            >
              Apply Filters
            </Button>
          </XStack>
        </YStack>
      </Sheet.Frame>
    </Sheet>
  );
}