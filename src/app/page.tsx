import { DmePlannerPage } from '@/app/_components/DmePlannerPage';
import { DEFAULT_CONFIG } from '@/lib/defaults';

export default function HomePage() {
  return <DmePlannerPage initialConfig={DEFAULT_CONFIG} />;
}
