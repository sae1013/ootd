import { useState } from 'react';
import { Pressable, Text, View, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Button } from '@/components/common/Button';
import { pickAndCompressImage, takePhotoAndCompress } from '@/hooks/useImagePicker';
import { useCreateClothing } from '@/hooks/useCloset';

export default function Add() {
  const [picked, setPicked] = useState<{ uri: string; name: string; type: string } | null>(null);
  const create = useCreateClothing();

  const handleUpload = async () => {
    if (!picked) return;
    const formData = new FormData();
    // RN 환경에선 fetch 호환을 위해 이렇게 캐스팅
    formData.append('image', {
      uri: picked.uri,
      name: picked.name,
      type: picked.type,
    } as unknown as Blob);

    try {
      await create.mutateAsync(formData);
      Alert.alert('등록 완료', 'AI가 분석해서 옷장에 추가했어요');
      router.replace('/(tabs)/closet');
    } catch (e) {
      Alert.alert('오류', '업로드에 실패했어요');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="flex-1 p-6">
        <Text className="text-2xl font-bold text-text-primary mb-2">옷 추가</Text>
        <Text className="text-text-secondary mb-6">
          사진을 올리면 AI가 자동으로 분류해드려요
        </Text>

        {picked ? (
          <View className="bg-surface rounded-3xl aspect-square mb-6 overflow-hidden">
            <Image source={{ uri: picked.uri }} style={{ flex: 1 }} contentFit="contain" />
          </View>
        ) : (
          <View className="bg-surface rounded-3xl aspect-square mb-6 items-center justify-center">
            <Text className="text-6xl mb-2">📷</Text>
            <Text className="text-text-secondary">사진을 선택해주세요</Text>
          </View>
        )}

        <View className="flex-row gap-3 mb-4">
          <Pressable
            onPress={async () => {
              const r = await takePhotoAndCompress();
              if (r) setPicked(r);
            }}
            className="flex-1 h-14 rounded-pill border border-border bg-surface items-center justify-center"
          >
            <Text className="text-text-primary">📸 촬영</Text>
          </Pressable>
          <Pressable
            onPress={async () => {
              const r = await pickAndCompressImage();
              if (r) setPicked(r);
            }}
            className="flex-1 h-14 rounded-pill border border-border bg-surface items-center justify-center"
          >
            <Text className="text-text-primary">🖼 갤러리</Text>
          </Pressable>
        </View>

        <Button
          fullWidth
          onPress={handleUpload}
          disabled={!picked}
          loading={create.isPending}
        >
          옷장에 추가
        </Button>
      </View>
    </SafeAreaView>
  );
}
