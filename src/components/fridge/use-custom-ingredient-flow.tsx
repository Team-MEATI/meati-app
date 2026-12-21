import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Platform } from 'react-native';

import { fridge, makeCustomId, type FridgeItem } from '@/lib/fridge-store';

import { AddIngredientSheet } from './add-ingredient-sheet';
import { AddedModal } from './fridge-dialog';

/** 고른 재료 이름으로 레시피 탭을 연다 */
export function openRecipes(names: string[]) {
  // TODO: RC-00 레시피 목록(재료로 거르기) 구현 시 이 값을 받아 쓴다. 목록 API(GET /recipes)는 아직 없음
  router.navigate({ pathname: '/recipe', params: { ingredients: names.join(',') } });
}

/**
 * 직접 추가 흐름: FR-06 Custom Sheet → Add to My Fridge → FR-07 Added Modal
 * My Fridge(+ 버튼)와 검색 결과 없음(FR-05) 두 곳에서 같이 쓴다.
 */
export function useCustomIngredientFlow({ onAddMore }: { onAddMore: () => void }) {
  const [sheet, setSheet] = useState({ open: false, name: '', seq: 0 });
  const [added, setAdded] = useState<FridgeItem | null>(null);
  const pending = useRef<FridgeItem | null>(null);

  const open = (name = '') => setSheet((s) => ({ open: true, name, seq: s.seq + 1 }));
  const close = () => setSheet((s) => ({ ...s, open: false }));

  const element = (
    <>
      <AddIngredientSheet
        // 열 때마다 입력값을 새로 시작한다
        key={sheet.seq}
        visible={sheet.open}
        initialName={sheet.name}
        onAdd={({ name, category, art }) => {
          const item: FridgeItem = { id: makeCustomId(name), name, category, art, custom: true };
          fridge.add(item);
          close();
          // iOS 는 시트가 다 내려간 뒤(onDismiss)에 띄워야 모달이 겹치지 않는다
          if (Platform.OS === 'ios') pending.current = item;
          else setAdded(item);
        }}
        onDismiss={() => {
          if (pending.current) setAdded(pending.current);
          pending.current = null;
        }}
        onClose={close}
      />
      <AddedModal
        item={added}
        onSeeRecipes={() => {
          const name = added?.name;
          setAdded(null);
          if (name) openRecipes([name]);
        }}
        onAddMore={() => {
          setAdded(null);
          onAddMore();
        }}
        onClose={() => setAdded(null)}
      />
    </>
  );

  return { open, element };
}
