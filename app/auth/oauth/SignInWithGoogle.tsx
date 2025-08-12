import { useAuthActions } from "@convex-dev/auth/react";
import { LogIn } from "@tamagui/lucide-icons";
import { useState } from "react";
import { Button } from "tamagui";
import { makeRedirectUri } from "expo-auth-session";
import { openAuthSessionAsync } from "expo-web-browser";
import { Platform } from "react-native";

// ✅ CORRECT: Platform-specific redirect URLs following best practices
const getRedirectUrl = () => {
  if (Platform.OS === "web") {
    return __DEV__ ? "http://localhost:8081" : "https://yourapp.com";
  }
  return "myapp://auth";
};

export function SignInWithGoogle() {
  const { signIn } = useAuthActions();
  const [submitting, setSubmitting] = useState(false);

  const handleSignIn = async () => {
    setSubmitting(true);
    
    // ✅ CORRECT: Use platform-specific redirect URL
    const redirectTo = getRedirectUrl();
    console.log('Using redirectTo:', redirectTo);
    
    try {
      const { redirect } = await signIn("google", {
        redirectTo,
      });
      
      if (Platform.OS === "web") {
        return; // Web handles redirect automatically
      }
      
      // Mobile: Open auth session with proper redirect handling
      const result = await openAuthSessionAsync(redirect!.toString(), redirectTo);
      
      if (result.type === "success") {
        const { url } = result;
        const code = new URL(url).searchParams.get("code")!;
        await signIn("google", { code });
      } else {
        setSubmitting(false);
      }
    } catch (error) {
      console.error('Google sign-in error:', error);
      setSubmitting(false);
    }
  };

  return (
    <Button
      icon={LogIn}
      size="$4"
      themeInverse
      onPress={handleSignIn}
      disabled={submitting}
      disabledStyle={{ opacity: 0.5 }}
    >
      Google
    </Button>
  );
}
