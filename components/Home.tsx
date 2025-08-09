import { Dimensions } from "react-native";
import { View, Text, H1, YStack } from "tamagui";
import { Ionicons } from "@expo/vector-icons";
import Carousel from "react-native-reanimated-carousel";

const { width } = Dimensions.get('window');

export default function Home() {
  const carouselData = [
    { id: 1, title: "Find a Lawyer", icon: "person", color: "#007AFF" },
    { id: 2, title: "Legal Aid", icon: "heart", color: "#E74C3C" },
    { id: 3, title: "Emergency Help", icon: "warning", color: "#FF6B35" },
    { id: 4, title: "Documents", icon: "document", color: "#4ECDC4" },
    { id: 5, title: "Court Info", icon: "business", color: "#45B7D1" },
  ];

  const renderCarouselItem = ({ item }: { item: typeof carouselData[0] }) => (
    <View
      backgroundColor={item.color}
      borderRadius="$6"
      padding="$4"
      alignItems="center"
      justifyContent="center"
      marginHorizontal="$2"
      shadowColor="$shadowColor"
      shadowOpacity={0.1}
      shadowRadius="$2"
      elevation={3}
      height={120}
    >
      <Ionicons name={item.icon as any} size={32} color="white" />
      <Text color="white" fontSize="$4" fontWeight="600" marginTop="$2" textAlign="center">
        {item.title}
      </Text>
    </View>
  );

  return (
    <YStack flex={1} backgroundColor="$background" paddingTop="$8">
      <YStack padding="$4" alignItems="center">
        <H1 textAlign="center" marginBottom="$2">
          Legal Help Hub
        </H1>
        <Text
          fontSize="$3"
          color="$color10"
          textAlign="center"
          lineHeight="$1"
        >
          Your gateway to legal resources and assistance
        </Text>
      </YStack>

      <YStack paddingHorizontal="$4" marginTop="$6">
        <Text fontSize="$5" fontWeight="600" marginBottom="$3">
          Quick Actions
        </Text>
        <Carousel
          width={width * 0.7}
          height={120}
          data={carouselData}
          scrollAnimationDuration={1000}
          renderItem={renderCarouselItem}
          mode="parallax"
          modeConfig={{
            parallaxScrollingScale: 0.9,
            parallaxScrollingOffset: 50,
          }}
        />
      </YStack>
    </YStack>
  );
}