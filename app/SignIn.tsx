import { Button, Form, H1, H5, H6, Input, View, YStack } from "tamagui";
import { SizableText, Tabs } from "tamagui";
import { SignInWithGitHub } from "../components/auth-ui/auth/oauth/SignInWithGithub";
import { SignInWithGoogle } from "../components/auth-ui/auth/oauth/SignInWithGoogle";
import { SignInFormEmailCode } from "../components/auth-ui/auth/otp/email/SignInFormEmailCode";
import { Otp } from "../components/auth-ui/auth/otp/Otp";
import { SignInFormEmailLink } from "../components/auth-ui/auth/SignInFormEmailLink";
import { Password } from "../components/auth-ui/auth/password/Password";
import { Dimensions } from "react-native";

// this component from author is now for reference, not imported in the flow
function SignIn() {
  const dims = Dimensions.get("screen");
  return (
    <View height={dims.height} width={dims.width}>
      <Tabs
        defaultValue="oauth"
        orientation="horizontal"
        flexDirection="column"
      >
        <Tabs.List>
          <Tabs.Tab value="oauth">
            <SizableText>OAuth</SizableText>
          </Tabs.Tab>
          <Tabs.Tab value="otp">
            <SizableText>OTP</SizableText>
          </Tabs.Tab>
          <Tabs.Tab value="magic-link">
            <SizableText>Magic Link</SizableText>
          </Tabs.Tab>
          <Tabs.Tab value="password">
            <SizableText>Password</SizableText>
          </Tabs.Tab>
        </Tabs.List>

        <Tabs.Content value="oauth">
          <YStack gap="$4" padding="$4">
            <SignInWithGitHub />
            <SignInWithGoogle />
          </YStack>
        </Tabs.Content>
        <Tabs.Content value="otp">
          <Otp />
        </Tabs.Content>
        <Tabs.Content value="magic-link">
          <SignInFormEmailLink />
        </Tabs.Content>
        <Tabs.Content value="password">
          <Password />
        </Tabs.Content>
      </Tabs>
    </View>
  );
}

// Add default export to prevent Expo Router warning
export default SignIn;
