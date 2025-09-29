
import type { ImageSourcePropType } from 'react-native';
import type { ImageKey } from '../assets/images';

export type PlaceNavParams = {
  id: string;
  title: string;
  coordsText: string;
  lat: number;
  lon: number;
  description: string;
  fact: string;

  imageKey?: ImageKey | string | null;

  image?: ImageSourcePropType;
};

export type RootStackParamList = {
  Loader: undefined;
  Onboarding: undefined;
  MainTabs: undefined;
  RecommendedDetail: PlaceNavParams;
};

export type MainTabsParamList = {
  Home: undefined;
  Recommended: undefined;
  Saved: undefined;
  Map: undefined;
  About: undefined;
};
