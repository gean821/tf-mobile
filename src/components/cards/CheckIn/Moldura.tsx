import { View } from "react-native";

export function Moldura({ children }: { children: React.ReactNode }) {
  return (
    <View className="mt-8 mb-2 p-5 bg-gray-50 rounded-2xl border border-gray-200 items-center">
      {children}
    </View>
  );
}
