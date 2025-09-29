import React, { useEffect, useMemo, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Platform,
  Image,
  ScrollView,
  Pressable,
  Modal,
  TextInput,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import {
  launchImageLibrary,
  type ImageLibraryOptions,
  type Asset,
} from 'react-native-image-picker';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { COLORS } from '../theme';
import { useProfile } from '../context/ProfileContext';

export const IMG = {
  Tower_London: require('../assets/Tower_London.png'),
  Stonehenge: require('../assets/Stonehenge.png'),
  Edinburgh_Castle: require('../assets/Edinburgh_Castle.png'),
  Lake_District_National_Park: require('../assets/Lake_District_National_Park.png'),
  Giants_Causeway: require('../assets/Giants_Causeway.png'),
  Snowdonia_National_Park: require('../assets/Snowdonia_National_Park.png'),
  West_End_Theatres: require('../assets/West_End_Theatres.png'),
  Blackpool_Pleasure_Beach: require('../assets/Blackpool_Pleasure_Beach.png'),
  Madame_Tussauds_London: require('../assets/Madame_Tussauds_London.png'),
  AvatarPh: { uri: 'https://via.placeholder.com/108x108?text=+' },
};

export type ImageKey = keyof typeof IMG;

export const resolveImage = (key: ImageKey) => {
  return IMG[key];
};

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
  imageKey: ImageKey;
};

type Category = 'nature' | 'unique' | 'culture';

const NATURE: Place[] = [
  {
    id: 'lake_louise',
    title: 'Lake Louise',
    coordsText: '51.4169° N, 116.2126° W',
    lat: 51.4169, lon: -116.2126,
    description:
      'A majestic turquoise lake located in the heart of Banff National Park. It is surrounded by glaciers and mountain peaks, creating one of the most famous panoramas in the world. In summer, canoeing is popular here, and in winter, ice skating on the frozen surface.',
    fact: ' The lake gets its amazing turquoise water from minerals from glaciers that reflect sunlight. The color changes from emerald green to pale blue depending on the season.',
    imageKey: 'Tower_London',
  },
  {
    id: 'jasper',
    title: 'Jasper National Park',
    coordsText: '52.8734° N, 118.0814° W',
    lat: 52.8734, lon: -118.0814,
    description:
      'The largest national park in the Canadian Rockies. There are glaciers, canyons, hot springs, wild forests and hundreds of kilometers of hiking trails. It is an ideal place for wildlife lovers.',
    fact: 'Jasper is an official "Dark Sky Preserve". Thanks to the lack of light pollution, you can see the Milky Way, the northern lights and even distant galaxies with the naked eye.',
    imageKey: 'Stonehenge',
  },
  {
    id: 'waterton',
    title: 'Waterton Lakes National\nPark',
    coordsText: '49.0833° N, 113.9167° W',
    lat: 49.0833, lon: -113.9167,
    description:
      'A magical place where the Rocky Mountains meet the endless prairies. The park has numerous lakes, waterfalls and scenic trails. It is a paradise for photographers and nature lovers.',
    fact: 'Together with Glacier NP (USA) forms the first UNESCO International Peace Park.',
    imageKey: 'Edinburgh_Castle',
  },
];

const UNIQUE: Place[] = [
  {
    id: 'drumheller',
    title: 'Drumheller Badlands',
    coordsText: '51.4634° N, 112.7100° W',
    lat: 51.4634, lon: -112.71,
    description: 'An arid region with canyons and bizarrely shaped rocks. Its landscapes resemble those of Mars. Here you can see Hoodoos - tall rock columns formed by millennia of erosion.',
    fact: 'Over 35 species of dinosaurs have been found in Drumheller. This place is often called the "dinosaur capital of the world',
    imageKey: 'Lake_District_National_Park',
  },
  {
    id: 'writing',
    title: 'Writing-on-Stone Provincial Park',
    coordsText: '49.0728° N, 111.6175° W',
    lat: 49.0728, lon: -111.6175,
    description: 'Rock formations and canyons create a unique landscape. Over 50 sites with petroglyphs and indigenous pictograms, thousands of years old, have been preserved here.',
    fact: 'This is the largest collection of ancient rock paintings in North America. Native tribes considered this region sacred.',
    imageKey: 'Giants_Causeway',
  },
  {
    id: 'athabasca',
    title: 'Athabasca Sand Dunes (Wood Buffalo area)',
    coordsText: '59.1220° N, 108.6510° W',
    lat: 58.6728, lon: -111.4003,
    description: 'An unusual landscape in northern Alberta - sand dunes up to 30 meters high, stretching for kilometers among forests and swamps.',
    fact: 'These are some of the northernmost sand dunes on the planet. Rare plant species grow here, which are no longer found anywhere else in the world.',
    imageKey: 'Snowdonia_National_Park',
  },
];

