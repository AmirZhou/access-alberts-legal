import { SignIn } from "@/app/(onBoarding)/SignIn";
import { api } from "@/convex/_generated/api";
import { useAuthActions } from "@convex-dev/auth/react";
import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import { Keyboard, Pressable, Text } from "react-native";
import { Button, View } from "tamagui";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Home from "@/components/Home";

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
  return (
    <View flex={1} width="100%">
      <Home />
      
      <View marginTop="$4" gap="$4" alignItems="center" paddingHorizontal="$4">
        <Text>Signed in as: {viewer?.email}</Text>

        <Button themeInverse onPress={() => signOut()}>
          Sign out
        </Button>
      </View>
    </View>
  );
}
