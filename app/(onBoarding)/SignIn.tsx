import { Button, Form, H1, H5, H6, Input, View, YStack } from "tamagui";
import { SizableText, Tabs } from "tamagui";
import { SignInWithGitHub } from "../auth/oauth/SignInWithGithub";
import { SignInWithGoogle } from "../auth/oauth/SignInWithGoogle";
import { SignInFormEmailCode } from "../auth/otp/email/SignInFormEmailCode";
import { SignInWithReset } from "../auth/password/SignInWithReset";
// import { Otp } from "./auth/otp/Otp";
// import { SignInFormEmailLink } from "./auth/SignInFormEmailLink";
import { Password } from "../auth/password/Password";
import { Dimensions } from "react-native";

export function SignIn() {
  const dims = Dimensions.get("screen");

  return (
    <View height={dims.height} width={dims.width}>
      <YStack gap="$4" padding="$4">
        <SignInWithReset />
        <SignInWithGitHub />
        <SignInWithGoogle />
      </YStack>
    </View>
  );
}
