/* 敵方回合演出佇列（呈現層；arena/index.html 內嵌同步實作）。
   只決定「何時呈現」，不改 AI 決策、結算順序、規則或存檔格式。 */

export const ENEMY_FX_SPEEDS = Object.freeze({ normal: 650, fast: 220 });

export function enemyFxDelay({ speed = ENEMY_FX_SPEEDS.normal, skip = false, reducedMotion = false } = {}) {
  if (skip || reducedMotion) return 0;
  return Math.max(0, Number(speed) || 0);
}

export function summarizeEnemySteps(steps = []) {
  return steps
    .filter((s) => s && s.kind !== 'start' && (s.zh || s.en))
    .map((s) => ({ zh: s.zh || s.en, en: s.en || s.zh }));
}

/* 依序執行 step.run；每步完成後才進下一步，供呈現層 render/等待。
   shouldContinue 回 false（例如開新局）時停止，避免舊回合污染新對局。 */
export async function runEnemyPresentation(steps, {
  onStep = () => {},
  wait = async () => {},
  shouldContinue = () => true,
} = {}) {
  const done = [];
  for (const step of steps) {
    if (!shouldContinue()) break;
    onStep(step, 'before');
    const result = step.run ? await step.run() : undefined;
    if (result === false) continue;
    done.push(step);
    onStep(step, 'after');
    await wait(step);
    if (!shouldContinue()) break;
  }
  return done;
}
