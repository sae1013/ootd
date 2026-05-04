import { Text, View, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useUserStore } from '@/store/userStore';

export default function Profile() {
  const signOut = useUserStore((s) => s.signOut);

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="px-6 py-4">
        <Text className="text-2xl font-bold text-text-primary">마이페이지</Text>
      </View>
      <View className="px-6 mt-4">
        <Pressable
          onPress={async () => {
            await signOut();
            router.replace('/onboarding');
          }}
          className="bg-surface rounded-2xl p-5"
        >
          <Text className="text-text-primary">로그아웃</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
