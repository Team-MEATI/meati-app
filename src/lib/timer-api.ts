import { apiFetch } from './api';
import type { CookingTool } from './recipes-api';

// 서버 "굽기 타이머" API (meati-server src/meat-cut)

export type TimerDoneness = 'rare' | 'medium_rare' | 'medium' | 'well_done';

export type TimerGuide = {
  meatCutId: number;
  /** cm */
  thickness: number;
  doneness: TimerDoneness;
  tool: CookingTool;
  /** 예열 온도(°C). 팬은 온도 설정이 없어 null */
  temperatureC: number | null;
  /** label 은 한국어로 온다 */
  steps: { phase: 'first_side' | 'flip' | 'rest'; label: string; durationSec: number }[];
  totalSec: number;
};

type TimerOptions = {
  /** cm. 1~6 을 벗어나면 400 */
  thickness: number;
  doneness: TimerDoneness;
  /** 안 보내면 서버가 pan 으로 계산한다 */
  tool?: CookingTool;
};

/** GET /meat-cuts/:id/timer-guide — 굽기 시간. 타이머를 지원하지 않는 부위(timerSupported: false)면 400 */
export function fetchTimerGuide(meatCutId: number, { thickness, doneness, tool }: TimerOptions) {
  const query = `thickness=${thickness}&doneness=${doneness}${tool ? `&tool=${tool}` : ''}`;
  return apiFetch<TimerGuide>(`/meat-cuts/${meatCutId}/timer-guide?${query}`, { auth: false });
}
