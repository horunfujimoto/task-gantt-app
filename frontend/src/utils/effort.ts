export function effortToHours(effort: number): string {
  return (effort / 2).toFixed(1) + 'h';
}

export function effortToNumber(effort: number): number {
  return effort / 2;
}

export function hoursOptions(): { value: number; label: string }[] {
  const options = [];
  for (let i = 1; i <= 20; i++) {
    options.push({ value: i, label: (i / 2).toFixed(1) + 'h' });
  }
  return options;
}
