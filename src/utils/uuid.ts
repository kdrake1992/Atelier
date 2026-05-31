// Non-cryptographic UUID v4 for client_msg_id (just needs uniqueness for
// optimistic-send de-dup / idempotent retries — works on web and native).
export function uuidv4(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}
