import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  Keyboard,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Button } from '@/components/common/Button';
import { signIn, signUp } from '@/services/auth';

/**
 * 시안 1 — 시작하기 (이메일/비밀번호 가입·로그인)
 */
export default function Onboarding() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (mode: 'signIn' | 'signUp') => {
    if (!email || !password) {
      Alert.alert('입력', '이메일과 비밀번호를 입력해주세요.');
      return;
    }
    if (password.length < 8) {
      Alert.alert('입력', '비밀번호는 8자 이상이어야 해요.');
      return;
    }
    setSubmitting(true);
    try {
      if (mode === 'signUp') {
        await signUp(email, password);
      } else {
        await signIn(email, password);
      }
      router.replace('/(tabs)');
    } catch (e: any) {
      const msg =
        e?.response?.data?.message ?? e?.message ?? '인증 처리 중 오류가 났어요.';
      Alert.alert(mode === 'signUp' ? '회원가입 실패' : '로그인 실패', String(msg));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
          <ScrollView
            contentContainerStyle={{ flexGrow: 1 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View className="flex-1 justify-between p-6">
              <View className="flex-1 justify-center">
                <View className="aspect-square bg-cream rounded-full opacity-40 -ml-20 mb-10" />
                <Text className="text-5xl font-bold text-text-primary leading-tight">
                  오늘 뭐{'\n'}입지
                </Text>
                <Text className="text-base text-text-secondary mt-4 mb-8">
                  내 옷장 속 옷으로{'\n'}매일을 스타일링해보세요
                </Text>

                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="이메일"
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="email-address"
                  returnKeyType="next"
                  className="h-14 rounded-pill border border-border bg-surface px-5 mb-3 text-text-primary"
                />
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="비밀번호 (8자 이상)"
                  secureTextEntry
                  returnKeyType="done"
                  onSubmitEditing={() => handleSubmit('signIn')}
                  className="h-14 rounded-pill border border-border bg-surface px-5 text-text-primary"
                />
              </View>

              <View className="gap-3 mt-6">
                <Button fullWidth onPress={() => handleSubmit('signIn')} loading={submitting}>
                  로그인
                </Button>
                <Button
                  fullWidth
                  variant="secondary"
                  onPress={() => handleSubmit('signUp')}
                  loading={submitting}
                >
                  회원가입
                </Button>
              </View>
            </View>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
