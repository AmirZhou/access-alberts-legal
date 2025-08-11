import { View, YStack, Image, Separator, Text, XStack } from "tamagui";
import { SignInWithGoogle } from "../auth/oauth/SignInWithGoogle";
import { SignInWithReset } from "../auth/password/SignInWithReset";
import { Dimensions } from "react-native";

// ImageSection component for top visual element
function ImageSection() {
  const dims = Dimensions.get("screen");
  
  // Responsive sizing based on screen dimensions
  const imageSize = Math.min(dims.width * 0.3, dims.height * 0.15, 120);
  
  return (
    <View 
      alignItems="center" 
      justifyContent="center"
      paddingTop="$6"
      paddingBottom="$4"
      flex={0.3}
      minHeight={100}
    >
      <Image
        source={require("../../assets/images/icon.png")}
        width={imageSize}
        height={imageSize}
        resizeMode="contain"
      />
    </View>
  );
}

// AuthenticationSection component for email/password form
function AuthenticationSection({ children }: { children: React.ReactNode }) {
  return (
    <YStack 
      width="100%" 
      maxWidth={400}
      alignItems="stretch" 
      gap="$3"
      paddingHorizontal="$4"
    >
      {children}
    </YStack>
  );
}

// DividerSection component for visual separation between authentication methods
function DividerSection() {
  return (
    <XStack 
      alignItems="center" 
      width="100%" 
      maxWidth={400} 
      paddingVertical="$4"
      paddingHorizontal="$3"
    >
      <Separator 
        flex={1} 
        borderColor="$borderColor" 
        borderWidth={0.5}
      />
      <Text 
        paddingHorizontal="$3" 
        fontSize="$3" 
        color="$color" 
        fontWeight="500"
        textAlign="center"
      >
        OR
      </Text>
      <Separator 
        flex={1} 
        borderColor="$borderColor" 
        borderWidth={0.5}
      />
    </XStack>
  );
}

export function SignIn() {
  const dims = Dimensions.get("screen");

  return (
    <View height={dims.height} width={dims.width}>
      <YStack flex={1} justifyContent="center" alignItems="center" padding="$4" gap="$4">
        <ImageSection />
        <AuthenticationSection>
          <SignInWithReset />
        </AuthenticationSection>
        <DividerSection />
        <View width="100%" maxWidth={400} paddingHorizontal="$4">
          <SignInWithGoogle />
        </View>
      </YStack>
    </View>
  );
}
