import type { StepKind } from '../content/types';
import type { StringKey } from '../i18n/strings';
import type { IconName } from '../ui/Icon';
import type { ShapeName } from '../ui/Shape';

/** Display details for each loop step: label, icon and expressive shape. */
export const STEP_META: Record<StepKind, { label: StringKey; icon: IconName; shape: ShapeName }> = {
  show: { label: 'stepShow', icon: 'visibility', shape: 'circle' },
  predict: { label: 'stepPredict', icon: 'help', shape: 'cookie' },
  do: { label: 'stepDo', icon: 'code', shape: 'clover' },
  sayItBack: { label: 'stepSayItBack', icon: 'chat', shape: 'flower' },
  realTask: { label: 'stepRealTask', icon: 'laptop', shape: 'sunny' },
};

export const STEP_ORDER: StepKind[] = ['show', 'predict', 'do', 'sayItBack', 'realTask'];
