import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Pressable,
  Platform,
  Share,
  ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { resolveImage, type ImageKey } from '../assets/images';

const GOLD = '#C69744';
const SAVED_KEY = '@saved_places';
const IMAGE_ONB = require('../assets/image_onb.png');

const ICONS = {
  map: require('../assets/icon_map.png'),
  share: require('../assets/icon_share.png'),
  favOn: require('../assets/icon_fav_on.png'),
  favOff: require('../assets/icon_fav_off.png'),
};

type Props = NativeStackScreenProps<RootStackParamList, 'RecommendedDetail'>;

type SavedPlace = {
  id: string;
  title: string;
  coordsText: string;
  lat: number;
  lon: number;
  description: string;
  fact: string;
  imageKey: ImageKey | string | null;
};

export default function RecommendedDetailScreen({ route, navigation }: Props) {
  const insets = useSafeAreaInsets();

  const RNMaps = useMemo(() => {
    try {
      const m = require('react-native-maps');
      return {
        MapView: m.default ?? m,
        Marker: m.Marker ?? m.default?.Marker ?? null,
        PROVIDER_GOOGLE: m.PROVIDER_GOOGLE ?? m.default?.PROVIDER_GOOGLE,
        PROVIDER_DEFAULT: m.PROVIDER_DEFAULT ?? m.default?.PROVIDER_DEFAULT,
      };
    } catch {
      return null;
    }
  }, []);

  const {
    id,
    title,
    coordsText,
    lat,
    lon,
    description,
    fact,
    imageKey,
    image,
  } = route.params as any;

  const LAT = useMemo(() => Number(lat) || 51.046, [lat]);
  const LON = useMemo(() => Number(lon) || -114.071, [lon]);

  const imageSource = useMemo(() => {
    if (imageKey) {
      const byKey = resolveImage(imageKey as ImageKey);
      if (byKey) return byKey;
      if (typeof imageKey === 'string' && /^(https?:|file:|content:)/i.test(imageKey)) {
        return { uri: imageKey };
      }
    }
    return image ?? undefined;
  }, [imageKey, image]);

  const [mode, setMode] = useState<'more' | 'fact'>('more');
  const [isFav, setIsFav] = useState(false);
  const [showMap, setShowMap] = useState(false);

  const [region, setRegion] = useState({
    latitude: LAT,
    longitude: LON,
    latitudeDelta: 0.08,
    longitudeDelta: 0.08,
  });

  useEffect(() => {
    setRegion(prev => ({
      ...prev,
      latitude: LAT,
      longitude: LON,
    }));
  }, [LAT, LON]);

  const today = useMemo(() => {
    const d = new Date();
    const dd = `${d.getDate()}`.padStart(2, '0');
    const mm = `${d.getMonth() + 1}`.padStart(2, '0');
    const yyyy = d.getFullYear();
    return `${dd}.${mm}.${yyyy}`;
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(SAVED_KEY);
        const arr: SavedPlace[] = raw ? JSON.parse(raw) : [];
        setIsFav(arr.some(p => p.id === id));
      } catch {
        setIsFav(false);
      }
    })();
  }, [id]);

  const toggleFavorite = async () => {
    try {
      const raw = (await AsyncStorage.getItem(SAVED_KEY)) || '[]';
      const arr: SavedPlace[] = JSON.parse(raw);
      const idx = arr.findIndex(p => p.id === id);

      if (idx >= 0) {
        arr.splice(idx, 1);
        setIsFav(false);
      } else {
        let keyToSave: string | null = (imageKey as string) ?? null;
        if (!keyToSave && image && typeof image === 'object' && image.uri) {
          keyToSave = image.uri as string;
        }
        arr.unshift({
          id, title, coordsText, lat: LAT, lon: LON, description, fact, imageKey: keyToSave,
        });
        setIsFav(true);
      }
      await AsyncStorage.setItem(SAVED_KEY, JSON.stringify(arr));
    } catch {}
  };

  const sharePlace = () => {
    Share.share({
      message:
        `${title}\n📍 ${coordsText}\n\n` +
        (mode === 'more' ? `Description:\n${description}` : `Interesting fact:\n${fact}`),
    }).catch(() => {});
  };

  const onMapButtonPress = () => {
    if (mode === 'fact') {
      setMode('more');
      setShowMap(true);
      return;
    }
    setShowMap(v => !v);
  };

  const providerProp =
    Platform.OS === 'android' && RNMaps?.PROVIDER_GOOGLE
      ? RNMaps.PROVIDER_GOOGLE
      : RNMaps?.PROVIDER_DEFAULT;

  const mapRef = useRef<any>(null);

  const onMapReadyAndroid = useCallback(() => {
    if (!mapRef.current) return;
    requestAnimationFrame(() => {
      mapRef.current?.animateCamera(
        {
          center: { latitude: LAT, longitude: LON },
          zoom: 11,
          heading: 0,
          pitch: 0,
        },
        { duration: 300 }
      );
    });
  }, [LAT, LON]);

  const topPad = insets.top + (Platform.OS === 'ios' ? 2 : 6);

  return (
    <View style={styles.bg}>
      <View style={[styles.headerWrap, { paddingTop: topPad }]}>
        <View style={styles.headerBar}>
          <View style={{ width: 40 }} />
          <View style={styles.headerCenter}>
            <Image source={IMAGE_ONB} style={styles.onbImg} resizeMode="contain" />
            <Text style={styles.headerTitle} numberOfLines={1}>
              Recommended places
            </Text>
          </View>
          <View style={{ width: 40 }} />
        </View>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>
        <View style={styles.rowPad}>
          <Pressable style={styles.backUnder} onPress={() => navigation.goBack()}>
            <Text style={styles.backTxt}>‹</Text>
          </Pressable>
        </View>

        <View style={[styles.chipsRow, styles.rowPad]}>
          <Pressable
            style={[styles.chip, mode === 'more' ? styles.chipActive : styles.chipIdle]}
            onPress={() => setMode('more')}
          >
            <Text style={[styles.chipText, mode === 'more' ? styles.chipTextActive : styles.chipTextIdle]}>
              More
            </Text>
          </Pressable>

          <Pressable
            style={[styles.chip, mode === 'fact' ? styles.chipActive : styles.chipIdle]}
            onPress={() => {
              setMode('fact');
              setShowMap(false);
            }}
          >
            <Text style={[styles.chipText, mode === 'fact' ? styles.chipTextActive : styles.chipTextIdle]}>
              Interesting fact
            </Text>
          </Pressable>
        </View>

        {imageSource ? (
          <Image source={imageSource} style={styles.hero} resizeMode="cover" />
        ) : (
          <View style={[styles.hero, { backgroundColor: '#0E0F12' }]} />
        )}

        <Text style={styles.placeTitle}>{title}</Text>
        <Text style={styles.coords}>📍 {coordsText}</Text>

        {mode === 'more' ? (
          <>
            <Text style={styles.sectionDate}>Updated: {today}</Text>
            <Text style={styles.sectionHead}>Description:</Text>
            <Text style={styles.desc}>{description}</Text>

            {RNMaps?.MapView && showMap ? (
              <View style={styles.mapBoxOuter}>
                <View style={styles.mapBox}>
                  <RNMaps.MapView
                    ref={mapRef}
                    style={styles.map}
                    {...(Platform.OS === 'android'
                      ? { provider: providerProp }
                      : {})}
                    {...(Platform.OS === 'android'
                      ? {
                          region,
                          onRegionChangeComplete: (r: any) => setRegion(r),
                          onMapReady: onMapReadyAndroid,
                        }
                      : { initialRegion: region })}
                    minZoomLevel={2}
                    maxZoomLevel={18}
                    showsUserLocation={false}
                    showsMyLocationButton={false}
                    toolbarEnabled={false}
                    moveOnMarkerPress={false}
                    pitchEnabled
                    rotateEnabled
                    zoomEnabled
                    scrollEnabled
                    enableLatestRenderer
                  >
                    {RNMaps.Marker ? (
                      <RNMaps.Marker
                        coordinate={{ latitude: LAT, longitude: LON }}
                        title={title.replace(/\n/g, ' ')}
                        description={coordsText}
                      />
                    ) : null}
                  </RNMaps.MapView>
                </View>
              </View>
            ) : null}
          </>
        ) : (
          <View style={styles.factBox}>
            <Text style={styles.factHead}>Interesting fact:</Text>
            <Text style={styles.factTxt}>{fact}</Text>
          </View>
        )}

        <View style={[styles.actionsRow, styles.rowPad]}>
          <Pressable style={styles.actionBtn} onPress={toggleFavorite}>
            <Image
              source={isFav ? ICONS.favOn : ICONS.favOff}
              style={styles.actionIcon}
              resizeMode="contain"
            />
          </Pressable>

        <Pressable style={styles.actionBtn} onPress={onMapButtonPress}>
            <Image source={ICONS.map} style={styles.actionIcon} resizeMode="contain" />
          </Pressable>

          <Pressable style={[styles.actionBtn, styles.actionBtnWide]} onPress={sharePlace}>
            <Image source={ICONS.share} style={styles.actionIcon} resizeMode="contain" />
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const RADIUS = 12;

const styles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: '#0A0A0A' },
  headerWrap: { backgroundColor: GOLD },
  headerBar: {
    minHeight: 96,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: GOLD,
  },
  headerCenter: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  onbImg: { width: 70, height: 70, borderRadius: 12, marginRight: 10 },
  headerTitle: { color: '#fff', fontWeight: '800', fontSize: 20 },

  rowPad: { paddingHorizontal: 12 },
  backUnder: {
    width: 44, height: 44, borderRadius: 10, backgroundColor: GOLD,
    alignItems: 'center', justifyContent: 'center', marginTop: 10, marginBottom: 8,
  },
  backTxt: { color: '#000', fontSize: 28, fontWeight: '900', marginTop: -2 },

  chipsRow: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  chip: { flex: 1, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  chipActive: { backgroundColor: GOLD, borderColor: GOLD },
  chipIdle: { backgroundColor: '#131416', borderColor: GOLD },
  chipText: { fontWeight: '800', fontSize: 16 },
  chipTextActive: { color: '#000' },
  chipTextIdle: { color: '#fff' },

  hero: { width: '100%', height: 230, backgroundColor: '#101215' },

  placeTitle: { color: '#FFFFFF', fontWeight: '900', fontSize: 22, marginTop: 12, paddingHorizontal: 12, lineHeight: 26 },
  coords: { color: '#BFC4CA', marginTop: 6, paddingHorizontal: 12, fontSize: 16 },

  sectionDate: { color: '#9EA3A9', marginTop: 12, paddingHorizontal: 12, fontSize: 14 },
  sectionHead: { color: '#FFFFFF', paddingHorizontal: 12, marginTop: 10, fontWeight: '900', fontSize: 18 },
  desc: { color: '#EDEEF0', marginTop: 8, paddingHorizontal: 12, lineHeight: 22, fontSize: 16 },

  mapBoxOuter: { alignItems: 'center', marginTop: 16 },
  mapBox: {
    width: 340, height: 200, borderRadius: 12, overflow: 'hidden',
    borderWidth: 2, borderColor: GOLD, backgroundColor: '#0E0F12',
  },
  map: { width: '100%', height: '100%' },

  factBox: { backgroundColor: GOLD, borderRadius: RADIUS, marginTop: 14, marginHorizontal: 12, padding: 14 },
  factHead: { color: '#000', fontWeight: '900', marginBottom: 6, fontSize: 18 },
  factTxt: { color: '#000', fontWeight: '700', lineHeight: 22, fontSize: 16 },

  actionsRow: { flexDirection: 'row', gap: 12, marginTop: 16 },
  actionBtn: {
    flex: 1, height: 50, borderRadius: 12, backgroundColor: GOLD,
    alignItems: 'center', justifyContent: 'center', paddingVertical: 6,
    shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 }, elevation: 3,
  },
  actionBtnWide: { flex: 1.35 },
  actionIcon: { width: 22, height: 32, tintColor: '#000' },
});
