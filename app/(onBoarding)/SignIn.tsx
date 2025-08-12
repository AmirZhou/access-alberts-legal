import { View, YStack, Image, Text, XStack, H1, Paragraph, Button, ScrollView } from "tamagui";
import { SignInWithGoogle } from "../auth/oauth/SignInWithGoogle";
import { SignInWithReset } from "../auth/password/SignInWithReset";
import { Dimensions, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from '@expo/vector-icons';

// Header section with branding and welcome message
function HeaderSection() {
  const dims = Dimensions.get("screen");
  // Reduced logo size by 40% as recommended
  const imageSize = Math.min(dims.width * 0.15, dims.height * 0.08, 60);

  return (
    <YStack
      alignItems="center"
      justifyContent="center"
      paddingTop="$8"
      paddingBottom="$6"
      gap="$4"
    >
      <Image
        source={require("../../assets/images/icon.png")}
        width={imageSize}
        height={imageSize}
      />
      
      <YStack alignItems="center" gap="$2">
        <H1 
          fontSize="$10" 
          fontWeight="$8" 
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

// Authentication form container
function AuthenticationSection({ children }: { children: React.ReactNode }) {
  return (
    <YStack
      width="100%"
      maxWidth={400}
      alignItems="stretch"
      gap="$4"
      paddingHorizontal="$4"
    >
      {children}
    </YStack>
  );
}

// Enhanced divider
function DividerSection() {
  return (
    <XStack
      alignItems="center"
      width="100%"
      maxWidth={400}
      paddingVertical="$5"
      paddingHorizontal="$4"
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
      width="100%"
    >
      <XStack gap="$4" alignItems="center" flexWrap="wrap" justifyContent="center">
        <Button
          size="$3"
          chromeless
          color="$blue11"
          fontWeight="$6"
          onPress={() => {
            // TODO: Navigate to privacy policy
            console.log('Navigate to privacy policy');
          }}
        >
          Privacy Policy
        </Button>
        
        <Text color="$gray9" fontSize="$2">•</Text>
        
        <Button
          size="$3"
          chromeless
          color="$blue11"
          fontWeight="$6"
          onPress={() => {
            // TODO: Navigate to terms of service
            console.log('Navigate to terms of service');
          }}
        >
          Terms of Service
        </Button>
      </XStack>
      
      <YStack alignItems="center" gap="$3">
        {/* Enhanced security messaging */}
        <XStack alignItems="center" gap="$3" paddingHorizontal="$3" paddingVertical="$2" backgroundColor="$green2" borderRadius="$3">
          <Ionicons name="shield-checkmark" size={20} color="#10b981" />
          <YStack gap="$1">
            <Text fontSize="$3" color="$green11" fontWeight="$6">
              Confidential & Secure
            </Text>
            <Text fontSize="$2" color="$green10">
              Your information is protected under legal privilege
            </Text>
          </YStack>
        </XStack>
        
        {/* Government trust indicator */}
        <XStack alignItems="center" gap="$2">
          <Text fontSize="$2" color="$gray11" fontWeight="$5">
            Trusted by 50,000+ Albertans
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
      <ScrollView 
        flex={1}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ minHeight: '100%' }}
      >
        <YStack 
          flex={1}
          alignItems="stretch" 
          gap="$4"
        >
          <HeaderSection />
          
          <YStack width="100%" alignItems="center" gap="$4">
            <AuthenticationSection>
              <SignInWithReset />
            </AuthenticationSection>
            
            <DividerSection />
            
            <View 
              width="100%" 
              maxWidth={400}
              paddingHorizontal="$4"
            >
              <SignInWithGoogle />
            </View>
          </YStack>

          {/* Footer with legal links */}
          <FooterSection />
        </YStack>
      </ScrollView>
    </View>
  );
}
