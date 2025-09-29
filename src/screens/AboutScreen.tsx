import React, { useMemo, useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Platform,
  Pressable,
  Modal,
  TextInput,
  Share,
  Animated,
  Easing,
  ScrollView,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  launchImageLibrary,
  type ImageLibraryOptions,
  type Asset,
} from 'react-native-image-picker';
import { COLORS } from '../theme';
import { useProfile } from '../context/ProfileContext';

const GOLD = '#C69744';
const IMAGE_ONB = require('../assets/image_onb.png');
const ABOUT_IMAGE = require('../assets/image_onb.png');
const PHOTO_PLACEHOLDER = require('../assets/RegistrationPhotoEmpty.png');
const ICON_SHARE = require('../assets/icon_share.png');

type Profile = { name: string; photoUri: string | null };

export default function AboutScreen() {
  const { profile, updateProfile } = useProfile();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const isSmall = width < 360 || height < 700;

  const [editOpen, setEditOpen] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [draftPhoto, setDraftPhoto] = useState<string | null>(null);

  const a1 = useRef(new Animated.Value(0)).current;
  const a2 = useRef(new Animated.Value(0)).current;
  const a3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.stagger(120, [
      Animated.timing(a1, { toValue: 1, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(a2, { toValue: 1, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(a3, { toValue: 1, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
  }, [a1, a2, a3]);

  const fadeUp = (v: Animated.Value) => ({
    opacity: v,
    transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }],
  });

  const today = useMemo(() => {
    const d = new Date();
    const dd = `${d.getDate()}`.padStart(2, '0');
    const mm = `${d.getMonth() + 1}`.padStart(2, '0');
    const yyyy = d.getFullYear();
    return `${dd}.${mm}.${yyyy}`;
  }, []);

  const aboutText =
    'Trails of Creen River is your personal guide to Alberta. It will help you discover the best natural parks, unique landscapes and cultural events, save your favorite places and explore an interactive map of this amazing Canadian province.';

  const openEdit = () => {
    setDraftName(profile.name || '');
    setDraftPhoto(profile.photoUri || null);
    setEditOpen(true);
  };

  const pickPhoto = async () => {
    const options: ImageLibraryOptions = { mediaType: 'photo', selectionLimit: 1, quality: 1 };
    const res = await launchImageLibrary(options);
    if (res.didCancel) return;
    const asset: Asset | undefined = res.assets?.[0];
    const uri = asset?.uri ?? null;
    if (uri) setDraftPhoto(uri);
  };

  const saveEdit = async () => {
    await updateProfile({ name: draftName.trim(), photoUri: draftPhoto });
    setEditOpen(false);
  };

  const shareAbout = async () => {
    try {
      await Share.share({ message: aboutText });
    } catch {}
  };

  const headerPadTop = insets.top + (Platform.OS === 'android' ? 8 : 4);
  const headerMinH = isSmall ? 78 : 90;
  const heroW = Math.min(360, width - 24);
  const heroH = isSmall ? Math.max(160, Math.min(240, Math.round(heroW * 0.65))) : Math.max(200, Math.min(340, Math.round(heroW * 0.8)));
  const fontBase = isSmall ? 14 : 16;
  const helloFont = isSmall ? 15 : 16;
  const shareSize = isSmall ? 52 : 64;

  return (
    <View style={styles.bg}>
      <Animated.View style={[styles.headerWrap, { paddingTop: headerPadTop }, fadeUp(a1)]}>
        <View style={[styles.headerBar, { minHeight: headerMinH }]}>
          <Image source={IMAGE_ONB} style={[styles.headerOnb, isSmall && { width: 56, height: 56 }]} resizeMode="contain" />
          <Text style={[styles.headerTitle, isSmall && { fontSize: 18 }]}>About</Text>
          <View style={{ width: isSmall ? 56 : 70 }} />
        </View>
      </Animated.View>

      <ScrollView
        contentContainerStyle={{
          paddingBottom: insets.bottom + 16,
        }}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={[styles.greetingCard, fadeUp(a1), isSmall && { marginHorizontal: 10, padding: 10 }]}>
          <Image
            source={profile.photoUri ? { uri: profile.photoUri } : PHOTO_PLACEHOLDER}
            style={[styles.avatar, isSmall && { width: 48, height: 48 }]}
            resizeMode="cover"
          />
          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={[styles.hello, { fontSize: helloFont }]}>
              Hello, <Text style={styles.helloName}>{profile.name || 'Traveler'}</Text>
            </Text>
            <Text style={[styles.date, isSmall && { fontSize: 11 }]}>{today}</Text>
          </View>
          <Pressable style={[styles.editBtn, isSmall && { width: 30, height: 26 }]} onPress={openEdit}>
            <Text style={styles.editIcon}>✎</Text>
          </Pressable>
        </Animated.View>

        <View style={[styles.separator, isSmall && { marginHorizontal: 10 }]} />

        <Animated.View style={[styles.imageWrap, fadeUp(a2)]}>
          <Image source={ABOUT_IMAGE} style={[styles.hero, { width: heroW, height: heroH }]} resizeMode="contain" />
        </Animated.View>

        <Animated.View style={[styles.textWrap, fadeUp(a2), isSmall && { paddingHorizontal: 14 }]}>
          <Text style={[styles.aboutText, { fontSize: fontBase, lineHeight: Math.round(fontBase * 1.4) }]}>
            {aboutText}
          </Text>
        </Animated.View>

        <Animated.View style={[styles.shareWrap, fadeUp(a3)]}>
          <Pressable
            style={[
              styles.shareBtn,
              { width: shareSize, height: shareSize, borderRadius: Math.round(shareSize / 4) },
            ]}
            onPress={shareAbout}
          >
            <Image source={ICON_SHARE} style={[styles.shareIcon, isSmall && { width: 24, height: 24 }]} resizeMode="contain" />
          </Pressable>
        </Animated.View>
      </ScrollView>

      <Modal transparent visible={editOpen} animationType="fade" onRequestClose={() => setEditOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, isSmall && { padding: 14 }]}>
            <Text style={[styles.modalTitle, isSmall && { fontSize: 17 }]}>Edit profile</Text>

            <Pressable onPress={pickPhoto} style={[styles.modalPhotoBox, isSmall && { height: 160 }]}>
              <Image
                source={draftPhoto ? { uri: draftPhoto } : PHOTO_PLACEHOLDER}
                style={styles.modalPhoto}
                resizeMode="cover"
              />
              <View style={styles.modalPhotoOverlay}>
                <Text style={styles.modalPhotoText}>Change photo</Text>
              </View>
            </Pressable>

            <View style={[styles.modalInputWrap, isSmall && { height: 44 }]}>
              <TextInput
                value={draftName}
                onChangeText={setDraftName}
                placeholder="Name"
                placeholderTextColor="#8C8F93"
                style={[styles.modalInput, isSmall && { fontSize: 15 }]}
                returnKeyType="done"
              />
            </View>

            <View style={styles.modalActions}>
              <Pressable style={[styles.modalBtnGhost, isSmall && { height: 44 }]} onPress={() => setEditOpen(false)}>
                <Text style={styles.modalBtnGhostText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[styles.modalBtnPrimary, isSmall && { height: 44 }, { opacity: draftName.trim().length ? 1 : 0.6 }]}
                onPress={saveEdit}
                disabled={!draftName.trim().length}
              >
                <Text style={styles.modalBtnPrimaryText}>Save</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const R = 12;

const styles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: COLORS.bg },
  headerWrap: { backgroundColor: GOLD },
  headerBar: {
    marginHorizontal: 12,
    marginBottom: 12,
    borderRadius: R,
    backgroundColor: GOLD,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    gap: 10,
  },
  headerOnb: { width: 70, height: 70, borderRadius: 12 },
  headerTitle: { flex: 1, textAlign: 'center', color: '#fff', fontWeight: '800', fontSize: 20 },
  greetingCard: {
    backgroundColor: '#121212',
    borderRadius: R,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  avatar: { width: 54, height: 54, borderRadius: 8, backgroundColor: '#1A1B1E' },
  hello: { color: '#fff', fontSize: 16, fontWeight: '700' },
  helloName: { color: GOLD, fontWeight: '800' },
  date: { color: '#fff', opacity: 0.8, marginTop: 2, fontSize: 12 },
  editBtn: { width: 32, height: 28, borderRadius: 8, backgroundColor: GOLD, alignItems: 'center', justifyContent: 'center' },
  editIcon: { color: '#000', fontWeight: '800' },
  separator: { height: 3, backgroundColor: GOLD, borderRadius: 2, marginHorizontal: 12, marginBottom: 2 },
  imageWrap: { alignItems: 'center', paddingHorizontal: 12 },
  hero: { backgroundColor: '#0E0F12', borderRadius: 3 },
  textWrap: { paddingHorizontal: 18, marginTop: 6, marginBottom: 6 },
  aboutText: { color: '#FFFFFF', textAlign: 'center' },
  shareWrap: { alignItems: 'center', marginBottom: 10, marginTop: 6 },
  shareBtn: {
    backgroundColor: GOLD,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  shareIcon: { width: 28, height: 28, tintColor: '#000' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center', padding: 20 },
  modalCard: { width: '100%', borderRadius: 16, backgroundColor: '#1A1B1E', padding: 16 },
  modalTitle: { color: '#fff', fontWeight: '800', fontSize: 18, marginBottom: 12, textAlign: 'center' },
  modalPhotoBox: { height: 180, borderRadius: 12, overflow: 'hidden', backgroundColor: '#0E0F12', marginBottom: 12 },
  modalPhoto: { width: '100%', height: '100%' },
  modalPhotoOverlay: { ...(StyleSheet.absoluteFillObject as any), alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 8, backgroundColor: 'rgba(0,0,0,0.10)' },
  modalPhotoText: { color: '#fff', fontWeight: '700' },
  modalInputWrap: { height: 46, borderRadius: 10, backgroundColor: '#fff', justifyContent: 'center', paddingHorizontal: 12, marginBottom: 12 },
  modalInput: { color: '#000', fontSize: 16, paddingVertical: 0 },
  modalActions: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  modalBtnGhost: { flex: 1, height: 46, borderRadius: 10, borderWidth: 1, borderColor: GOLD, alignItems: 'center', justifyContent: 'center' },
  modalBtnGhostText: { color: GOLD, fontWeight: '800' },
  modalBtnPrimary: { flex: 1, height: 46, borderRadius: 10, backgroundColor: GOLD, alignItems: 'center', justifyContent: 'center' },
  modalBtnPrimaryText: { color: '#000', fontWeight: '800' },
});