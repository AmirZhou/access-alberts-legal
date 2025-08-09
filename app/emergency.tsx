import { api } from "@/convex/_generated/api";
import { useQuery } from "convex/react";
import { Button, H1, H3, H4, Paragraph, ScrollView, View, XStack, YStack } from "tamagui";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Linking } from "react-native";

export default function Emergency() {
  const emergencyResources = useQuery(api.legalResources.getEmergency);

  const handleCallPress = (phone: string) => {
    const cleanPhone = phone.replace(/[^\d-]/g, '');
    Linking.openURL(`tel:${cleanPhone}`);
  };

  const handleEmailPress = (email: string) => {
    Linking.openURL(`mailto:${email}`);
  };

  const handleWebsitePress = (url: string) => {
    Linking.openURL(url);
  };

  return (
    <ScrollView backgroundColor="$background" flex={1}>
      <YStack padding="$4" gap="$6">
        {/* Header */}
        <YStack gap="$3">
          <XStack alignItems="center" gap="$3">
            <Button
              size="$3"
              circular
              icon={<Ionicons name="arrow-back" size={20} />}
              onPress={() => router.back()}
              chromeless
            />
            <H1>Emergency Legal Help</H1>
          </XStack>
          <Paragraph color="$color11">
            Immediate legal assistance for urgent situations
          </Paragraph>
        </YStack>

        {/* Emergency Contacts */}
        <YStack gap="$4">
          <H3>Emergency Contacts</H3>
          
          <Button
            size="$5"
            backgroundColor="$red9"
            color="white"
            onPress={() => handleCallPress('911')}
            pressStyle={{ backgroundColor: "$red10" }}
          >
            <XStack alignItems="center" gap="$3">
              <Ionicons name="call" size={24} color="white" />
              <YStack alignItems="flex-start">
                <Paragraph color="white" fontWeight="600">Emergency Services - 911</Paragraph>
                <Paragraph color="white" fontSize="$3">Call for immediate danger</Paragraph>
              </YStack>
            </XStack>
          </Button>

          <Button
            size="$5"
            backgroundColor="$purple9"
            color="white"
            onPress={() => handleCallPress('310-1818')}
            pressStyle={{ backgroundColor: "$purple10" }}
          >
            <XStack alignItems="center" gap="$3">
              <Ionicons name="heart" size={24} color="white" />
              <YStack alignItems="flex-start">
                <Paragraph color="white" fontWeight="600">Family Violence Info Line</Paragraph>
                <Paragraph color="white" fontSize="$3">24/7 support - 310-1818</Paragraph>
              </YStack>
            </XStack>
          </Button>

          <Button
            size="$5"
            backgroundColor="$blue9"
            color="white"
            onPress={() => handleCallPress('1-800-563-0808')}
            pressStyle={{ backgroundColor: "$blue10" }}
          >
            <XStack alignItems="center" gap="$3">
              <Ionicons name="chatbubble" size={24} color="white" />
              <YStack alignItems="flex-start">
                <Paragraph color="white" fontWeight="600">Distress Centre Calgary</Paragraph>
                <Paragraph color="white" fontSize="$3">24/7 crisis support</Paragraph>
              </YStack>
            </XStack>
          </Button>
        </YStack>

        {/* Emergency Resources */}
        <YStack gap="$4">
          <H3>Emergency Legal Resources</H3>
          {emergencyResources?.map((resource) => (
            <View
              key={resource._id}
              backgroundColor="$background"
              borderColor="$borderColor"
              borderWidth={1}
              borderRadius="$4"
              padding="$4"
              gap="$3"
            >
              <XStack justifyContent="space-between" alignItems="flex-start">
                <H4 flex={1}>{resource.title}</H4>
                <View
                  backgroundColor="$red9"
                  paddingHorizontal="$2"
                  paddingVertical="$1"
                  borderRadius="$2"
                >
                  <Paragraph color="white" fontSize="$1" fontWeight="600">
                    URGENT
                  </Paragraph>
                </View>
              </XStack>
              
              <Paragraph color="$color11">{resource.description}</Paragraph>
              
              <XStack gap="$3" flexWrap="wrap">
                {resource.phone && (
                  <Button
                    size="$3"
                    variant="outlined"
                    onPress={() => handleCallPress(resource.phone!)}
                    icon={<Ionicons name="call" size={16} />}
                  >
                    {resource.phone}
                  </Button>
                )}
                {resource.email && (
                  <Button
                    size="$3"
                    variant="outlined"
                    onPress={() => handleEmailPress(resource.email!)}
                    icon={<Ionicons name="mail" size={16} />}
                  >
                    Email
                  </Button>
                )}
                {resource.url && (
                  <Button
                    size="$3"
                    variant="outlined"
                    onPress={() => handleWebsitePress(resource.url!)}
                    icon={<Ionicons name="globe" size={16} />}
                  >
                    Website
                  </Button>
                )}
              </XStack>
            </View>
          ))}
        </YStack>

        {/* Safety Tips */}
        <YStack gap="$4">
          <H3>Safety Tips</H3>
          
          <View
            backgroundColor="$blue2"
            borderColor="$blue6"
            borderWidth={1}
            borderRadius="$4"
            padding="$4"
          >
            <XStack gap="$3" alignItems="flex-start">
              <Ionicons name="information-circle" size={24} color="#0ea5e9" />
              <Paragraph flex={1} color="$blue11">
                If you are in immediate physical danger, call 911 first. Legal help can wait until you are safe.
              </Paragraph>
            </XStack>
          </View>

          <View
            backgroundColor="$green2"
            borderColor="$green6"
            borderWidth={1}
            borderRadius="$4"
            padding="$4"
          >
            <XStack gap="$3" alignItems="flex-start">
              <Ionicons name="shield-checkmark" size={24} color="#22c55e" />
              <Paragraph flex={1} color="$green11">
                Document everything related to your legal issue when it's safe to do so.
              </Paragraph>
            </XStack>
          </View>

          <View
            backgroundColor="$orange2"
            borderColor="$orange6"
            borderWidth={1}
            borderRadius="$4"
            padding="$4"
          >
            <XStack gap="$3" alignItems="flex-start">
              <Ionicons name="time" size={24} color="#f97316" />
              <Paragraph flex={1} color="$orange11">
                Many legal issues have time limits. Seek help as soon as possible.
              </Paragraph>
            </XStack>
          </View>
        </YStack>
      </YStack>
    </ScrollView>
  );
}