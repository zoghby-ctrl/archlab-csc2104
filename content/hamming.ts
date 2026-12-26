// Even parity and bit order used in Lecture 8, pp. 29–33.
export const dataPlaces = [3, 5, 6, 7, 9, 10, 11, 12];
export const checkPlaces = [8, 4, 2, 1];
export const bitLayout = Array.from({ length: 12 }, (_, i) => {
  const p = 12 - i;
  return [
    p,
    checkPlaces.includes(p) ? "C" + p : "D" + (dataPlaces.indexOf(p) + 1),
  ] as const;
});
export const syndrome = (bits: number[]) =>
  bits.reduce((xor, v, i) => (v ? xor ^ i : xor), 0);
export function hamming(data: string) {
  if (!/^[01]{8}$/.test(data)) throw new Error("Expected eight data bits");
  const bits = Array<number>(13).fill(0);
  dataPlaces.forEach((p, i) => (bits[p] = Number(data[7 - i])));
  const checks = syndrome(bits);
  for (const p of checkPlaces) bits[p] = checks & p ? 1 : 0;
  return bits;
}
export const packed = (bits: number[]) => bits.slice(1).reverse().join("");
export const binary4 = (v: number) => v.toString(2).padStart(4, "0");
export function workedCode(data: string, flip = 0) {
  const clean = hamming(data),
    received = [...clean];
  if (flip) received[flip] ^= 1;
  const ones = dataPlaces.filter((p) => clean[p]);
  const stored = checkPlaces.map((p) => received[p]).join("");
  const rows = checkPlaces.map((p) => {
    const places = dataPlaces.filter((i) => i & p);
    const values = places.map((i) => received[i]);
    return {
      check: p,
      places,
      values,
      stored: received[p],
      result: values.reduce((a, b) => a ^ b, 0),
    };
  });
  const recomputed = rows.map((r) => r.result).join("");
  const error = syndrome(received);
  const label = !error
    ? "no detected error"
    : checkPlaces.includes(error)
      ? "C" + error
      : "D" + (dataPlaces.indexOf(error) + 1);
  return {
    data,
    ones,
    clean: packed(clean),
    word: packed(received),
    checks: checkPlaces.map((p) => clean[p]).join(""),
    stored,
    rows,
    recomputed,
    error,
    syndrome: binary4(error),
    label,
  };
}
