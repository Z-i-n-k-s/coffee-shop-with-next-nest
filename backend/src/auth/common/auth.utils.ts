export function durationToMilliseconds(
  value: string,
): number {
  const match = value.trim().match(/^(\d+)([smhd])$/i);

  if (!match) {
    throw new Error(
      `Invalid duration format: ${value}`,
    );
  }

  const amount = Number(match[1]);
  const unit = match[2].toLowerCase();

  const multipliers = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };

  return amount * multipliers[unit];
}