const CULTURE: Place[] = [
  {
    id: 'stampede',
    title: 'Calgary Stampede Grounds',
    coordsText: '51.0370° N, 114.0540° W',
    lat: 51.037, lon: -114.054,
    description: 'The venue for the most famous rodeo festival in the world. Over a million people come here every summer to watch competitions, parades, and concerts.',
    fact: 'The festival is known as “The Greatest Outdoor Show on Earth.” It has been around since 1912 and has become a symbol of Canada’s cowboy culture.',
    imageKey: 'West_End_Theatres',
  },
  {
    id: 'wem',
    title: 'West Edmonton Mall',
    coordsText: '53.5229° N, 113.6240° W',
    lat: 53.5229, lon: -113.624,
    description: 'A giant shopping and entertainment center with hundreds of stores, a water park, an oceanarium, an ice rink, and a hotel. It’s a city in miniature.',
    fact: 'This mall used to be the largest in the world. It even has a full-size pirate ship in an artificial lake.',
    imageKey: 'Blackpool_Pleasure_Beach',
  },
  {
    id: 'tyrrell',
    title: 'Royal Tyrrell Museum (Drumheller)',
    coordsText: '51.4820° N, 112.7856° W',
    lat: 51.482, lon: -112.7856,
    description: 'One of the world’s best paleontology museums, dedicated to the age of dinosaurs. Featuring complete skeletons and interactive exhibits.',
    fact: 'The museum’s collection includes over 130,000 fossil specimens, including a unique, almost completely preserved 110-million-year-old ankylosaurus shell.',
    imageKey: 'Madame_Tussauds_London',
  },
];

const CAT_LABEL: Record<Category, string> = {
  nature: '🏔 Nature and National\nParks',
  unique: '🌄 Unique Landscapes',
  culture: '🎉 Culture and events',
};

const LOADER_HTML = `
<!doctype html><html><head>
<meta name="viewport" content="width=device-width, initial-scale=1.0"/>
<style>
 html,body{margin:0;padding:0;background:transparent;overflow:hidden}
 .wrap{width:100vw;height:100vh;display:flex;align-items:center;justify-content:center}
 .pl{width:100px;height:100px}
 .pl circle{transform-box:fill-box;transform-origin:50% 50%;fill:none;stroke-linecap:round}
 .r1{animation:r1 4s 0s ease-in-out infinite;stroke:#FF3B30;stroke-width:10;stroke-dasharray:376.2371}
 .r2{animation:r2 4s .04s ease-in-out infinite;stroke:#FF6A00;stroke-width:9;stroke-dasharray:329.2074}
 .r3{animation:r3 4s .08s ease-in-out infinite;stroke:#FF9500;stroke-width:8;stroke-dasharray:288.4484}
 .r4{animation:r4 4s .12s ease-in-out infinite;stroke:#FFC700;stroke-width:7;stroke-dasharray:253.9600}
 .r5{animation:r5 4s .16s ease-in-out infinite;stroke:#FFD60A;stroke-width:6;stroke-dasharray:225.7422}
 .r6{animation:r6 4s .20s ease-in-out infinite;stroke:#FFF04D;stroke-width:5;stroke-dasharray:203.7951}
 @keyframes r1{from{stroke-dashoffset:-376.2371;transform:rotate(-.25turn)}23%{stroke-dashoffset:-94.2477;transform:rotate(1turn)}46%,50%{stroke-dashoffset:-376.2371;transform:rotate(2.25turn)}73%{stroke-dashoffset:-94.2477;transform:rotate(3.5turn)}96%,to{stroke-dashoffset:-376.2371;transform:rotate(4.75turn)}}
 @keyframes r2{from{stroke-dashoffset:-329.2074;transform:rotate(-.25turn)}23%{stroke-dashoffset:-82.4668;transform:rotate(1turn)}46%,50%{stroke-dashoffset:-329.2074;transform:rotate(2.25turn)}73%{stroke-dashoffset:-82.4668;transform:rotate(3.5turn)}96%,to{stroke-dashoffset:-329.2074;transform:rotate(4.75turn)}}
 @keyframes r3{from{stroke-dashoffset:-288.4484;transform:rotate(-.25turn)}23%{stroke-dashoffset:-72.2566;transform:rotate(1turn)}46%,50%{stroke-dashoffset:-288.4484;transform:rotate(2.25turn)}73%{stroke-dashoffset:-72.2566;transform:rotate(3.5turn)}96%,to{stroke-dashoffset:-288.4484;transform:rotate(4.75turn)}}
 @keyframes r4{from{stroke-dashoffset:-253.9600;transform:rotate(-.25turn)}23%{stroke-dashoffset:-63.6172;transform:rotate(1turn)}46%,50%{stroke-dashoffset:-253.9600;transform:rotate(2.25turn)}73%{stroke-dashoffset:-63.6172;transform:rotate(3.5turn)}96%,to{stroke-dashoffset:-253.9600;transform:rotate(4.75turn)}}
 @keyframes r5{from{stroke-dashoffset:-225.7422;transform:rotate(-.25turn)}23%{stroke-dashoffset:-56.5486;transform:rotate(1turn)}46%,50%{stroke-dashoffset:-225.7422;transform:rotate(2.25turn)}73%{stroke-dashoffset:-56.5486;transform:rotate(3.5turn)}96%,to{stroke-dashoffset:-225.7422;transform:rotate(4.75turn)}}
 @keyframes r6{from{stroke-dashoffset:-203.7951;transform:rotate(-.25turn)}23%{stroke-dashoffset:-51.0508;transform:rotate(1turn)}46%,50%{stroke-dashoffset:-203.7951;transform:rotate(2.25turn)}73%{stroke-dashoffset:-51.0508;transform:rotate(3.5turn)}96%,to{stroke-dashoffset:-203.7951;transform:rotate(4.75turn)}}
</style></head>
<body><div class="wrap">
<svg class="pl" viewBox="0 0 128 128" aria-label="loading">
  <circle class="r1" cx="64" cy="64" r="60"></circle>
  <circle class="r2" cx="64" cy="64" r="52.4"></circle>
  <circle class="r3" cx="64" cy="64" r="45.9"></circle>
  <circle class="r4" cx="64" cy="64" r="40.4"></circle>
  <circle class="r5" cx="64" cy="64" r="36.0"></circle>
  <circle class="r6" cx="64" cy="64" r="32.5"></circle>
</svg>
</div></body></html>
`;

