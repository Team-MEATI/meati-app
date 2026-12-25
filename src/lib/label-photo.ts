import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { Alert } from 'react-native';

import { scanSession } from './scan';

/** 사진 안에서 라벨이 있는 영역. 사진 크기에 대한 비율(0~1) */
export type CropRect = { left: number; top: number; right: number; bottom: number };

/**
 * 갤러리에서 라벨 사진을 고르고 자르기 화면(MT-02 Gallery Crop)으로 간다. 카메라와 스캔 실패 화면에서 같이 쓴다.
 * 시스템 사진 선택기는 고른 사진만 앱에 넘겨줘서 사진첩 권한을 따로 묻지 않아도 된다.
 */
export async function pickLabelPhoto(): Promise<void> {
  try {
    const picked = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });
    if (picked.canceled || !picked.assets[0]) return;
    scanSession.setPicked(picked.assets[0].uri);
    router.push('/scan-crop');
  } catch (e) {
    console.warn('[scan] pickLabelPhoto failed', e);
    Alert.alert("Couldn't open your photos", 'Please try again.');
  }
}

/** 고른 영역만 잘라 새 파일로 만든다 */
export async function cropPhoto(uri: string, rect: CropRect): Promise<string> {
  // 먼저 한 번 렌더링해서 회전 정보(EXIF)가 적용된 실제 크기를 얻는다. 화면에 보이는 방향과 같다
  const upright = await ImageManipulator.manipulate(uri).renderAsync();
  const originX = Math.round(rect.left * upright.width);
  const originY = Math.round(rect.top * upright.height);
  const cropped = await ImageManipulator.manipulate(upright)
    .crop({
      originX,
      originY,
      width: Math.max(1, Math.min(upright.width - originX, Math.round((rect.right - rect.left) * upright.width))),
      height: Math.max(1, Math.min(upright.height - originY, Math.round((rect.bottom - rect.top) * upright.height))),
    })
    .renderAsync();
  const saved = await cropped.saveAsync({ format: SaveFormat.JPEG, compress: 0.8 });
  return saved.uri;
}
