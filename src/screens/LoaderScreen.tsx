import React, { useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Image,
  Animated,
  Easing,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { WebView } from 'react-native-webview';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';

const IMG_TOP = require('../assets/image_onb.png');
const IMG_BOTTOM = require('../assets/imaga_kjl.png');

type Props = NativeStackScreenProps<RootStackParamList, 'Loader'>;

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
 @keyframes r1{from{stroke-dashoffset:-376.2371;transform:rotate(-.25turn)}
 23%{stroke-dashoffset:-94.2477;transform:rotate(1turn)}
 46%,50%{stroke-dashoffset:-376.2371;transform:rotate(2.25turn)}
 73%{stroke-dashoffset:-94.2477;transform:rotate(3.5turn)}
 96%,to{stroke-dashoffset:-376.2371;transform:rotate(4.75turn)}}
 @keyframes r2{from{stroke-dashoffset:-329.2074;transform:rotate(-.25turn)}
 23%{stroke-dashoffset:-82.4668;transform:rotate(1turn)}
 46%,50%{stroke-dashoffset:-329.2074;transform:rotate(2.25turn)}
 73%{stroke-dashoffset:-82.4668;transform:rotate(3.5turn)}
 96%,to{stroke-dashoffset:-329.2074;transform:rotate(4.75turn)}}
 @keyframes r3{from{stroke-dashoffset:-288.4484;transform:rotate(-.25turn)}
 23%{stroke-dashoffset:-72.2566;transform:rotate(1turn)}
 46%,50%{stroke-dashoffset:-288.4484;transform:rotate(2.25turn)}
 73%{stroke-dashoffset:-72.2566;transform:rotate(3.5turn)}
 96%,to{stroke-dashoffset:-288.4484;transform:rotate(4.75turn)}}
 @keyframes r4{from{stroke-dashoffset:-253.9600;transform:rotate(-.25turn)}
 23%{stroke-dashoffset:-63.6172;transform:rotate(1turn)}
 46%,50%{stroke-dashoffset:-253.9600;transform:rotate(2.25turn)}
 73%{stroke-dashoffset:-63.6172;transform:rotate(3.5turn)}
 96%,to{stroke-dashoffset:-253.9600;transform:rotate(4.75turn)}}
 @keyframes r5{from{stroke-dashoffset:-225.7422;transform:rotate(-.25turn)}
 23%{stroke-dashoffset:-56.5486;transform:rotate(1turn)}
 46%,50%{stroke-dashoffset:-225.7422;transform:rotate(2.25turn)}
 73%{stroke-dashoffset:-56.5486;transform:rotate(3.5turn)}
 96%,to{stroke-dashoffset:-225.7422;transform:rotate(4.75turn)}}
 @keyframes r6{from{stroke-dashoffset:-203.7951;transform:rotate(-.25turn)}
 23%{stroke-dashoffset:-51.0508;transform:rotate(1turn)}
 46%,50%{stroke-dashoffset:-203.7951;transform:rotate(2.25turn)}
 73%{stroke-dashoffset:-51.0508;transform:rotate(3.5turn)}
 96%,to{stroke-dashoffset:-203.7951;transform:rotate(4.75turn)}}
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

export default function LoaderScreen({ navigation }: Props) {
  const aTop = useRef(new Animated.Value(0)).current;
  const { width, height } = useWindowDimensions();
  const isSmall = width < 360 || height < 700;

  const topW = isSmall ? 300 : 400;
  const topH = isSmall ? 270 : 380;
  const topMargin = (Platform.OS === 'android' ? 36 : 24) + (isSmall ? 8 : 20);

  const bottomW = isSmall ? 270 : 318;
  const bottomH = isSmall ? 360 : 440;

  const loaderSize = isSmall ? 80 : 100;
  const loaderBottom = isSmall ? 32 : 40;

  useEffect(() => {
    aTop.setValue(0);
    Animated.timing(aTop, {
      toValue: 1,
      duration: 650,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [aTop]);

  //useEffect(() => {
  //  const t = setTimeout(() => navigation.replace('Onboarding'), 5000);
  //  return () => clearTimeout(t);
  //}, [navigation]);

  return (
    <View style={styles.bg}>
      <Animated.View
        style={{
          width: '100%',
          alignItems: 'center',
          marginTop: topMargin,
          opacity: aTop,
          transform: [
            { translateY: aTop.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) },
            { scale: aTop.interpolate({ inputRange: [0, 1], outputRange: [0.95, 1] }) },
          ],
        }}
      >
        <Image source={IMG_TOP} style={{ width: topW, height: topH }} resizeMode="contain" />
      </Animated.View>

      <View style={styles.bottomContainer}>
        <Image source={IMG_BOTTOM} style={{ width: bottomW, height: bottomH }} resizeMode="contain" />
        <View
          style={{
            position: 'absolute',
            bottom: loaderBottom,
            alignSelf: 'center',
            width: loaderSize,
            height: loaderSize,
            borderRadius: loaderSize / 2,
            overflow: 'hidden',
          }}
          pointerEvents="none"
        >
          <WebView
            originWhitelist={['*']}
            source={{ html: LOADER_HTML }}
            style={{ width: '100%', height: '100%', backgroundColor: 'transparent' }}
            scrollEnabled={false}
            javaScriptEnabled
            automaticallyAdjustContentInsets={false}
            androidHardwareAccelerationDisabled={false}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bg: {
    flex: 1,
    backgroundColor: '#000000',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bottomContainer: {
    width: '100%',
    alignItems: 'center',
    marginBottom: Platform.OS === 'android' ? 24 : 16,
  },
});
