import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Platform } from 'react-native';

import { fridge, itemIdFor, type FridgeItem } from '@/lib/fridge-store';

import { AddIngredientSheet } from './add-ingredient-sheet';
import { AddedModal } from './fridge-dialog';

/** 고른 재료 이름으로 레시피 탭을 연다 */
export function openRecipes(names: string[]) {
  // at: 같은 재료로 다시 열어도 레시피 탭이 새 요청으로 알아보게 한다
  router.navigate({ pathname: '/recipe', params: { ingredients: names.join(','), at: String(Date.now()) } });
}

/**
 * 직접 추가 흐름: FR-06 Custom Sheet → Add to My Fridge → FR-07 Added Modal
 * My Fridge(+ 버튼)와 검색 결과 없음(FR-05) 두 곳에서 같이 쓴다.
 */
export function useCustomIngredientFlow({ onAddMore }: { onAddMore: () => void }) {
  const [sheet, setSheet] = useState({ open: false, name: '', seq: 0 });
  const [added, setAdded] = useState<FridgeItem | null>(null);
  const pending = useRef<FridgeItem | null>(null);
  /** 지금 열려 있는 시트 번호. 저장을 기다리는 사이 닫았는지 확인한다 */
  const openSeq = useRef<number | null>(null);

  const open = (name = '') => {
    openSeq.current = sheet.seq + 1;
    setSheet({ open: true, name, seq: sheet.seq + 1 });
  };
  const close = () => {
    openSeq.current = null;
    setSheet((s) => ({ ...s, open: false }));
  };

  const element = (
    <>
      <AddIngredientSheet
        // 열 때마다 입력값을 새로 시작한다
        key={sheet.seq}
        visible={sheet.open}
        initialName={sheet.name}
        onAdd={async ({ name, category, art }) => {
          const item: FridgeItem = { id: itemIdFor(name), name, category, art, custom: true };
          const seq = sheet.seq;
          // 저장에 실패하면 시트를 그대로 두고 안내한다
          if (!(await fridge.add(item))) return false;
          if (openSeq.current !== seq) return true;
          close();
          // iOS 는 시트가 다 내려간 뒤(onDismiss)에 띄워야 모달이 겹치지 않는다
          if (Platform.OS === 'ios') pending.current = item;
          else setAdded(item);
          return true;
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
