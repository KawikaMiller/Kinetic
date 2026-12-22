import { useScenePicker } from '../../components/ScenePicker';
import { BytesScene } from './BytesScene';
import { DeferredScene } from './DeferredScene';
import { SkipScene } from './SkipScene';
import { StreamScene } from './StreamScene';
import { TwiceScene } from './TwiceScene';
import './styles.css';

const SCENES = [
  { value: 'defer', label: 'Deferred' },
  { value: 'twice', label: 'Twice over' },
  { value: 'stream', label: 'Stream or buffer' },
  { value: 'skip', label: 'Skips' },
  { value: 'bytes', label: 'Allocations' },
] as const;

type Scene = (typeof SCENES)[number]['value'];

const VIEWS = { defer: DeferredScene, twice: TwiceScene, stream: StreamScene, skip: SkipScene, bytes: BytesScene };

export function Stage() {
  const [scene, picker] = useScenePicker<Scene>({ label: 'Scene', options: [...SCENES], initial: 'defer' });
  const View = VIEWS[scene];
  return <View picker={picker} />;
}
