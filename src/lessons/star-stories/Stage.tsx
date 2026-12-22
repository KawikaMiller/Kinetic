import { useState } from 'react';
import { useScenePicker } from '../../components/ScenePicker';
import { CanvasScene } from './CanvasScene';
import { FollowScene } from './FollowScene';
import { FOLLOW_START, type FollowState } from './followups';
import { TellingScene } from './TellingScene';
import './styles.css';

type SceneId = 'telling' | 'canvas' | 'follow';
const SCENES: { value: SceneId; label: string }[] = [
  { value: 'telling', label: 'Weak and strong' },
  { value: 'canvas', label: 'Story canvas' },
  { value: 'follow', label: 'Follow-ups' },
];

export function Stage() {
  const [scene, picker] = useScenePicker<SceneId>({ label: 'Scene', options: SCENES, initial: 'telling' });
  const [follow, setFollow] = useState<FollowState>(FOLLOW_START);
  if (scene === 'canvas') return <CanvasScene key="canvas" picker={picker} />;
  if (scene === 'follow') return <FollowScene key="follow" picker={picker} state={follow} onState={setFollow} />;
  return <TellingScene key="telling" picker={picker} />;
}
