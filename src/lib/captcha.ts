export function generateCaptcha(length = 5): string {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export function validateCaptcha(input: string, target: string): boolean {
  return input.trim().toUpperCase() === target.trim().toUpperCase();
}
