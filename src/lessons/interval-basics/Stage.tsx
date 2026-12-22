import { useScenePicker } from '../../components/ScenePicker';
import { InsertScene } from './InsertScene';
import { MergeScene } from './MergeScene';
import { OverlapScene } from './OverlapScene';
import './styles.css';

type Scene = 'overlap' | 'merge' | 'insert';
const SCENES: { value: Scene; label: string }[] = [
  { value: 'overlap', label: 'Do they overlap?' },
  { value: 'merge', label: 'Sort, then merge' },
  { value: 'insert', label: 'Insert one' },
];

export function Stage() {
  const [scene, picker] = useScenePicker<Scene>({ label: 'Scene', options: SCENES, initial: 'overlap' });
  if (scene === 'merge') return <MergeScene key="merge" picker={picker} />;
  if (scene === 'insert') return <InsertScene key="insert" picker={picker} />;
  return <OverlapScene key="overlap" picker={picker} />;
}
