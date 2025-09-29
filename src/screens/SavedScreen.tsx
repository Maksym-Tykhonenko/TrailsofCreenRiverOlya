import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Pressable,
  FlatList,
  Alert,
  Platform,
  Modal,
  TextInput,
  useWindowDimensions,
  Animated,
  Easing,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  launchImageLibrary,
  type ImageLibraryOptions,
  type Asset,
} from 'react-native-image-picker';
import type { RootStackParamList } from '../navigation/types';
import { COLORS } from '../theme';
import { resolveImage, type ImageKey } from '../assets/images';
import { useProfile } from '../context/ProfileContext';

const GOLD = '#C69744';
const SAVED_KEY = '@saved_places';
const IMAGE_ONB = require('../assets/image_onb.png');

type SavedPlace = {
  id: string;
  title: string;
  coordsText: string;
  lat: number;
  lon: number;
  description: string;
  fact: string;
  imageKey?: string | null;
};

type Profile = { name: string; photoUri: string | null };

const TITLE_TO_KEY: Record<string, ImageKey> = {
  'Lake Louise': 'Tower_London',
  'Jasper National Park': 'Stonehenge',
  'Waterton Lakes National Park': 'Edinburgh_Castle',
  'Drumheller Badlands': 'Lake_District_National_Park',
  'Writing-on-Stone Provincial Park': 'Giants_Causeway',
  'Athabasca Sand Dunes (Wood Buffalo area)': 'Snowdonia_National_Park',
  'Calgary Stampede Grounds': 'West_End_Theatres',
  'West Edmonton Mall': 'Blackpool_Pleasure_Beach',
  'Royal Tyrrell Museum (Drumheller)': 'Madame_Tussauds_London',
};

function sourceFromKey(key?: string | null): any | undefined {
  if (!key) return undefined;
  const fromMap = resolveImage(key as ImageKey);
  if (fromMap) return fromMap;
  if (/^(https?:|file:|content:)/i.test(key)) return { uri: key };
  return undefined;
}

function SavedItem({
  item,
  index,
  isSmall,
  onMore,
  onRemove,
}: {
  item: SavedPlace;
  index: number;
  isSmall: boolean;
  onMore: (p: SavedPlace) => void;
  onRemove: (id: string) => void;
}) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(a, {
      toValue: 1,
      duration: 350,
      delay: index * 60,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [a, index]);

  const imgSource = sourceFromKey(item.imageKey);
  const imgW = isSmall ? 108 : 120;
  const imgH = isSmall ? 98 : 110;
  const titleSize = isSmall ? 15 : 16;
  const btnPadV = isSmall ? 8 : 10;

  return (
    <Animated.View
      style={{
        opacity: a,
        transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }],
      }}
    >
      <View style={styles.placeCard}>
        {imgSource ? (
          <Image source={imgSource} style={{ width: imgW, height: imgH }} resizeMode="cover" />
        ) : (
          <View style={{ width: imgW, height: imgH, backgroundColor: '#0E0F12' }} />
        )}
        <View style={styles.placeBody}>
          <Text style={[styles.placeTitle, { fontSize: titleSize }]} numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={styles.coords}>📍 {item.coordsText}</Text>
          <View style={styles.actionsRow}>
            <Pressable style={[styles.moreBtn, { paddingVertical: btnPadV }]} onPress={() => onMore(item)}>
              <Text style={styles.moreTxt}>More</Text>
            </Pressable>
            <Pressable style={[styles.removeBtn, { paddingVertical: btnPadV }]} onPress={() => onRemove(item.id)}>
              <Text style={styles.removeTxt}>Remove</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Animated.View>
  );
}

