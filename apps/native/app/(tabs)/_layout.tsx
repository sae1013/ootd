import { Tabs } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { colors } from '@/constants/colors';

/**
 * 시안 2 — 하단 네비게이션
 * 홈 / 옷장 / +(FAB) / 캘린더 / 마이페이지
 */
export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: 80,
          paddingBottom: 20,
          paddingTop: 8,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: '홈',
          tabBarIcon: ({ color }) => <TabIcon emoji="🏠" color={color} />,
        }}
      />
      <Tabs.Screen
        name="closet"
        options={{
          title: '옷장',
          tabBarIcon: ({ color }) => <TabIcon emoji="👔" color={color} />,
        }}
      />
      <Tabs.Screen
        name="add"
        options={{
          title: '',
          tabBarButton: () => (
            <Pressable
              onPress={() => router.push('/(tabs)/add')}
              className="flex-1 items-center justify-center"
            >
              <View className="w-14 h-14 rounded-full bg-accent items-center justify-center -mt-4 shadow-lg">
                <Text className="text-white text-3xl font-bold">+</Text>
              </View>
            </Pressable>
          ),
        }}
      />
      <Tabs.Screen
        name="calendar"
        options={{
          title: '캘린더',
          tabBarIcon: ({ color }) => <TabIcon emoji="📅" color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: '마이페이지',
          tabBarIcon: ({ color }) => <TabIcon emoji="👤" color={color} />,
        }}
      />
    </Tabs>
  );
}

function TabIcon({ emoji, color }: { emoji: string; color: string }) {
  return <Text style={{ fontSize: 22, opacity: color === colors.primary ? 1 : 0.5 }}>{emoji}</Text>;
}
