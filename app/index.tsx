import React from "react";
import { SignIn } from "@/app/(onBoarding)/SignIn";
import { api } from "@/convex/_generated/api";
import { useAuthActions } from "@convex-dev/auth/react";
import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import { Keyboard, Pressable, Text } from "react-native";
import { Button, View } from "tamagui";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function Index() {
  return (
    <Pressable
      onPress={(event) => {
        if (event.target === event.currentTarget) {
          Keyboard.dismiss();
        }
      }}
      style={{
        flex: 1,
        alignItems: "center",
        cursor: "auto",
      }}
    >
      <Unauthenticated>
        <SignIn />
      </Unauthenticated>

      <Authenticated>
        <Content />
      </Authenticated>
    </Pressable>
  );
}

function Content() {
  const viewer = useQuery(api.users.viewer);
  const { signOut } = useAuthActions();
  
  // Navigate to home screen when authenticated
  React.useEffect(() => {
    if (viewer) {
      router.replace('/(tabs)/home' as any);
    }
  }, [viewer]);

  return (
    <View marginTop="$4" gap="$4" alignItems="center">
      <Text>Viewer: {viewer?.email}</Text>

      <Button
        size="$4"
        backgroundColor="$red9"
        color="white"
        onPress={() => router.push('/emergency' as any)}
        icon={<Ionicons name="warning" size={20} color="white" />}
        pressStyle={{ backgroundColor: "$red10" }}
      >
        Emergency Legal Help
      </Button>

      <Button themeInverse onPress={() => signOut()}>
        Sign out
      </Button>
    </View>
  );
}
