import { View, YStack, Image, Text, XStack, H1, Paragraph, Button } from "tamagui";
import { SignInWithGoogle } from "../auth/oauth/SignInWithGoogle";
import { SignInWithReset } from "../auth/password/SignInWithReset";
import { Dimensions, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from '@expo/vector-icons';

// Header section with branding and welcome message
function HeaderSection() {
  const dims = Dimensions.get("screen");
  const imageSize = Math.min(dims.width * 0.25, dims.height * 0.12, 100);

  return (
    <YStack
      alignItems="center"
      justifyContent="center"
      paddingTop="$8"
      paddingBottom="$6"
      gap="$4"
      accessible={true}
      accessibilityHint="App header with logo and welcome message"
    >
      <Image
        source={require("../../assets/images/icon.png")}
        width={imageSize}
        height={imageSize}
        resizeMode="contain"
        accessible={true}
        accessibilityHint="Legal Aid Alberta App Logo"
      />
      
      <YStack alignItems="center" gap="$2" maxWidth={300}>
        <H1 
          fontSize="$8" 
          fontWeight="$7" 
          textAlign="center"
          color="$color"
        >
          Welcome Back
        </H1>
        
        <Paragraph 
          fontSize="$4" 
          color="$gray11" 
          textAlign="center" 
          lineHeight="$5"
        >
          Access legal resources and connect with legal professionals in Alberta
        </Paragraph>
      </YStack>
    </YStack>
  );
}

// Authentication form container with accessibility features
function AuthenticationSection({ children }: { children: React.ReactNode }) {
  return (
    <YStack
      width="100%"
      maxWidth={400}
      alignItems="stretch"
      gap="$4"
      paddingHorizontal="$4"
      accessible={true}
      accessibilityHint="Sign in form with email and password fields"
    >
      {children}
    </YStack>
  );
}

// Enhanced divider with accessibility
function DividerSection() {
  return (
    <XStack
      alignItems="center"
      width="100%"
      maxWidth={400}
      paddingVertical="$5"
      paddingHorizontal="$4"
      accessible={true}
      accessibilityHint="Divider between form login and social login options"
    >
      <View
        flex={1}
        height={1}
        backgroundColor="$gray6"
      />
      <Text
        paddingHorizontal="$5"
        fontSize="$3"
        color="$gray11"
        fontWeight="$6"
        textAlign="center"
      >
        OR
      </Text>
      <View
        flex={1}
        height={1}
        backgroundColor="$gray6"
      />
    </XStack>
  );
}

// Footer with legal links and privacy information
function FooterSection() {
  return (
    <YStack 
      alignItems="center" 
      gap="$3" 
      paddingTop="$6"
      paddingBottom="$4"
      maxWidth={400}
    >
      <XStack gap="$4" alignItems="center" flexWrap="wrap" justifyContent="center">
        <Button
          size="$2"
          chromeless
          color="$blue10"
          fontWeight="$5"
          accessible={true}
          accessibilityHint="Opens Privacy Policy page"
          onPress={() => {
            // TODO: Navigate to privacy policy
            console.log('Navigate to privacy policy');
          }}
        >
          Privacy Policy
        </Button>
        
        <Text color="$gray9" fontSize="$2">•</Text>
        
        <Button
          size="$2"
          chromeless
          color="$blue10"
          fontWeight="$5"
          accessible={true}
          accessibilityHint="Opens Terms of Service page"
          onPress={() => {
            // TODO: Navigate to terms of service
            console.log('Navigate to terms of service');
          }}
        >
          Terms of Service
        </Button>
      </XStack>
      
      <YStack alignItems="center" gap="$2">
        <XStack alignItems="center" gap="$2">
          <Ionicons name="shield-checkmark" size={16} color="#10b981" />
          <Text fontSize="$2" color="$gray11">
            Your data is encrypted and secure
          </Text>
        </XStack>
        
        <Text 
          fontSize="$1" 
          color="$gray10" 
          textAlign="center"
        >
          © 2025 Legal Aid Alberta. All rights reserved.
        </Text>
      </YStack>
    </YStack>
  );
}

export function SignIn() {
  const insets = useSafeAreaInsets();

  return (
    <View 
      flex={1} 
      backgroundColor="$background"
      paddingTop={insets.top}
      paddingBottom={insets.bottom}
    >
      <YStack 
        flex={1} 
        justifyContent="space-between" 
        alignItems="center" 
        paddingHorizontal="$4"
        accessible={true}
        accessibilityHint="Sign in screen with form and social login options"
      >
        {/* Top section with header and form */}
        <YStack flex={1} justifyContent="center" alignItems="center" gap="$2" width="100%">
          <HeaderSection />
          
          <AuthenticationSection>
            <SignInWithReset />
          </AuthenticationSection>
          
          <DividerSection />
          
          <View 
            width="100%" 
            maxWidth={400} 
            paddingHorizontal="$4"
            accessible={true}
            accessibilityHint="Social sign in options including Google"
          >
            <SignInWithGoogle />
          </View>
        </YStack>

        {/* Footer with legal links */}
        <FooterSection />
      </YStack>
    </View>
  );
}