export default function RecommendedScreen() {
  const { profile, updateProfile } = useProfile();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  useFocusEffect(
    useCallback(() => {
      setMode('pick');
      setCat(null);
      setDetail(null);
    }, [])
  );

  const [cat, setCat] = useState<Category | null>(null);
  const [mode, setMode] = useState<'pick' | 'loading' | 'list'>('pick');
  const [detail, setDetail] = useState<Place | null>(null);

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

  const places: Place[] = useMemo(() => {
    if (cat === 'nature') return NATURE;
    if (cat === 'unique') return UNIQUE;
    if (cat === 'culture') return CULTURE;
    return [];
  }, [cat]);

  const onChoose = () => {
    setMode('loading');
    setTimeout(() => setMode('list'), 3000);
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

  const goDetail = (pl: Place) => {
    setDetail(pl);
    navigation.navigate('RecommendedDetail', {
      id: pl.id,
      title: pl.title,
      coordsText: pl.coordsText,
      lat: pl.lat,
      lon: pl.lon,
      description: pl.description,
      fact: pl.fact,
      image: resolveImage(pl.imageKey), 
    });
  };

  return (
    <View style={styles.bg}>
      <View style={[styles.headerWrap, { paddingTop: insets.top + (Platform.OS === 'android' ? 6 : 2) }]}>
        <View style={styles.headerBar}>
          <Image source={IMAGE_ONB} style={styles.headerOnb} resizeMode="contain" />
          <Text style={styles.headerTitle}>Recommended places</Text>
          <View style={{ width: 70 }} />
        </View>
      </View>

      {mode === 'loading' ? (
        <View style={[styles.loaderOnly, { paddingBottom: insets.bottom + 16 }]}>
          <WebView
            originWhitelist={['*']}
            source={{ html: LOADER_HTML }}
            style={{ width: 100, height: 100, backgroundColor: 'transparent' }}
            scrollEnabled={false}
          />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: insets.bottom + 16 }}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.greetingCard}>
            <Image
              source={profile.photoUri ? { uri: profile.photoUri } : IMG.AvatarPh}
              style={styles.avatar}
              resizeMode="cover"
            />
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

          {mode === 'pick' ? (
            <View style={styles.pickCard}>
              <Text style={styles.pickTitle}>Choose a category:</Text>

              <Pressable style={styles.catRow} onPress={() => setCat('nature')}>
                <View style={[styles.catCircle, cat === 'nature' && styles.catCircleActive]} />
                <Text style={styles.catLabel}>{CAT_LABEL.nature}</Text>
              </Pressable>

              <Pressable style={styles.catRow} onPress={() => setCat('unique')}>
                <View style={[styles.catCircle, cat === 'unique' && styles.catCircleActive]} />
                <Text style={styles.catLabel}>{CAT_LABEL.unique}</Text>
              </Pressable>

              <Pressable style={styles.catRow} onPress={() => setCat('culture')}>
                <View style={[styles.catCircle, cat === 'culture' && styles.catCircleActive]} />
                <Text style={styles.catLabel}>{CAT_LABEL.culture}</Text>
              </Pressable>

              {cat ? (
                <Pressable style={styles.chooseBtn} onPress={onChoose}>
                  <Text style={styles.chooseText}>Choose</Text>
                </Pressable>
              ) : null}
            </View>
          ) : (
            <>
              <Text style={styles.listHeader}>{CAT_LABEL[cat as Category]}</Text>

              {places.map((pl) => (
                <View key={pl.id} style={styles.placeCard}>
                  <Image source={resolveImage(pl.imageKey)} style={styles.placeImage} resizeMode="cover" />
                  <View style={styles.placeBody}>
                    <Text style={styles.placeTitle}>{pl.title}</Text>
                    <Text style={styles.coords}>📍 {pl.coordsText}</Text>
                    <View style={styles.actionsRow}>
                      <Pressable style={styles.moreBtn} onPress={() => goDetail(pl)}>
                        <Text style={styles.moreTxt}>More</Text>
                      </Pressable>
                    </View>
                  </View>
                </View>
              ))}
            </>
          )}
        </ScrollView>
      )}

      <Modal transparent visible={editOpen} animationType="fade" onRequestClose={() => setEditOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Edit profile</Text>

            <Pressable onPress={pickPhoto} style={styles.modalPhotoBox}>
              <Image
                source={draftPhoto ? { uri: draftPhoto } : IMG.AvatarPh}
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
    borderRadius: RADIUS,
    backgroundColor: GOLD,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    gap: 10,
  },
  headerOnb: { width: 70, height: 70, borderRadius: 12 },
  headerTitle: { flex: 1, textAlign: 'center', color: '#fff', fontWeight: '800', fontSize: 20 },

  loaderOnly: { flex: 1, alignItems: 'center', justifyContent: 'center' },

  greetingCard: {
    backgroundColor: '#121212',
    borderRadius: RADIUS,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 12,
    marginBottom: 8,
  },
  avatar: { width: 54, height: 54, borderRadius: 8, backgroundColor: '#1A1B1E' },
  hello: { color: '#fff', fontSize: 16, fontWeight: '700' },
  helloName: { color: GOLD, fontWeight: '800' },
  date: { color: '#fff', opacity: 0.8, marginTop: 2, fontSize: 12 },
  editBtn: { width: 32, height: 28, borderRadius: 8, backgroundColor: GOLD, alignItems: 'center', justifyContent: 'center' },
  editIcon: { color: '#000', fontWeight: '800' },

  separator: {
    height: 3,
    backgroundColor: GOLD,
    borderRadius: 2,
    marginHorizontal: 12,
    marginBottom: 12,
  },

  pickCard: { backgroundColor: '#1A1B1E', borderRadius: RADIUS, padding: 16, marginHorizontal: 12 },
  pickTitle: { textAlign: 'center', color: '#fff', fontWeight: '900', fontSize: 24, marginBottom: 14 },
  catRow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 10 },
  catCircle: { width: 50, height: 50, borderRadius: 25, borderWidth: 3, borderColor: '#fff', backgroundColor: 'transparent' },
  catCircleActive: { backgroundColor: GOLD, borderColor: GOLD },
  catLabel: { color: '#fff', fontSize: 22, fontWeight: '700' },
  chooseBtn: { alignSelf: 'center', marginTop: 16, backgroundColor: GOLD, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
  chooseText: { color: '#fff', fontWeight: '800', fontSize: 22 },

  listHeader: { textAlign: 'center', color: '#fff', fontWeight: '900', fontSize: 20, marginBottom: 10 },
  placeCard: {
    backgroundColor: '#1A1B1E',
    borderRadius: RADIUS,
    marginBottom: 14,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: GOLD,
  },
  placeImage: { width: '100%', height: 180, backgroundColor: '#0E0F12' },
  placeBody: { padding: 12 },
  placeTitle: { color: '#fff', fontWeight: '800', fontSize: 18 },
  coords: { color: '#BFC4CA', marginTop: 4 },
  actionsRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  moreBtn: {
    flex: 1,
    backgroundColor: '#000',
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: GOLD,
  },
  moreTxt: { color: '#fff', fontWeight: '800' },

  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center', padding: 20 },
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