import { Tabs, router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/constants/colors';

/**
 * 시안 2 — 하단 네비게이션
 * 5탭 구성 — + 버튼이 정중앙:
 *   홈 / 옷장 / + / 코디 / 마이페이지
 *
 * 캘린더 탭은 파일 보존 + href:null로 노출만 숨김 — 후속 기능 확장 시 부활
 */
export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  // 홈 인디케이터(노치 디바이스) 안전 영역 + 기본 여백
  const bottomPad = Math.max(insets.bottom, 8) + 8;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: 60 + bottomPad,
          paddingBottom: bottomPad,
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
        name="outfits"
        options={{
          title: '코디',
          tabBarIcon: ({ color }) => <TabIcon emoji="👗" color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: '마이페이지',
          tabBarIcon: ({ color }) => <TabIcon emoji="👤" color={color} />,
        }}
      />
      {/* 후속 기능 확장 대비 — 라우트는 살려두되 탭 바에서는 숨김 */}
      <Tabs.Screen name="calendar" options={{ href: null }} />
    </Tabs>
  );
}

function TabIcon({ emoji, color }: { emoji: string; color: string }) {
  return <Text style={{ fontSize: 22, opacity: color === colors.primary ? 1 : 0.5 }}>{emoji}</Text>;
}
