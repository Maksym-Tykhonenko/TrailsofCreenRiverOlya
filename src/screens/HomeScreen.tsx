import React, { useEffect, useMemo, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Platform,
  Image,
  ScrollView,
  Pressable,
  Share,
  Modal,
  TextInput,
  Animated,
  Easing,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  launchImageLibrary,
  type ImageLibraryOptions,
  type Asset,
} from 'react-native-image-picker';
import { COLORS } from '../theme';

type Profile = { name: string; photoUri: string | null };
const STORAGE_KEY = '@profile';
const GOLD = '#C69744';

const IMAGE_ONB = require('../assets/image_onb.png');
const PERSON_IMG = require('../assets/Onboarding1.png');
const PHOTO_PLACEHOLDER = require('../assets/RegistrationPhotoEmpty.png');

const FACTS: string[] = [
  'Alberta has over 600 lakes.',
  'It is home to Lake Louise, one of the most photographed in the world.',
  'Alberta is the only province in Canada that does not have a sea coast, but has two UNESCO national parks.',
  'The Rocky Mountains stretch along the western border of the province.',
  'The province has over 245 glaciers.',
  'The highest point is Mount Columbia (3747 m).',
  'Alberta has a unique Badlands area with red canyons.',
  'In Drumheller you can see the largest dinosaur statue in the world.',
  'Alberta has a desert climate - the driest province in Canada.',
  'In Jasper Park there is one of the largest night sky reserves in the world.',
  'Alberta is considered the dinosaur capital of the world.',
  'In Drumheller is the Royal Tyrrell Museum - one of the best paleontological museums in the world.',
  'Dozens of new species of dinosaurs have been discovered in the province.',
  'Giants like the Albertosaurus, named after the province, lived here.',
  'The Hoodoos preserve unique geological formations that are millions of years old.',
  'Calgary hosts the Calgary Stampede, the world’s largest rodeo, every year.',
  'Edmonton is known as “Canada’s Festival City.”',
  'The city of Banff is a popular location for movies due to its scenic mountains.',
  'Alberta has a large indigenous community, including the Cree, Blackfoot, and Dene.',
  'Winter festivals with fireworks over frozen lakes are popular in the province.',
  'Grizzly bears, wolves, bison, and moose can be found here.',
  'Elk Island National Park is home to the largest herd of bison in the world.',
  'Jasper Park is known for its porcupine and deer populations.',
  "Alberta's lakes are home to rainbow trout and pike.",
  'Eagles and falcons can be seen in the sky.',
  'Calgary is the third largest city in Canada.',
  'Calgary hosted the 1988 Winter Olympics.',
  'Edmonton has the largest shopping mall in North America, the West Edmonton Mall.',
  'Calgary is home to the Calgary Tower, which has a glass-floored observation deck.',
  'Edmonton is located on the North Saskatchewan River, which is over 1,200 km long.',
  'The northern lights can be seen in Jasper and Banff.',
  'Alberta is known for its huge thunderstorms with lightning.',
  'The province has the highest number of sunny days of any Canadian province.',
  'Waterton National Park is often hit by strong winds.',
  'Glacier caves can be seen here.',
  'Kayaking, hiking, and camping are popular in the summer.',
  'In the winter, Alberta is a paradise for skiers and snowboarders.',
  'Banff has some of the best ski resorts in Canada.',
  'The Icefields Parkway is considered one of the most beautiful roads in the world.',
  'Tourists often visit the Columbia Caves.',
  'Alberta is named after Princess Louise Caroline Alberta, daughter of Queen Victoria.',
  'The provincial flag depicts mountains, plains, and wheat fields.',
  "Alberta's official flower is the wild rose.",
  'The official bird is the great snowy owl.',
  'The provincial emblem is the Rocky Mountains on a blue background.',
  'Alberta has two official nicknames: “Wild Rose Country” and “Energy Province.”',
  'It is one of the richest provinces in Canada due to its oil and gas reserves.',
  'Alberta borders British Columbia, Saskatchewan, the Northwest Territories, and the United States (Montana).',
  'The province has a population of about 4.6 million.',
  'Alberta has the largest number of national parks of any Canadian province.',
];

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();

  const [profile, setProfile] = useState<Profile>({ name: '', photoUri: null });
  const [factIndex, setFactIndex] = useState<number>(0);
  const [editOpen, setEditOpen] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [draftPhoto, setDraftPhoto] = useState<string | null>(null);

  const aHeader = useRef(new Animated.Value(0)).current;
  const aGreet = useRef(new Animated.Value(0)).current;
  const aCard1 = useRef(new Animated.Value(0)).current;
  const aCard2 = useRef(new Animated.Value(0)).current;

  const isSmall = width < 360 || height < 700;
  const titleSize = isSmall ? 18 : 20;
  const helloSize = isSmall ? 15 : 16;
  const factTextSize = isSmall ? 15 : 16;
  const personW = isSmall ? 72 : 84;
  const personH = isSmall ? 88 : 104;
  const shareBtnPadV = isSmall ? 8 : 10;
  const cardPad = isSmall ? 14 : 16;

  const today = useMemo(() => {
    const d = new Date();
    const dd = `${d.getDate()}`.padStart(2, '0');
    const mm = `${d.getMonth() + 1}`.padStart(2, '0');
    const yyyy = d.getFullYear();
    return `${dd}.${mm}.${yyyy}`;
  }, []);

  const fadeUp = (v: Animated.Value) => ({
    opacity: v,
    transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }],
  });

  const playIntro = () => {
    aHeader.setValue(0);
    aGreet.setValue(0);
    aCard1.setValue(0);
    aCard2.setValue(0);
    Animated.stagger(110, [
      Animated.timing(aHeader, { toValue: 1, duration: 380, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(aGreet, { toValue: 1, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(aCard1, { toValue: 1, duration: 440, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(aCard2, { toValue: 1, duration: 460, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
  };

  const loadProfile = async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: Profile = JSON.parse(raw);
        setProfile({ name: parsed.name || '', photoUri: parsed.photoUri || null });
      }
    } catch {}
  };

  const saveProfile = async (data: Partial<Profile>) => {
    const merged: Profile = {
      name: data.name ?? profile.name,
      photoUri: data.photoUri ?? profile.photoUri,
    };
    setProfile(merged);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    } catch {}
  };

  const pickRandomFact = () => setFactIndex(Math.floor(Math.random() * FACTS.length));

  useEffect(() => {
    loadProfile();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      pickRandomFact();
      loadProfile();
      playIntro();
      return () => {};
    }, [])
  );

  const shareApp = async () => {
    try {
      await Share.share({
        message:
          'Welcome to Trails of Creen River! Discover Alberta with me. Download the app and explore together.',
      });
    } catch {}
  };

  const shareFact = async () => {
    try {
      await Share.share({ message: `Interesting fact about Alberta: ${FACTS[factIndex]}` });
    } catch {}
  };

  const openEdit = () => {
    setDraftName(profile.name || '');
    setDraftPhoto(profile.photoUri || null);
    setEditOpen(true);
  };

  const pickPhoto = async () => {
    const options: ImageLibraryOptions = { mediaType: 'photo', quality: 1, selectionLimit: 1 };
    const res = await launchImageLibrary(options);
    if (res.didCancel) return;
    const asset: Asset | undefined = res.assets?.[0];
    const uri = asset?.uri ?? null;
    if (uri) setDraftPhoto(uri);
  };

  const saveEdit = async () => {
    await saveProfile({ name: draftName.trim(), photoUri: draftPhoto ?? null });
    setEditOpen(false);
  };

  return (
    <View style={styles.bg}>
      <Animated.View style={[styles.headerWrap, { paddingTop: insets.top + (Platform.OS === 'android' ? 6 : 2) }, fadeUp(aHeader)]}>
        <View style={styles.headerBar}>
          <Image source={IMAGE_ONB} style={styles.headerOnb} resizeMode="contain" />
          <Text style={[styles.headerTitle, { fontSize: titleSize }]}>Home</Text>
          <View style={{ width: 70 }} />
        </View>
      </Animated.View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: insets.bottom + 16 }} showsVerticalScrollIndicator={false}>
        <Animated.View style={[styles.greetingCard, fadeUp(aGreet)]}>
          <Image
            source={profile.photoUri ? { uri: profile.photoUri } : PHOTO_PLACEHOLDER}
            style={styles.avatar}
            resizeMode="cover"
          />
          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={[styles.hello, { fontSize: helloSize }]}>
              Hello, <Text style={styles.helloName}>{profile.name || 'Traveler'}</Text>
            </Text>
            <Text style={styles.date}>{today}</Text>
          </View>
          <Pressable style={styles.editBtn} onPress={openEdit}>
            <Text style={styles.editIcon}>✎</Text>
          </Pressable>
        </Animated.View>

        <View style={styles.separator} />

        <Animated.View style={[styles.cardGold, { padding: cardPad }, fadeUp(aCard1)]}>
          <View style={styles.cardTopRow}>
            <Image source={PERSON_IMG} style={{ width: personW, height: personH }} resizeMode="contain" />
            <Text style={[styles.cardTitleDark, { fontSize: isSmall ? 18 : 20, lineHeight: isSmall ? 22 : 24 }]}>
              Welcome to Trails of{'\n'}Creen River
            </Text>
          </View>
          <Pressable style={[styles.shareAppBtnBlack, { paddingVertical: shareBtnPadV }]} onPress={shareApp}>
            <Text style={styles.shareAppTextWhite}>Share app</Text>
          </Pressable>
        </Animated.View>

        <Animated.View style={[styles.factCard, { padding: isSmall ? 16 : 18 }, fadeUp(aCard2)]}>
          <Text style={[styles.factHeader, { fontSize: isSmall ? 18 : 20 }]}>Interesting fact:</Text>
          <Text style={[styles.factText, { fontSize: factTextSize, lineHeight: Math.round(factTextSize * 1.4) }]}>{FACTS[factIndex]}</Text>
          <Pressable style={styles.shareBtn} onPress={shareFact}>
            <Text style={styles.shareText}>Share</Text>
          </Pressable>
        </Animated.View>
      </ScrollView>

      <Modal transparent visible={editOpen} animationType="fade" onRequestClose={() => setEditOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Edit profile</Text>
            <Pressable onPress={pickPhoto} style={styles.modalPhotoBox}>
              <Image
                source={draftPhoto ? { uri: draftPhoto } : PHOTO_PLACEHOLDER}
                style={styles.modalPhoto}
                resizeMode="cover"
              />
              <View style={styles.modalPhotoOverlay}>
                <Text style={styles.modalPhotoText}>Change photo</Text>
              </View>
            </Pressable>

            <View style={styles.modalInputWrap}>
              <TextInput
                value={draftName}
                onChangeText={setDraftName}
                placeholder="Name"
                placeholderTextColor="#8C8F93"
                style={styles.modalInput}
                returnKeyType="done"
              />
            </View>

            <View style={styles.modalActions}>
              <Pressable style={styles.modalBtnGhost} onPress={() => setEditOpen(false)}>
                <Text style={styles.modalBtnGhostText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[styles.modalBtnPrimary, { opacity: draftName.trim().length ? 1 : 0.6 }]}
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

const RADIUS = 12;

const styles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: COLORS.bg },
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
  headerTitle: { flex: 1, textAlign: 'center', color: '#fff', fontWeight: '800' },
  greetingCard: {
    backgroundColor: '#121212',
    borderRadius: RADIUS,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  avatar: { width: 54, height: 54, borderRadius: 8, backgroundColor: '#1A1B1E' },
  hello: { color: '#fff', fontWeight: '700' },
  helloName: { color: GOLD, fontWeight: '800' },
  date: { color: '#fff', opacity: 0.8, marginTop: 2, fontSize: 12 },
  editBtn: {
    width: 32,
    height: 28,
    borderRadius: 8,
    backgroundColor: GOLD,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editIcon: { color: '#000', fontWeight: '800' },
  separator: { height: 3, backgroundColor: GOLD, borderRadius: 2, marginBottom: 12 },
  cardGold: {
    backgroundColor: GOLD,
    borderRadius: RADIUS,
    marginBottom: 16,
  },
  cardTopRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  cardTitleDark: { flex: 1, color: '#0A0A0A', fontWeight: '800' },
  shareAppBtnBlack: {
    alignSelf: 'flex-start',
    marginTop: 12,
    backgroundColor: '#000',
    paddingHorizontal: 16,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  shareAppTextWhite: { color: '#fff', fontWeight: '800' },
  factCard: {
    backgroundColor: GOLD,
    borderRadius: RADIUS,
    marginBottom: 18,
    alignItems: 'center',
  },
  factHeader: { color: '#fff', fontWeight: '900', marginBottom: 10 },
  factText: { color: '#fff', textAlign: 'center', marginBottom: 12 },
  shareBtn: { backgroundColor: '#000', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10 },
  shareText: { color: '#fff', fontWeight: '800' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: { width: '100%', borderRadius: 16, backgroundColor: '#1A1B1E', padding: 16 },
  modalTitle: { color: '#fff', fontWeight: '800', fontSize: 18, marginBottom: 12, textAlign: 'center' },
  modalPhotoBox: { height: 180, borderRadius: 12, overflow: 'hidden', backgroundColor: '#0E0F12', marginBottom: 12 },
  modalPhoto: { width: '100%', height: '100%' },
  modalPhotoOverlay: {
    ...(StyleSheet.absoluteFillObject as any),
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 8,
    backgroundColor: 'rgba(0,0,0,0.10)',
  },
  modalPhotoText: { color: '#fff', fontWeight: '700' },
  modalInputWrap: { height: 46, borderRadius: 10, backgroundColor: '#fff', justifyContent: 'center', paddingHorizontal: 12, marginBottom: 12 },
  modalInput: { color: '#000', fontSize: 16, paddingVertical: 0 },
  modalActions: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  modalBtnGhost: { flex: 1, height: 46, borderRadius: 10, borderWidth: 1, borderColor: GOLD, alignItems: 'center', justifyContent: 'center' },
  modalBtnGhostText: { color: GOLD, fontWeight: '800' },
  modalBtnPrimary: { flex: 1, height: 46, borderRadius: 10, backgroundColor: GOLD, alignItems: 'center', justifyContent: 'center' },
  modalBtnPrimaryText: { color: '#000', fontWeight: '800' },
});
