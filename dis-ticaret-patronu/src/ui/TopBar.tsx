import { CommandHeader } from './CommandHeader';

/** Diğer ekranlar da komuta odasının üst şeridini kullanır. */
export function TopBar({ title }: { title: string }) {
  return <CommandHeader title={title} />;
}
