import { useEffect, useMemo, useRef } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useIsFocused } from '@react-navigation/native';
import { useQueryClient } from '@tanstack/react-query';
import {
  useStartWeeklyGeneration,
  useWeeklyJob,
  useWeeklyOutfits,
} from '@/hooks/useOutfits';
import { Outfit } from '@/types/outfit';
import { MagicGenerating } from '@/components/home/MagicGenerating';

const WEEKDAY_LABELS = ['월', '화', '수', '목', '금'];

/**
 * 시안 2 — 홈 (이번주 출근룩)
 */
export default function Home() {
  const qc = useQueryClient();
  const isFocused = useIsFocused();
  const { data: weekly, isLoading } = useWeeklyOutfits();
  const { data: job } = useWeeklyJob();
  const start = useStartWeeklyGeneration();

  const isGenerating = job?.status === 'PENDING' || job?.status === 'RUNNING';

  // 종료 상태 진입 직후 weekly outfits 즉시 새로고침 (PENDING→COMPLETED 전이 1회만)
  const lastStatusRef = useRef<string | null | undefined>(null);
  useEffect(() => {
    const prev = lastStatusRef.current;
    const cur = job?.status ?? null;
    if (prev !== cur) {
      if (cur === 'COMPLETED' || cur === 'FAILED') {
        qc.invalidateQueries({ queryKey: ['outfits', 'weekly'] });
      }
      lastStatusRef.current = cur;
    }
  }, [job?.status, qc]);

  const slots = useMemo(() => {
    const arr: Array<Outfit | undefined> = Array(5).fill(undefined);
    weekly?.forEach((o) => {
      if (!o.scheduledFor) return;
      const idx = weekdayIndex(o.scheduledFor);
      if (idx >= 0 && idx < 5) arr[idx] = o;
    });
    return arr;
  }, [weekly]);

  const hasAny = !!weekly && weekly.length > 0;

  const handleStart = async () => {
    try {
      await start.mutateAsync();
    } catch (e: any) {
      Alert.alert('오류', e?.response?.data?.message ?? e?.message ?? '시작 실패');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerClassName="pb-8">
        {/* 헤더 */}
        <View className="flex-row items-center justify-between px-6 py-4">
          <View>
            <Text className="text-sm text-text-secondary">이번주</Text>
            <Text className="text-2xl font-bold text-text-primary">출근룩</Text>
          </View>
          {hasAny && !isGenerating && (
            <Pressable
              onPress={handleStart}
              className="px-4 h-10 rounded-pill border border-border bg-surface items-center justify-center"
            >
              <Text className="text-sm text-text-primary">🔁 다시 만들기</Text>
            </Pressable>
          )}
        </View>

        {/* 본문 */}
        {isGenerating ? (
          // isFocused 일 때만 마운트 — 다른 탭으로 이동하면 자동 unmount → 애니메이션 정지
          isFocused ? (
            <MagicGenerating progress={job?.progress ?? 0} total={job?.total ?? 5} />
          ) : null
        ) : isLoading ? (
          <View className="items-center mt-20">
            <Text className="text-text-secondary text-sm">불러오는 중…</Text>
          </View>
        ) : !hasAny ? (
          <EmptyState
            onGenerate={handleStart}
            error={job?.status === 'FAILED' ? job.error ?? '생성 실패' : undefined}
            starting={start.isPending}
          />
        ) : (
          <View className="px-6 mt-2 gap-4">
            {slots.map((outfit, i) => (
              <WeekdayCard
                key={i}
                weekdayLabel={WEEKDAY_LABELS[i]}
                outfit={outfit}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function EmptyState({
  onGenerate,
  error,
  starting,
}: {
  onGenerate: () => void;
  error?: string;
  starting: boolean;
}) {
  return (
    <View className="px-6 mt-12 items-center">
      <Text className="text-6xl mb-4">👔</Text>
      <Text className="text-text-primary text-lg font-semibold mb-1">
        이번주 출근룩이 없어요
      </Text>
      <Text className="text-text-secondary text-sm text-center mb-6">
        옷장에 등록한 옷으로 월~금{'\n'}5일치 코디를 한 번에 만들어드려요.
      </Text>
      {error && (
        <Text className="text-red-500 text-xs mb-3 text-center" numberOfLines={3}>
          {error}
        </Text>
      )}
      <Pressable
        onPress={onGenerate}
        disabled={starting}
        className="bg-primary px-6 h-14 rounded-pill items-center justify-center w-full max-w-xs"
        style={{ opacity: starting ? 0.6 : 1 }}
      >
        <Text className="text-white text-base font-semibold">
          {starting ? '시작하는 중…' : '이번주 출근룩 만들기'}
        </Text>
      </Pressable>
    </View>
  );
}

function WeekdayCard({ weekdayLabel, outfit }: { weekdayLabel: string; outfit?: Outfit }) {
  const onPress = () => {
    if (!outfit) return;
    router.push(`/outfit/${outfit.id}`);
  };
  return (
    <Pressable
      onPress={onPress}
      disabled={!outfit}
      className="bg-surface rounded-3xl overflow-hidden flex-row"
    >
      <View pointerEvents="none" className="w-14 items-center justify-center bg-surface-alt">
        <Text className="text-text-secondary text-sm">{weekdayLabel}</Text>
      </View>
      <View pointerEvents="none" className="flex-1 aspect-[5/3] bg-surface-alt">
        {outfit?.generatedImageUrl ? (
          <Image
            source={{ uri: outfit.generatedImageUrl }}
            style={{ flex: 1 }}
            contentFit="cover"
          />
        ) : (
          <View className="flex-1 items-center justify-center">
            <Text className="text-3xl text-text-muted">👔</Text>
          </View>
        )}
      </View>
      {outfit && (
        <View
          pointerEvents="none"
          className="absolute bottom-0 left-14 right-0 bg-black/40 px-3 py-2"
        >
          <Text className="text-white text-sm" numberOfLines={1}>
            {outfit.title}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

function weekdayIndex(isoDate: string): number {
  const d = new Date(isoDate);
  const dow = d.getUTCDay(); // 0=Sun, 1=Mon, ..., 6=Sat
  return dow === 0 ? -1 : dow - 1;
}
