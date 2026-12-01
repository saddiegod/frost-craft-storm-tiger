export function shuffleArray<T>(items: T[], keepFirst?: T): T[] {
  const rest = keepFirst ? items.filter((item) => item !== keepFirst) : [...items];
  for (let i = rest.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [rest[i], rest[j]] = [rest[j]!, rest[i]!];
  }
  return keepFirst ? [keepFirst, ...rest] : rest;
}

export function moveQueueItem(queue: string[], index: number, from: number, to: number) {
  if (![from, to].every((i) => Number.isInteger(i) && i >= 0 && i < queue.length) || from === to) return;
  const ordered = [...queue];
  const [item] = ordered.splice(from, 1);
  ordered.splice(to, 0, item!);
  const selected = index === from ? to : from < index && to >= index ? index - 1 : from > index && to <= index ? index + 1 : index;
  return { queue: ordered, index: selected };
}
