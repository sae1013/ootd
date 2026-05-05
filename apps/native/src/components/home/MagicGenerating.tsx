import { useEffect, useRef } from 'react';
import { Animated, Easing, Text, View } from 'react-native';

interface Props {
  progress: number;
  total: number;
}

/**
 * "코디 생성중" 마법 애니메이션 (경량):
 * - useNativeDriver 가능한 opacity 만 사용 — JS 스레드 점유 없음
 * - 가운데 1개 + 스파클 2개로 최소화
 * - 부모(Home)가 isFocused 일 때만 마운트 → 다른 탭/백그라운드에선 자동 정지
 */
export function MagicGenerating({ progress, total }: Props) {
  return (
    <View className="items-center justify-center py-12">
      <View
        style={{
          width: 160,
          height: 160,
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
        }}
      >
        <Sparkle delay={0} pos={{ top: 8, right: 8 }} />
        <Sparkle delay={500} pos={{ bottom: 8, left: 8 }} />
        <Pulse>
          <Text style={{ fontSize: 64 }}>👗</Text>
        </Pulse>
      </View>
      <Text className="text-text-primary text-lg font-semibold mt-4">코디 생성중...</Text>
      <Text className="text-text-secondary text-sm mt-1">
        {progress}/{total} 완료 · 약 2~4분 소요
      </Text>
    </View>
  );
}

function Pulse({ children }: { children: React.ReactNode }) {
  const op = useRef(new Animated.Value(0.6)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(op, {
          toValue: 1,
          duration: 900,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(op, {
          toValue: 0.6,
          duration: 900,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [op]);
  return <Animated.View style={{ opacity: op }}>{children}</Animated.View>;
}

interface SparklePos {
  top?: number;
  bottom?: number;
  left?: number;
  right?: number;
}

function Sparkle({ delay, pos }: { delay: number; pos: SparklePos }) {
  const op = useRef(new Animated.Value(0.2)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(op, {
          toValue: 1,
          duration: 900,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(op, {
          toValue: 0.2,
          duration: 900,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );
    const t = setTimeout(() => loop.start(), delay);
    return () => {
      clearTimeout(t);
      loop.stop();
    };
  }, [delay, op]);
  return (
    <Animated.View style={{ position: 'absolute', ...pos, opacity: op }}>
      <Text style={{ fontSize: 22 }}>✨</Text>
    </Animated.View>
  );
}
