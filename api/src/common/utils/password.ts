import * as argon2 from 'argon2';
import { createHash, randomBytes } from 'node:crypto';

const ARGON_OPTIONS = {
  type: argon2.argon2id as 0 | 1 | 2,
  memoryCost: 19_456,
  timeCost: 2,
  parallelism: 1,
};

export const hashPassword = (plain: string) =>
  argon2.hash(plain, ARGON_OPTIONS);

export async function verifyPassword(
  hash: string,
  plain: string,
): Promise<boolean> {
  try {
    return await argon2.verify(hash, plain);
  } catch {
    return false;
  }
}

/** Pre-computed hash used to equalise timing when the e-mail does not exist. */
let dummyHash: Promise<string> | undefined;
export const getDummyHash = () =>
  (dummyHash ??= hashPassword(randomBytes(16).toString('hex')));

export const randomToken = (bytes = 48) =>
  randomBytes(bytes).toString('base64url');
export const sha256 = (value: string) =>
  createHash('sha256').update(value).digest('hex');
