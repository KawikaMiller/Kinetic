import { useScenePicker } from '../../components/ScenePicker';
import { DisposeScene } from './DisposeScene';
import { ErrorScene } from './ErrorScene';
import { FinalizerScene } from './FinalizerScene';
import { HiddenScene } from './HiddenScene';
import { OrderScene } from './OrderScene';
import { ScaleScene } from './ScaleScene';
import './styles.css';

const SCENES = [
  { value: 'error', label: 'The error path' },
  { value: 'scale', label: 'Leak at scale' },
  { value: 'order', label: 'Release order' },
  { value: 'twice', label: 'Dispose twice' },
  { value: 'hidden', label: 'Hidden exception' },
  { value: 'finalizer', label: 'Finalizer vs Dispose' },
] as const;

type Scene = (typeof SCENES)[number]['value'];

export function Stage() {
  const [scene, picker] = useScenePicker<Scene>({ label: 'Scene', options: [...SCENES], initial: 'error' });
  switch (scene) {
    case 'scale':
      return <ScaleScene picker={picker} />;
    case 'order':
      return <OrderScene picker={picker} />;
    case 'twice':
      return <DisposeScene picker={picker} />;
    case 'hidden':
      return <HiddenScene picker={picker} />;
    case 'finalizer':
      return <FinalizerScene picker={picker} />;
    default:
      return <ErrorScene picker={picker} />;
  }
}
