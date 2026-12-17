import type { ResourceId } from './model';
import { RESOURCE_LABEL } from './model';
import type { ResourceStatus } from './frames';

const STATUS_TEXT: Record<ResourceStatus, string> = {
  idle: 'not acquired',
  held: 'held',
  released: 'released',
  leaked: 'STILL HELD',
  failed: 'acquire failed',
};

/** One card per resource; the card's colour is its state (grey idle, blue held, green released, red leaked or failed). */
export function ResourceCards({ items, flash }: { items: { id: ResourceId; status: ResourceStatus }[]; flash: ResourceId | null }) {
  return (
    <ul className="rc-cards" aria-label="Resources">
      {items.map(({ id, status }) => (
        <li key={id} className={`rc-card is-${status}${flash === id ? ' is-now' : ''}`}>
          <span className="rc-card-name">{RESOURCE_LABEL[id].name}</span>
          <code className="rc-card-type">{RESOURCE_LABEL[id].type}</code>
          <span className="rc-card-status">{STATUS_TEXT[status]}</span>
        </li>
      ))}
    </ul>
  );
}