export default function SavedScreen() {
  const { profile, updateProfile } = useProfile();
  const insets = useSafeAreaInsets();
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { width, height } = useWindowDimensions();
  const isSmall = width < 360 || height < 700;

  const [items, setItems] = useState<SavedPlace[]>([]);
  const [editOpen, setEditOpen] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [draftPhoto, setDraftPhoto] = useState<string | null>(null);

  const today = useMemo(() => {
    const d = new Date();
    const dd = `${d.getDate()}`.padStart(2, '0');
    const mm = `${d.getMonth() + 1}`.padStart(2, '0');
    const yyyy = d.getFullYear();
    return `${dd}.${mm}.${yyyy}`;
  }, []);

  const aEnter = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    aEnter.setValue(0);
    Animated.timing(aEnter, {
      toValue: 1,
      duration: 450,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [aEnter]);

  const loadSaved = useCallback(async () => {
    try {
      const raw = (await AsyncStorage.getItem(SAVED_KEY)) || '[]';
      const arr: SavedPlace[] = JSON.parse(raw);
      let changed = false;
      const healed = arr.map((p) => {
        if (!p.imageKey || !sourceFromKey(p.imageKey)) {
          const guess = TITLE_TO_KEY[p.title];
          if (guess) {
            changed = true;
            return { ...p, imageKey: guess };
          }
        }
        return p;
      });
      if (changed) {
        await AsyncStorage.setItem(SAVED_KEY, JSON.stringify(healed));
        setItems(healed);
      } else {
        setItems(arr);
      }
    } catch {
      setItems([]);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadSaved();
    }, [loadSaved])
  );

  const removeOne = async (id: string) => {
    try {
      const next = items.filter((x) => x.id !== id);
      await AsyncStorage.setItem(SAVED_KEY, JSON.stringify(next));
      setItems(next);
    } catch {}
  };

  const confirmRemove = (id: string) => {
    Alert.alert('Remove from Saved', 'Delete this place from your saved list?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => removeOne(id) },
    ]);
  };

  const openDetail = (p: SavedPlace) => {
    nav.navigate('RecommendedDetail', {
      id: p.id,
      title: p.title,
      coordsText: p.coordsText,
      lat: p.lat,
      lon: p.lon,
      description: p.description,
      fact: p.fact,
      imageKey: p.imageKey ?? null,
    });
  };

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

  const avatarSize = isSmall ? 48 : 54;
  const headerHeight = isSmall ? 84 : 90;

  return (
    <View style={styles.bg}>
      <View
        style={[
          styles.headerWrap,
          { paddingTop: insets.top + (Platform.OS === 'android' ? 6 : 2) },
        ]}
      >
        <View style={[styles.headerBar, { minHeight: headerHeight }]}>
          <Image source={IMAGE_ONB} style={styles.headerOnb} resizeMode="contain" />
          <Text style={styles.headerTitle}>Saved places</Text>
          <View style={{ width: 70 }} />
        </View>
      </View>

      <Animated.View
        style={{
          opacity: aEnter,
          transform: [
            { translateY: aEnter.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) },
            { scale: aEnter.interpolate({ inputRange: [0, 1], outputRange: [0.98, 1] }) },
          ],
        }}
      >
        <View style={styles.greetingCard}>
          {profile.photoUri ? (
            <Image source={{ uri: profile.photoUri }} style={{ width: avatarSize, height: avatarSize, borderRadius: 8 }} resizeMode="cover" />
          ) : (
            <View style={{ width: avatarSize, height: avatarSize, borderRadius: 8, backgroundColor: '#1A1B1E' }} />
          )}
          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={styles.hello}>
              Hello, <Text style={styles.helloName}>{profile.name || 'Traveler'}</Text>
            </Text>
            <Text style={styles.date}>{today}</Text>
          </View>
          <Pressable style={styles.editBtn} onPress={openEdit}>
            <Text style={styles.editIcon}>✎</Text>
          </Pressable>
        </View>

        <View style={styles.separator} />
      </Animated.View>

      <FlatList
        contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: insets.bottom + 16 }}
        data={items}
        keyExtractor={(x) => x.id}
        renderItem={({ item, index }) => (
          <SavedItem
            item={item}
            index={index}
            isSmall={isSmall}
            onMore={openDetail}
            onRemove={confirmRemove}
          />
        )}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={<Text style={styles.emptyText}>You have no saved places yet.</Text>}
      />

      <Modal transparent visible={editOpen} animationType="fade" onRequestClose={() => setEditOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Edit profile</Text>

            <Pressable onPress={pickPhoto} style={styles.modalPhotoBox}>
              {draftPhoto ? (
                <Image source={{ uri: draftPhoto }} style={styles.modalPhoto} resizeMode="cover" />
              ) : (
                <View style={[styles.modalPhoto, { backgroundColor: '#0E0F12' }]} />
              )}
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
  hello: { color: '#fff', fontSize: 16, fontWeight: '700' },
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
  separator: {
    height: 3,
    backgroundColor: GOLD,
    borderRadius: 2,
    marginHorizontal: 12,
    marginBottom: 12,
  },

  placeCard: {
    backgroundColor: '#1A1B1E',
    borderRadius: R,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: GOLD,
    marginBottom: 12,
    flexDirection: 'row',
  },
  placeBody: { flex: 1, padding: 10 },
  placeTitle: { color: '#fff', fontWeight: '800' },
  coords: { color: '#BFC4CA', marginTop: 4 },

  actionsRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  moreBtn: {
    flex: 1,
    backgroundColor: '#000',
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: GOLD,
  },
  moreTxt: { color: '#fff', fontWeight: '800' },
  removeBtn: {
    width: 100,
    borderColor: GOLD,
    borderWidth: 2,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  removeTxt: { color: '#fff', fontWeight: '800' },

  emptyText: { color: '#8C8F93', textAlign: 'center', marginTop: 28, fontSize: 14 },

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