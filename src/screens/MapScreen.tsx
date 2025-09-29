import React, { useMemo, useRef, useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, Image, Platform, Pressable,
  Modal, TextInput, useWindowDimensions, Animated, Easing,
  InteractionManager, LayoutChangeEvent,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { launchImageLibrary, type ImageLibraryOptions, type Asset } from 'react-native-image-picker';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { COLORS } from '../theme';
import type { Region, LatLng } from 'react-native-maps';
import { useProfile } from '../context/ProfileContext';

const GOLD = '#C69744';
const IMAGE_ONB = require('../assets/image_onb.png');

type Profile = { name: string; photoUri: string | null };

type Place = {
  id: string;
  title: string;
  coordsText: string;
  lat: number;
  lon: number;
  description: string;
  fact: string;
  imageKey:
    | 'Tower_London' | 'Stonehenge' | 'Edinburgh_Castle' | 'Lake_District_National_Park'
    | 'Giants_Causeway' | 'Snowdonia_National_Park' | 'West_End_Theatres'
    | 'Blackpool_Pleasure_Beach' | 'Madame_Tussauds_London';
};

const MapsModule = (() => {
  try {
    const m = require('react-native-maps');
    return {
      MapView: m.default ?? m,
      Marker: m.Marker ?? m.default?.Marker ?? null,
      PROVIDER_GOOGLE: m.PROVIDER_GOOGLE ?? m.default?.PROVIDER_GOOGLE,
      PROVIDER_DEFAULT: m.PROVIDER_DEFAULT ?? m.default?.PROVIDER_DEFAULT,
    } as { MapView: any; Marker: any; PROVIDER_GOOGLE?: any; PROVIDER_DEFAULT?: any };
  } catch (e) {
    console.warn('[MapScreen] react-native-maps not available', e);
    return null;
  }
})();

const isFiniteNum = (v: any) => typeof v === 'number' && isFinite(v);

const deg = (v: number, pos: 'NS' | 'EW') => {
  const hemi = v >= 0 ? (pos === 'NS' ? 'N' : 'E') : pos === 'NS' ? 'S' : 'W';
  return `${Math.abs(v).toFixed(4)}° ${hemi}`;
};

const PLACES: Place[] = [
  {
    id: 'lake_louise',
    title: 'Lake Louise',
    lat: 51.4169, lon: -116.2126,
    coordsText: `${deg(51.4169,'NS')}, ${deg(-116.2126,'EW')}`,
    description:
      'A glacier-fed lake in Banff National Park famous for its vivid turquoise water and the Victoria Glacier towering above the valley. In summer visitors paddle canoes across the mirror-calm surface and hike to Lake Agnes Tea House for panoramic views. In winter the lake transforms into a natural skating rink with ice sculptures, snowshoe trails and a magical alpine silence.',
    fact:
      'Named after Princess Louise Caroline Alberta. The color comes from “rock flour” particles carried by melting glaciers that refract sunlight.',
    imageKey: 'Tower_London',
  },
  {
    id: 'jasper',
    title: 'Jasper National Park',
    lat: 52.8734, lon: -118.0814,
    coordsText: `${deg(52.8734,'NS')}, ${deg(-118.0814,'EW')}`,
    description:
      'The largest national park in the Canadian Rockies with vast glaciers, deep canyons, hot springs and hundreds of kilometers of trails. Maligne Lake and Spirit Island are among Canada’s most photographed places. Wildlife such as elk, bighorn sheep and black bears roam freely. The Icefields Parkway links Jasper with Banff through one of the world’s most scenic mountain corridors.',
    fact:
      'Designated a Dark Sky Preserve: minimal light pollution, clear Milky Way views and frequent northern lights, with annual stargazing festivals.',
    imageKey: 'Stonehenge',
  },
  {
    id: 'waterton',
    title: 'Waterton Lakes National Park',
    lat: 49.0833, lon: -113.9167,
    coordsText: `${deg(49.0833,'NS')}, ${deg(-113.9167,'EW')}`,
    description:
      'Where the Rockies plunge into open prairie: dramatic peaks, lakes and wildflower meadows. The Prince of Wales Hotel overlooks Upper Waterton Lake. Trails like Crypt Lake and Red Rock Canyon reveal waterfalls, tunnels and crimson canyon walls.',
    fact:
      'Together with Glacier NP (USA), forms the Waterton–Glacier International Peace Park — the world’s first transboundary UNESCO World Heritage Site.',
    imageKey: 'Edinburgh_Castle',
  },
  {
    id: 'drumheller',
    title: 'Drumheller Badlands',
    lat: 51.4634, lon: -112.71,
    coordsText: `${deg(51.4634,'NS')}, ${deg(-112.71,'EW')}`,
    description:
      'Otherworldly coulees, banded hills and sandstone hoodoos carved by millions of years of erosion. Lookouts like Horseshoe and Horsethief Canyons open to a maze of ridges and ravines. Nearby Royal Tyrrell Museum displays spectacular dinosaurs unearthed in these valleys.',
    fact:
      'Over 35 dinosaur species discovered here. Town features a 26-meter T. rex you can climb for panoramic views.',
    imageKey: 'Lake_District_National_Park',
  },
  {
    id: 'writing',
    title: 'Writing-on-Stone Provincial Park',
    lat: 49.0728, lon: -111.6175,
    coordsText: `${deg(49.0728,'NS')}, ${deg(-111.6175,'EW')}`,
    description:
      'A labyrinth of hoodoos and rock walls along the Milk River with one of the densest concentrations of Indigenous rock art in North America. Hundreds of petroglyphs and pictographs record stories, battles and spiritual visions of the Blackfoot people.',
    fact:
      'Inscribed in 2019 as a UNESCO World Heritage Site for its outstanding cultural landscape and exceptionally preserved rock art.',
    imageKey: 'Giants_Causeway',
  },
  {
    id: 'athabasca',
    title: 'Athabasca Sand Dunes (Wood Buffalo area)',
    lat: 59.122, lon: -108.651,
    coordsText: `${deg(59.122,'NS')}, ${deg(-108.651,'EW')}`,
    description:
      'Remote northern dune fields up to 30 m high along shores and river systems feeding Lake Athabasca. Cream-colored sand waves meet boreal forest and wetlands — a striking ecosystem contrast. Reachable mainly by charter or long wilderness trips.',
    fact:
      'Among the world’s most northerly dune systems; home to several endemic plants adapted to shifting sands and extreme seasonal light.',
    imageKey: 'Snowdonia_National_Park',
  },
  {
    id: 'stampede',
    title: 'Calgary Stampede Grounds',
    lat: 51.037, lon: -114.054,
    coordsText: `${deg(51.037,'NS')}, ${deg(-114.054,'EW')}`,
    description:
      'Heart of Calgary’s 10-day celebration of western heritage with world-class rodeo, chuckwagon races, a sprawling Midway, concerts and agricultural showcases. Downtown skyline and the Saddledome frame nightly fireworks and grandstand shows.',
    fact:
      'Since 1912 billed as “The Greatest Outdoor Show on Earth,” drawing over a million visitors every July.',
    imageKey: 'West_End_Theatres',
  },
  {
    id: 'wem',
    title: 'West Edmonton Mall',
    lat: 53.5229, lon: -113.624,
    coordsText: `${deg(53.5229,'NS')}, ${deg(-113.624,'EW')}`,
    description:
      'One of the largest shopping/entertainment complexes in North America with 800+ stores and dozens of attractions: World Waterpark, Galaxyland, the Ice Palace rink and an indoor lake with a full-size pirate ship.',
    fact:
      'From 1981–2004 the world’s largest mall; today ~490,000 m² and tens of millions of annual visitors.',
    imageKey: 'Blackpool_Pleasure_Beach',
  },
  {
    id: 'tyrrell',
    title: 'Royal Tyrrell Museum (Drumheller)',
    lat: 51.482, lon: -112.7856,
    coordsText: `${deg(51.482,'NS')}, ${deg(-112.7856,'EW')}`,
    description:
      'World-renowned paleontology center set amid the Badlands. Galleries of complete dinosaur skeletons, hands-on labs and windows into fossil preparation. Outdoor interpretive trails wind through striped hills where many discoveries were made.',
    fact:
      'Holds 130,000+ fossil specimens, including Borealopelta — an armored dinosaur with preserved skin impressions and stomach contents (~110 million years old).',
    imageKey: 'Madame_Tussauds_London',
  },
];

const BOUNDS = (() => {
  const lats = PLACES.map(p => p.lat);
  const lons = PLACES.map(p => p.lon);
  return { minLat: Math.min(...lats), maxLat: Math.max(...lats), minLon: Math.min(...lons), maxLon: Math.max(...lons) };
})();
const regionFromBounds = (margin = 1.2): Region => {
  const latitude = (BOUNDS.maxLat + BOUNDS.minLat) / 2;
  const longitude = (BOUNDS.maxLon + BOUNDS.minLon) / 2;
  let latitudeDelta = (BOUNDS.maxLat - BOUNDS.minLat) * margin;
  let longitudeDelta = (BOUNDS.maxLon - BOUNDS.minLon) * margin;
  latitudeDelta = Math.max(0.01, Math.min(latitudeDelta, 30));
  longitudeDelta = Math.max(0.01, Math.min(longitudeDelta, 30));
  return { latitude, longitude, latitudeDelta, longitudeDelta };
};
const START_REGION: Region = regionFromBounds(1.25);

export default function MapScreen() {
  const { profile, updateProfile } = useProfile();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { width, height } = useWindowDimensions();
  const isSmall = width < 360 || height < 700;

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [draftPhoto, setDraftPhoto] = useState<string | null>(null);

  const [selected, setSelected] = useState<Place | null>(null);
  const cardY = useRef(new Animated.Value(120)).current;

  const mapRef = useRef<any>(null);
  const [hasLayout, setHasLayout] = useState(false);
  const [mapReady, setMapReady] = useState(false);

  const regionRef = useRef<Region>(START_REGION);
  const setRegionRef = (r: Region) => {
    regionRef.current = r;
  };

  const aEnter = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(aEnter, { toValue: 1, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [aEnter]);

  const showCard = (show: boolean) => {
    Animated.timing(cardY, { toValue: show ? 0 : 120, duration: 220, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  };

  const fitAll = () => {
    if (!mapRef.current) return;
    const coords: LatLng[] = PLACES
      .filter(p => isFiniteNum(p.lat) && isFiniteNum(p.lon))
      .map(p => ({ latitude: p.lat, longitude: p.lon }));
    if (!coords.length) return;
    try {
      mapRef.current.fitToCoordinates(coords, {
        edgePadding: { top: 40, right: 40, bottom: 140, left: 40 },
        animated: true,
      });
    } catch (e) {
      console.warn('[MapScreen] fitToCoordinates failed', e);
    }
  };

  useEffect(() => {
    if (!mapReady || !hasLayout) return;
    InteractionManager.runAfterInteractions(fitAll);
  }, [mapReady, hasLayout]);

  const providerProp =
    Platform.OS === 'android' && MapsModule?.PROVIDER_GOOGLE
      ? MapsModule.PROVIDER_GOOGLE
      : MapsModule?.PROVIDER_DEFAULT;

  const mapW = Math.min(362, width - 24);
  const mapH = Math.round(mapW * (isSmall ? 0.95 : 1.14));
  const headerTitleSize = isSmall ? 18 : 20;
  const helloSize = isSmall ? 15 : 16;

  const openDetail = (place: Place) => {
    navigation.navigate('RecommendedDetail', {
      id: place.id,
      title: place.title,
      coordsText: place.coordsText,
      lat: place.lat,
      lon: place.lon,
      description: place.description,
      fact: place.fact,
      imageKey: place.imageKey,
    });
  };

  const clamp = (min: number, v: number, max: number) => Math.max(min, Math.min(v, max));
  const zoomBy = (factor: number) => {
    const r = regionRef.current;
    const next: Region = {
      latitude: r.latitude,
      longitude: r.longitude,
      latitudeDelta: clamp(0.002, r.latitudeDelta * factor, 60),
      longitudeDelta: clamp(0.002, r.longitudeDelta * factor, 60),
    };
    try {
      mapRef.current?.animateToRegion(next, 160);
      setRegionRef(next);
    } catch {}
  };
  const zoomIn = () => zoomBy(0.6); 
  const zoomOut = () => zoomBy(1.4); 

  const openEdit = () => {
    setDraftName(profile.name || '');
    setDraftPhoto(profile.photoUri || null);
    setIsEditOpen(true);
  };

  const saveEdit = async () => {
    await updateProfile({ name: draftName.trim(), photoUri: draftPhoto });
    setIsEditOpen(false);
  };

  return (
    <View style={styles.bg}>
      <Animated.View style={{ opacity: aEnter, transform: [{ translateY: aEnter.interpolate({ inputRange: [0,1], outputRange: [12,0] }) }] }}>
        <View style={[styles.headerWrap, { paddingTop: insets.top + (Platform.OS === 'android' ? 6 : 2) }]}>
          <View style={styles.headerBar}>
            <Image source={IMAGE_ONB} style={styles.headerOnb} resizeMode="contain" />
            <Text style={[styles.headerTitle, { fontSize: headerTitleSize }]}>Interactive map</Text>
            <View style={{ width: 70 }} />
          </View>
        </View>
      </Animated.View>

      <Animated.View style={{ opacity: aEnter, transform: [{ translateY: aEnter.interpolate({ inputRange: [0,1], outputRange: [14,0] }) }] }}>
        <View style={styles.greetingCard}>
          {profile.photoUri ? <Image source={{ uri: profile.photoUri }} style={styles.avatar} resizeMode="cover" /> : <View style={[styles.avatar, { backgroundColor: '#1A1B1E' }]} />}
          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={[styles.hello, { fontSize: helloSize }]}>Hello, <Text style={styles.helloName}>{profile.name || 'Traveler'}</Text></Text>
          </View>
          <Pressable style={styles.editBtn} onPress={openEdit}>
            <Text style={styles.editIcon}>✎</Text>
          </Pressable>
        </View>
      </Animated.View>

      <View style={styles.separator} />

      <View style={styles.mapBoxOuter}>
        <View style={[styles.mapBox, { width: mapW, height: mapH }]} onLayout={(e: LayoutChangeEvent) => { if (!hasLayout) setHasLayout(true); }}>
          {MapsModule?.MapView ? (
            <>
              <MapsModule.MapView
                ref={mapRef}
                style={styles.map}
                provider={providerProp}
                mapType="standard"
                initialRegion={START_REGION}
                onMapReady={() => { setMapReady(true); }}
                onRegionChangeComplete={(r: Region) => setRegionRef(r)}
                minZoomLevel={2}
                maxZoomLevel={20}
                zoomEnabled
                scrollEnabled
                rotateEnabled
                pitchEnabled
                {...(Platform.OS === 'android' ? { zoomControlEnabled: true, enableLatestRenderer: true } : {})}
                showsUserLocation={false}
                showsMyLocationButton={false}
                toolbarEnabled={false}
                moveOnMarkerPress={false}
                onPress={() => {
                  if (selected) { setSelected(null); showCard(false); }
                }}
              >
                {MapsModule.Marker ? PLACES.map(place => (
                  <MapsModule.Marker
                    key={place.id}
                    coordinate={{ latitude: place.lat, longitude: place.lon }}
                    title={place.title}
                    description={place.coordsText}
                    onPress={() => {
                      setSelected(place);
                      showCard(true);
                      try {
                        const base = regionRef.current;
                        const next: Region = {
                          latitude: place.lat,
                          longitude: place.lon,
                          latitudeDelta: Math.max(base.latitudeDelta * 0.5, 0.01),
                          longitudeDelta: Math.max(base.longitudeDelta * 0.5, 0.01),
                        };
                        mapRef.current?.animateToRegion(next, 260);
                        setRegionRef(next);
                      } catch {}
                    }}
                  />
                )) : null}
              </MapsModule.MapView>

              <View style={styles.zoomButtons}>
                <Pressable style={[styles.zoomBtn, styles.zoomBtnTop]} onPress={zoomIn}>
                  <Text style={styles.zoomTxt}>＋</Text>
                </Pressable>

                <Pressable style={styles.zoomBtn} onPress={zoomOut}>
                  <Text style={styles.zoomTxt}>－</Text>
                </Pressable>

                <Pressable style={[styles.zoomBtn, styles.resetBtn]} onPress={() => { setSelected(null); showCard(false); fitAll(); }}>
                  <Text style={styles.resetTxt}>RESET</Text>
                </Pressable>
              </View>

              <Animated.View style={[styles.bottomCardWrap, { transform: [{ translateY: cardY }] }]}>
                {selected ? (
                  <View style={styles.bottomCard}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.placeTitle}>{selected.title}</Text>
                      <Text style={styles.coords}>📍 {selected.coordsText}</Text>
                    </View>
                    <Pressable style={[styles.actionBtn, { marginRight: 8 }]} onPress={() => openDetail(selected)}>
                      <Text style={styles.actionBtnTxt}>Details</Text>
                    </Pressable>
                    <Pressable style={[styles.actionBtn, styles.ghost]} onPress={() => { setSelected(null); showCard(false); }}>
                      <Text style={[styles.actionBtnTxt, { color: GOLD }]}>Close</Text>
                    </Pressable>
                  </View>
                ) : null}
              </Animated.View>
            </>
          ) : (
            <View style={styles.mapFallback}>
              <Text style={styles.mapFallbackText}>Map module is not available.</Text>
              <Text style={styles.mapFallbackText}>Check react-native-maps install/link.</Text>
            </View>
          )}
        </View>
      </View>

      <View style={{ height: insets.bottom + 12 }} />

      <Modal transparent visible={isEditOpen} animationType="fade" onRequestClose={() => setIsEditOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Edit profile</Text>
            <Pressable
              onPress={async () => {
                const options: ImageLibraryOptions = { mediaType: 'photo', selectionLimit: 1, quality: 1 };
                const res = await launchImageLibrary(options);
                if (res.didCancel) return;
                const asset: Asset | undefined = res.assets?.[0];
                const uri = asset?.uri ?? null;
                if (uri) setDraftPhoto(uri);
              }}
              style={styles.modalPhotoBox}
            >
              {draftPhoto ? <Image source={{ uri: draftPhoto }} style={styles.modalPhoto} resizeMode="cover" /> : <View style={[styles.modalPhoto, { backgroundColor: '#0E0F12' }]} />}
              <View style={styles.modalPhotoOverlay}><Text style={styles.modalPhotoText}>Change photo</Text></View>
            </Pressable>
            <View style={styles.modalInputWrap}>
              <TextInput value={draftName} onChangeText={setDraftName} placeholder="Name" placeholderTextColor="#8C8F93" style={styles.modalInput} returnKeyType="done" />
            </View>
            <View style={styles.modalActions}>
              <Pressable style={styles.modalBtnGhost} onPress={() => setIsEditOpen(false)}><Text style={styles.modalBtnGhostText}>Cancel</Text></Pressable>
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
    minHeight: 90, marginHorizontal: 12, marginBottom: 12, borderRadius: R,
    backgroundColor: GOLD, flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 10, gap: 10,
  },
  headerOnb: { width: 70, height: 70, borderRadius: 12 },
  headerTitle: { flex: 1, textAlign: 'center', color: '#fff', fontWeight: '800', fontSize: 20 },

  greetingCard: {
    backgroundColor: '#121212', borderRadius: R, padding: 12, flexDirection: 'row',
    alignItems: 'center', marginHorizontal: 12, marginBottom: 8,
    shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 6, shadowOffset: { width: 0, height: 3 }, elevation: 3,
  },
  avatar: { width: 54, height: 54, borderRadius: 8 },
  hello: { color: '#fff', fontSize: 16, fontWeight: '700' },
  helloName: { color: GOLD, fontWeight: '800' },
  editBtn: { width: 32, height: 28, borderRadius: 8, backgroundColor: GOLD, alignItems: 'center', justifyContent: 'center' },
  editIcon: { color: '#000', fontWeight: '800' },

  separator: { height: 3, backgroundColor: GOLD, borderRadius: 2, marginHorizontal: 12, marginBottom: 12 },

  mapBoxOuter: { alignItems: 'center' },
  mapBox: { borderRadius: 12, overflow: 'hidden', borderWidth: 2, borderColor: GOLD, backgroundColor: '#0E0F12' },
  map: { width: '100%', height: '100%' },

  mapFallback: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12, backgroundColor: '#0E0F12' },
  mapFallbackText: { color: '#8C8F93', textAlign: 'center', marginVertical: 2, fontSize: 12 },

  zoomButtons: { position: 'absolute', right: 10, top: 10, alignItems: 'stretch' },
  zoomBtn: {
    width: 44, height: 44, borderRadius: 12, backgroundColor: GOLD,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 }, elevation: 3,
  },
  zoomBtnTop: { marginBottom: 8 },
  resetBtn: { marginTop: 8, height: 32, borderRadius: 10, width: 64, alignSelf: 'center' },
  zoomTxt: { color: '#000', fontSize: 22, fontWeight: '900', lineHeight: 22 },
  resetTxt: { color: '#000', fontSize: 12, fontWeight: '900', lineHeight: 12, textAlign: 'center' },

  bottomCardWrap: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: 10 },
  bottomCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#171717',
    borderRadius: 12, padding: 12, borderWidth: 1, borderColor: GOLD, gap: 8,
  },
  placeTitle: { color: '#fff', fontWeight: '900', fontSize: 16 },
  coords: { color: '#BFC4CA', marginTop: 2, fontSize: 12 },

  actionBtn: {
    height: 40, paddingHorizontal: 14, borderRadius: 10,
    backgroundColor: GOLD, alignItems: 'center', justifyContent: 'center',
  },
  ghost: { backgroundColor: 'transparent', borderWidth: 1, borderColor: GOLD },
  actionBtnTxt: { color: '#000', fontWeight: '900' },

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