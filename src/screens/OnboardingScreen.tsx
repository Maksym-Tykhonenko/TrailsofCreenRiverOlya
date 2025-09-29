import React, { useMemo, useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ImageBackground,
  Pressable,
  Platform,
  TextInput,
  KeyboardAvoidingView,
  useWindowDimensions,
  Animated,
  Easing,
  type ImageStyle,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import {
  launchImageLibrary,
  type ImageLibraryOptions,
} from 'react-native-image-picker';
import { useProfile } from '../context/ProfileContext';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding'>;

const GOLD = '#C69744';
const BG_DARK = '#0A0A0A';

const ASSETS = {
  bgOnb: require('../assets/background_Onboarding.png'),
  hero1: require('../assets/Onboarding1.png'),
  hero2: require('../assets/Onboarding2.png'),
  hero3: require('../assets/Onboarding3.png'),
  hero4: require('../assets/Onboarding4.png'),
  regPhotoEmpty: require('../assets/RegistrationPhotoEmpty.png'),
  onbLogo: require('../assets/image_onb.png'),
};

type OnbAlign = 'left' | 'right';

type Slide =
  | {
      kind: 'onb';
      key: 'onb1' | 'onb2' | 'onb3' | 'onb4';
      img: number;
      title: string;
      text: string;
      align: OnbAlign;
    }
  | { kind: 'reg-photo'; key: 'reg1' }
  | { kind: 'reg-name'; key: 'reg2' };

type Profile = { name: string; photoUri: string | null };

export default function OnboardingScreen({ navigation }: Props) {
  const { profile, updateProfile } = useProfile();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const isSmall = width < 360 || height < 700;

  const slides: Slide[] = useMemo(
    () => [
      {
        kind: 'onb',
        key: 'onb1',
        img: ASSETS.hero1,
        title: "Hello! I'm your guide to Alberta.",
        text: 'Together we’ll discover the majestic mountains, vibrant festivals, and unforgettable landscapes of this Canadian province.',
        align: 'left',
      },
      {
        kind: 'onb',
        key: 'onb2',
        img: ASSETS.hero2,
        title: "I’ll tell you when it's best to go:",
        text: 'For walks in national parks, discovering unique landscapes, or participating in cultural events.',
        align: 'left',
      },
      {
        kind: 'onb',
        key: 'onb3',
        img: ASSETS.hero3,
        title: 'Create your own collection of favorite places and always have them at hand.',
        text: 'Alberta is big, and I’ll help you not to get lost!',
        align: 'left',
      },
      {
        kind: 'onb',
        key: 'onb4',
        img: ASSETS.hero4,
        title: 'I will show you an interactive map with routes, tips and interesting facts.',
        text: 'Get ready to feel the true spirit of Canada!',
        align: 'right',
      },
      { kind: 'reg-photo', key: 'reg1' },
      { kind: 'reg-name', key: 'reg2' },
    ],
    []
  );

  const [step, setStep] = useState(0);
  const s = slides[step];
  const isLast = step === slides.length - 1;

  const [name, setName] = useState(profile.name || '');
  const [photoUri, setPhotoUri] = useState<string | null>(profile.photoUri || null);

  const aHero = useRef(new Animated.Value(0)).current;
  const aCard = useRef(new Animated.Value(0)).current;

  const runEnter = () => {
    aHero.setValue(0);
    aCard.setValue(0);
    Animated.parallel([
      Animated.timing(aHero, {
        toValue: 1,
        duration: 500,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(aCard, {
        toValue: 1,
        duration: 550,
        delay: 80,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  };

  useEffect(() => {
    runEnter();
  }, [step]);

  const saveProfileLocal = async (next: Partial<Profile> = {}) => {
    const merged = {
      name: (next.name ?? name).trim(),
      photoUri: next.photoUri ?? photoUri ?? null,
    };
    await updateProfile(merged);
  };

  const pickPhoto = async () => {
    const options: ImageLibraryOptions = { mediaType: 'photo', quality: 1, selectionLimit: 1 };
    const res = await launchImageLibrary(options);
    if (res.didCancel) return;
    const uri = res.assets?.[0]?.uri ?? null;
    if (uri) {
      setPhotoUri(uri);
      await saveProfileLocal({ photoUri: uri });
    }
  };

  const goNext = () => (isLast ? navigation.replace('MainTabs') : setStep((x) => x + 1));

  const ProgressBars = () => {
    const total = 4;
    const active = Math.min(step, total - 1);
    return (
      <View style={styles.progressRow}>
        {Array.from({ length: total }).map((_, i) => (
          <View key={i} style={[styles.progressBar, i <= active && styles.progressBarActive]} />
        ))}
      </View>
    );
  };

  const NextButton = ({ onPress = goNext, bottom }: { onPress?: () => void; bottom?: number }) => (
    <Pressable
      onPress={onPress}
      android_ripple={{ color: '#ffffff33' }}
      style={({ pressed }) => [
        styles.btn,
        bottom != null ? [styles.btnBottom, { bottom }] : null,
        pressed && styles.btnPressed,
        isSmall && { height: 44, minWidth: 120 },
      ]}
    >
      {({ pressed }) => (
        <Text style={[styles.btnText, pressed && styles.btnTextPressed, isSmall && { fontSize: 15 }]}>
          Next
        </Text>
      )}
    </Pressable>
  );

  const heroWrapStyle: ViewStyle[] =
    s.kind === 'onb' && s.align === 'right'
      ? [styles.heroWrap, styles.heroWrapRight]
      : [styles.heroWrap, styles.heroWrapLeft];

  const isEdgeSlide = s.kind === 'onb' && (s.key === 'onb3' || s.key === 'onb4');

  const resolved = s.kind === 'onb' ? Image.resolveAssetSource(s.img) : undefined;
  const imgBaseH = isSmall ? '70%' : '78%';
  const imgStyle: ImageStyle | ImageStyle[] =
    isEdgeSlide && resolved?.width && resolved?.height
      ? [styles.heroEdge, { aspectRatio: resolved.width / resolved.height, height: imgBaseH as any }]
      : [styles.hero, { height: imgBaseH as any }];

  const screenTopPad = s.kind === 'onb' ? insets.top + (Platform.OS === 'android' ? 6 : 0) : 0;

  return (
    <KeyboardAvoidingView
      style={[styles.screen, { paddingTop: screenTopPad }]}
      behavior={Platform.select({ ios: 'padding', android: undefined })}
    >
      {s.kind === 'onb' ? (
        <ImageBackground source={ASSETS.bgOnb} style={styles.bgImage} resizeMode="cover">
          <Animated.View
            style={[
              heroWrapStyle,
              {
                opacity: aHero,
                transform: [
                  { translateY: aHero.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) },
                  { scale: aHero.interpolate({ inputRange: [0, 1], outputRange: [0.97, 1] }) },
                ],
              },
            ]}
            pointerEvents="none"
          >
            <Image source={s.img} style={imgStyle} resizeMode="contain" />
          </Animated.View>

          <Animated.View
            style={[
              styles.bottomCard,
              {
                marginBottom: isSmall ? 84 : 92,
                paddingHorizontal: isSmall ? 18 : 24,
                opacity: aCard,
                transform: [{ translateY: aCard.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }],
              },
            ]}
          >
            <Text style={[styles.title, isSmall && { fontSize: 20, lineHeight: 26 }]}>{s.title}</Text>
            <Text style={[styles.text, isSmall && { fontSize: 15, lineHeight: 21 }]}>{s.text}</Text>
            <View style={{ alignItems: 'center' }}>
              <NextButton />
            </View>
            <ProgressBars />
          </Animated.View>

          <View style={{ height: insets.bottom + 6 }} />
        </ImageBackground>
      ) : s.kind === 'reg-photo' ? (
        <View style={styles.regScreen}>
          <View style={[styles.headerWrap, { paddingTop: insets.top }]}>
            <View style={styles.headerBar}>
              <Image source={ASSETS.onbLogo} style={styles.headerOnb} resizeMode="contain" />
              <Text style={[styles.headerTitle, isSmall && { fontSize: 19 }]}>Registration</Text>
              <View style={{ width: 70 }} />
            </View>
          </View>

          <Animated.View
            style={{
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
              paddingHorizontal: 24,
              opacity: aCard,
              transform: [{ translateY: aCard.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }],
            }}
          >
            <Pressable onPress={pickPhoto} style={[styles.regPhotoBox, isSmall && { width: 240, height: 180 }]}>
              {photoUri ? (
                <Image source={{ uri: photoUri }} style={styles.regPhotoSelected} resizeMode="cover" />
              ) : (
                <Image source={ASSETS.regPhotoEmpty} style={styles.regPhotoEmpty} resizeMode="contain" />
              )}
            </Pressable>
            <Text style={[styles.regHint, isSmall && { fontSize: 12 }]}>We will not use your files!</Text>
          </Animated.View>

          <NextButton onPress={() => setStep(step + 1)} bottom={insets.bottom + (isSmall ? 18 : 24)} />
        </View>
      ) : (
        <View style={styles.regScreen}>
          <View style={[styles.headerWrap, { paddingTop: insets.top }]}>
            <View style={styles.headerBar}>
              <Image source={ASSETS.onbLogo} style={styles.headerOnb} resizeMode="contain" />
              <Text style={[styles.headerTitle, isSmall && { fontSize: 19 }]}>Registration</Text>
              <View style={{ width: 70 }} />
            </View>
          </View>

          <Animated.View
            style={{
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
              paddingHorizontal: 24,
              opacity: aCard,
              transform: [{ translateY: aCard.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }],
            }}
          >
            <View style={[styles.inputWrap, isSmall && { width: '90%', height: 44 }]}>
              <TextInput
                value={name}
                onChangeText={async (t) => {
                  setName(t);
                  await saveProfileLocal({ name: t });
                }}
                placeholder="Name"
                placeholderTextColor="#9BA0A5"
                style={[styles.input, isSmall && { fontSize: 15 }]}
                returnKeyType="done"
              />
            </View>
          </Animated.View>

          <NextButton
            bottom={insets.bottom + (isSmall ? 18 : 24)}
            onPress={async () => {
              await saveProfileLocal({ name: name.trim() });
              navigation.replace('MainTabs');
            }}
          />
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: BG_DARK },
  bgImage: { flex: 1, justifyContent: 'space-between' },
  heroWrap: { flex: 1, width: '100%', justifyContent: 'flex-end' },
  heroWrapLeft: { alignItems: 'flex-start' },
  heroWrapRight: { alignItems: 'flex-end' },
  hero: { width: '100%', height: '78%' },
  heroEdge: { height: '78%' },
  bottomCard: { paddingHorizontal: 24, paddingTop: 6, paddingBottom: 14 },
  title: { color: GOLD, fontWeight: '800', fontSize: 22, lineHeight: 28, marginBottom: 8 },
  text: { color: '#E6E6E6', fontSize: 16, lineHeight: 22, marginBottom: 18 },
  btn: {
    height: 46,
    borderRadius: 10,
    backgroundColor: GOLD,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
    minWidth: 140,
  },
  btnPressed: { backgroundColor: '#FFFFFF' },
  btnText: { color: '#000', fontWeight: '800', fontSize: 16 },
  btnTextPressed: { color: '#000' },
  btnBottom: { position: 'absolute', left: 24, right: 24, alignSelf: 'center' },
  progressRow: { height: 24, alignItems: 'center', justifyContent: 'center', gap: 8, flexDirection: 'row' },
  progressBar: { width: 42, height: 4, borderRadius: 2, backgroundColor: '#3A3A3A' },
  progressBarActive: { backgroundColor: '#FFFFFF' },
  headerWrap: { backgroundColor: GOLD },
  headerBar: {
    height: 90,
    marginHorizontal: 12,
    marginBottom: 12,
    backgroundColor: GOLD,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    gap: 10,
  },
  headerOnb: { width: 70, height: 70, borderRadius: 12 },
  headerTitle: { flex: 1, textAlign: 'center', color: '#fff', fontWeight: '800', fontSize: 20 },
  regScreen: { flex: 1, backgroundColor: BG_DARK },
  regPhotoBox: {
    width: 260,
    height: 200,
    borderRadius: 10,
    backgroundColor: '#1A1B1E',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  regPhotoEmpty: { width: '100%', height: '100%', opacity: 0.9 },
  regPhotoSelected: { width: '100%', height: '100%' },
  regHint: { color: '#C9CDD2', marginTop: 10 },
  inputWrap: {
    width: '86%',
    height: 46,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  input: { color: '#000', fontSize: 16, paddingVertical: 0 },
});