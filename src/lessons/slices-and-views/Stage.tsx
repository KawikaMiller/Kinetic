import { useScenePicker } from '../../components/ScenePicker';
import { CheatSheetScene } from './CheatSheetScene';
import { CopyViewScene, StaleScene } from './CopyViewScene';
import { RetentionScene, StackOnlyScene } from './GotchaScenes';
import { ParsingScene } from './ParsingScene';
import './styles.css';

const SCENES = [
  { value: 'copy-view' as const, label: 'Copy vs view' },
  { value: 'parsing' as const, label: 'Parsing cost' },
  { value: 'stale' as const, label: 'Sees later changes' },
  { value: 'stack' as const, label: 'Stack-only Span' },
  { value: 'retention' as const, label: 'Keeps memory alive' },
  { value: 'cheatsheet' as const, label: 'Cheat sheet' },
];

export function Stage() {
  const [scene, picker] = useScenePicker({ label: 'Scene', options: SCENES, initial: 'copy-view' });
  switch (scene) {
    case 'parsing':
      return <ParsingScene picker={picker} />;
    case 'stale':
      return <StaleScene picker={picker} />;
    case 'stack':
      return <StackOnlyScene picker={picker} />;
    case 'retention':
      return <RetentionScene picker={picker} />;
    case 'cheatsheet':
      return <CheatSheetScene picker={picker} />;
    default:
      return <CopyViewScene picker={picker} />;
  }
}
