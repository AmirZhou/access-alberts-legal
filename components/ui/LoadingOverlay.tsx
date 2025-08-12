import { View, YStack, Text, Spinner } from "tamagui";
import { Modal } from "react-native";

interface LoadingOverlayProps {
  visible: boolean;
  message?: string;
}

export function LoadingOverlay({ visible, message = "Signing you in..." }: LoadingOverlayProps) {
  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
    >
      <View
        flex={1}
        backgroundColor="rgba(0, 0, 0, 0.5)"
        justifyContent="center"
        alignItems="center"
      >
        <YStack
          backgroundColor="$background"
          padding="$6"
          borderRadius="$6"
          alignItems="center"
          gap="$4"
          minWidth={200}
          shadowColor="$shadowColor"
          shadowOffset={{ width: 0, height: 4 }}
          shadowOpacity={0.15}
          shadowRadius={8}
          elevation={8}
        >
          <Spinner size="large" color="$blue10" />
          <Text
            fontSize="$4"
            fontWeight="$6"
            color="$color"
            textAlign="center"
          >
            {message}
          </Text>
        </YStack>
      </View>
    </Modal>
  );
}