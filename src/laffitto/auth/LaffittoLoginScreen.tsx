import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  StatusBar,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { Controller, useForm } from 'react-hook-form';

import { EMAIL_REGEX } from '@/constants';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { tailwind } from '@/theme';
import { EyeIcon, EyeSlash } from '@/svg-icons';
import { coreApi } from '@/laffitto/core/coreApi';
import { signIn } from '@/laffitto/session/laffittoSessionActions';
import { clearLaffittoError } from '@/laffitto/session/laffittoSessionSlice';
import {
  selectLaffittoError,
  selectLaffittoStatus,
} from '@/laffitto/session/laffittoSessionSelectors';
import { laffittoTokens as t } from '@/laffitto/theme/tokens';
import { copy } from '@/laffitto/copy';

type FormData = { email: string; password: string };

// eslint-disable-next-line @typescript-eslint/no-require-imports
const illustration = require('../../../assets/laffitto/laffitto-logo.png');

/**
 * Login Laffitto (docs/adr/0002). A ilustração da marca abre a tela de borda a borda;
 * o fundo continua o céu acima dela e o creme das nuvens abaixo, onde fica o formulário.
 */
const LaffittoLoginScreen = () => {
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectLaffittoStatus);
  const sessionError = useAppSelector(selectLaffittoError);
  const { width } = useWindowDimensions();
  const passwordRef = useRef<TextInput>(null);

  const [showPassword, setShowPassword] = useState(false);
  const [focused, setFocused] = useState<keyof FormData | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<FormData>({ defaultValues: { email: '', password: '' } });

  const isSigningIn = status === 'signingIn';
  // A arte é quadrada; limitada para não ampliar demais o PNG de 512 px.
  const artSize = Math.min(width, 380);

  const onSubmit = (data: FormData) => {
    setNotice(null);
    dispatch(signIn(data));
  };

  const onForgotPassword = async () => {
    const email = getValues('email').trim();
    dispatch(clearLaffittoError());
    if (!EMAIL_REGEX.test(email)) {
      setNotice(copy.login.forgotNeedsEmail);
      return;
    }
    try {
      const result = await coreApi.forgotPassword(email);
      setNotice(result.message || copy.login.forgotSent);
    } catch {
      setNotice(copy.login.forgotSent);
    }
  };

  const fieldStyle = (name: keyof FormData, hasError: boolean) => [
    tailwind.style('h-[52px] rounded-xl px-4 text-base font-inter-normal-20'),
    {
      backgroundColor: t.field,
      color: t.ink,
      borderWidth: focused === name || hasError ? 2 : 1,
      borderColor: hasError ? t.danger : focused === name ? t.indigo : t.fieldBorder,
    },
  ];

  const fieldError = (message?: string) =>
    message ? (
      <Text style={[tailwind.style('text-sm mt-1.5 font-inter-normal-20'), { color: t.danger }]}>
        {message}
      </Text>
    ) : null;

  return (
    <View style={{ flex: 1, backgroundColor: t.cream }}>
      <StatusBar barStyle="light-content" backgroundColor={t.sky} translucent />
      {/* Céu atrás da área segura superior, para a arte não começar numa faixa branca. */}
      <View
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '40%',
          backgroundColor: t.sky,
        }}
      />
      <SafeAreaView edges={['top', 'left', 'right', 'bottom']} style={{ flex: 1 }}>
        <KeyboardAwareScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bottomOffset={24}
          style={{ backgroundColor: 'transparent' }}
          contentContainerStyle={{ flexGrow: 1 }}>
          <View style={{ backgroundColor: t.sky, alignItems: 'center' }}>
            <Image
              source={illustration}
              style={{ width: artSize, height: artSize }}
              resizeMode="contain"
              accessibilityRole="image"
              accessibilityLabel="Laffitto"
            />
          </View>

          <View style={[tailwind.style('flex-1 px-6 pt-2 pb-8'), { backgroundColor: t.cream }]}>
            <Text
              accessibilityRole="header"
              style={[
                tailwind.style('text-[26px] leading-[32px] font-inter-580-24'),
                { color: t.ink },
              ]}>
              {copy.login.title}
            </Text>
            <Text
              style={[
                tailwind.style('text-[15px] leading-[22px] mt-2 font-inter-normal-20'),
                { color: t.inkMuted },
              ]}>
              {copy.login.subtitle}
            </Text>

            <View style={tailwind.style('mt-7')}>
              <Text style={[tailwind.style('text-sm mb-1.5 font-inter-500-24'), { color: t.ink }]}>
                {copy.login.email}
              </Text>
              <Controller
                control={control}
                name="email"
                rules={{
                  required: copy.login.emailRequired,
                  pattern: { value: EMAIL_REGEX, message: copy.login.emailInvalid },
                }}
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    value={value}
                    onChangeText={onChange}
                    onFocus={() => setFocused('email')}
                    onBlur={() => {
                      setFocused(null);
                      onBlur();
                    }}
                    style={fieldStyle('email', !!errors.email)}
                    placeholder="voce@empresa.com.br"
                    placeholderTextColor="#A7A08E"
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="email"
                    keyboardType="email-address"
                    textContentType="username"
                    returnKeyType="next"
                    onSubmitEditing={() => passwordRef.current?.focus()}
                    editable={!isSigningIn}
                    accessibilityLabel={copy.login.email}
                  />
                )}
              />
              {fieldError(errors.email?.message)}
            </View>

            <View style={tailwind.style('mt-4')}>
              <Text style={[tailwind.style('text-sm mb-1.5 font-inter-500-24'), { color: t.ink }]}>
                {copy.login.password}
              </Text>
              <Controller
                control={control}
                name="password"
                rules={{ required: copy.login.passwordRequired }}
                render={({ field: { onChange, onBlur, value } }) => (
                  <View style={tailwind.style('justify-center')}>
                    <TextInput
                      ref={passwordRef}
                      value={value}
                      onChangeText={onChange}
                      onFocus={() => setFocused('password')}
                      onBlur={() => {
                        setFocused(null);
                        onBlur();
                      }}
                      style={[fieldStyle('password', !!errors.password), tailwind.style('pr-12')]}
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                      autoComplete="password"
                      textContentType="password"
                      returnKeyType="go"
                      onSubmitEditing={handleSubmit(onSubmit)}
                      editable={!isSigningIn}
                      accessibilityLabel={copy.login.password}
                    />
                    <Pressable
                      onPress={() => setShowPassword(v => !v)}
                      hitSlop={12}
                      accessibilityRole="button"
                      accessibilityLabel={
                        showPassword ? copy.login.hidePassword : copy.login.showPassword
                      }
                      style={tailwind.style('absolute right-4')}>
                      {showPassword ? <EyeSlash /> : <EyeIcon />}
                    </Pressable>
                  </View>
                )}
              />
              {fieldError(errors.password?.message)}
            </View>

            {sessionError ? (
              <View
                accessibilityLiveRegion="polite"
                style={[
                  tailwind.style('mt-5 rounded-xl px-4 py-3'),
                  { backgroundColor: t.dangerSoft },
                ]}>
                <Text
                  style={[
                    tailwind.style('text-sm leading-[20px] font-inter-500-24'),
                    { color: t.danger },
                  ]}>
                  {sessionError}
                </Text>
              </View>
            ) : null}

            <Pressable
              onPress={handleSubmit(onSubmit)}
              disabled={isSigningIn}
              accessibilityRole="button"
              accessibilityState={{ disabled: isSigningIn, busy: isSigningIn }}
              style={({ pressed }) => [
                tailwind.style('mt-6 h-[52px] rounded-xl flex-row items-center justify-center'),
                { backgroundColor: pressed || isSigningIn ? t.indigoPressed : t.indigo },
              ]}>
              {isSigningIn ? (
                <ActivityIndicator color="#FFFFFF" style={tailwind.style('mr-2')} />
              ) : null}
              <Text style={tailwind.style('text-base text-white font-inter-580-24')}>
                {isSigningIn ? copy.login.submitting : copy.login.submit}
              </Text>
            </Pressable>

            <Pressable
              onPress={onForgotPassword}
              disabled={isSigningIn}
              hitSlop={8}
              accessibilityRole="button"
              style={tailwind.style('mt-5 self-start')}>
              <Text style={[tailwind.style('text-[15px] font-inter-500-24'), { color: t.indigo }]}>
                {copy.login.forgot}
              </Text>
            </Pressable>

            {notice ? (
              <Text
                accessibilityLiveRegion="polite"
                style={[
                  tailwind.style('text-sm leading-[20px] mt-3 font-inter-normal-20'),
                  { color: t.inkMuted },
                ]}>
                {notice}
              </Text>
            ) : null}
          </View>
        </KeyboardAwareScrollView>
      </SafeAreaView>
    </View>
  );
};

export default LaffittoLoginScreen;
