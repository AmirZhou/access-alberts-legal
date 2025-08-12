import { useAuthActions } from "@convex-dev/auth/react";
import { LogIn } from "@tamagui/lucide-icons";
import { useState } from "react";
import { Button, XStack, Image, Text } from "tamagui";
import { makeRedirectUri } from "expo-auth-session";
import { openAuthSessionAsync } from "expo-web-browser";
import { Platform } from "react-native";
import { LoadingOverlay } from "../../../components/ui/LoadingOverlay";

// Use environment variables for redirect URLs
const getRedirectUrl = () => {
  if (Platform.OS === "web") {
    return process.env.SITE_URL || "http://localhost:8081";
  }
  return process.env.EXPO_URL || "myapp://";
};

export function SignInWithGoogle() {
  const { signIn } = useAuthActions();
  const [submitting, setSubmitting] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("Signing you in...");

  const handleSignIn = async () => {
    setSubmitting(true);
    setLoadingMessage("Connecting to Google...");
    
    // Use environment-based redirect URL
    const redirectTo = getRedirectUrl();
    console.log('Using redirectTo:', redirectTo);
    
    try {
      const { redirect } = await signIn("google", {
        redirectTo,
      });
      
      if (Platform.OS === "web") {
        return; // Web handles redirect automatically
      }
      
      setLoadingMessage("Opening Google sign-in...");
      
      // Mobile: Open auth session with proper redirect handling
      const result = await openAuthSessionAsync(redirect!.toString(), redirectTo);
      
      if (result.type === "success") {
        setLoadingMessage("Completing sign-in...");
        const { url } = result;
        const code = new URL(url).searchParams.get("code")!;
        await signIn("google", { code });
        setLoadingMessage("Taking you to the app...");
        // Keep overlay visible during navigation
      } else {
        setSubmitting(false);
      }
    } catch (error) {
      console.error('Google sign-in error:', error);
      setSubmitting(false);
    }
  };

  return (
    <>
      <LoadingOverlay visible={submitting} message={loadingMessage} />
      <Button
        size="$4"
        themeInverse
        onPress={handleSignIn}
        disabled={submitting}
        disabledStyle={{ opacity: 0.5 }}
        height="$5"
        width="100%"
        fontSize="$4"
        fontWeight="$6"
      >
        <XStack alignItems="center" gap="$2">
          <Image
            source={require("../../../assets/images/google-icon.png")}
            width={20}
            height={20}
          />
          <Text>Continue with Google</Text>
        </XStack>
      </Button>
    </>
  );
}
