/**
 * Tests für passwordStrength.
 */

/* Imports */
import { passwordStrength } from './password-strength';

describe('passwordStrength', () => {
  it.each([
    ['', 0],
    ['abc', 1],
    ['abcdefgh', 1],
    ['abcdefg1', 2],
    ['abcdefgh1234!', 3],
  ] as const)('bewertet „%s“ mit %i', (password, expected) => {
    expect(passwordStrength(password)).toBe(expected);
  });
});
