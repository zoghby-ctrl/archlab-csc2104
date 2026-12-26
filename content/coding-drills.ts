import { mc, calc, trace, type Prompt } from "./model";
import { workedCode } from "./hamming";

export const cases = [
  ["00111001", 6],
  ["10110010", 8],
  ["11001010", 0],
  ["01001101", 11],
  ["10000001", 3],
  ["01101110", 1],
  ["11110000", 12],
  ["00101101", 4],
  ["00010111", 7],
  ["11000101", 2],
  ["01010101", 10],
  ["10011010", 5],
] as const;
export const bitDrills = cases.map(([data, flip], i) => {
  const w = workedCode(data, flip);
  const start = "Use even parity, with D1 on the right. ";
  const read =
    "Read positions 12 to 1. Assume even parity and at most one error. ";
  const encode =
    "Put data at 3, 5, 6, 7, 9, 10, 11, 12. The set data positions give " +
    w.ones.join(" ⊕ ") +
    " = " +
    parseInt(w.checks, 2) +
    ", so C8 C4 C2 C1 = " +
    w.checks +
    ". Insert the checks to get " +
    w.clean +
    ".";
  const decode =
    "The received checks in C8 C4 C2 C1 order are " +
    w.stored +
    ". XOR the positions of set data bits to recompute " +
    w.recomputed +
    ". " +
    w.stored +
    " ⊕ " +
    w.recomputed +
    " = " +
    w.syndrome +
    ". " +
    (flip
      ? "Invert position " + flip + " (" + w.label + ") to get " + w.clean + "."
      : "No error detected. Keep the word.") +
    " Remove positions 1, 2, 4 and 8 to get " +
    data +
    ".";
  switch (i % 6) {
    case 0:
      return trace(
        "29-33",
        start + "Encode " + data + ". Write all 12 bits from position 12 to 1.",
        w.clean,
        encode,
      );
    case 1:
      return trace(
        "29-33",
        read +
          "Received " +
          w.word +
          ". Which position is in error? Write its decimal index, or 0 for none.",
        String(flip),
        decode,
      );
    case 2:
      return trace(
        "29-33",
        read +
          "Calculate the four-bit syndrome of " +
          w.word +
          " in C8 C4 C2 C1 order.",
        w.syndrome,
        decode,
      );
    case 3:
      return trace(
        "29-33",
        read +
          "Correct the received block " +
          w.word +
          ". Give the complete 12-bit word.",
        w.clean,
        decode,
      );
    case 4:
      return trace(
        "29-33",
        start +
          "For data " +
          data +
          ", calculate the four checks in C8 C4 C2 C1 order.",
        w.checks,
        encode,
      );
    default:
      return trace(
        "29-33",
        read + "Recover the eight data bits D8 through D1 from " + w.word + ".",
        data,
        decode,
      );
  }
});
export const codingDrills: Prompt[] = [
  calc(
    24,
    "Calculate the Hamming distance between 11001010 and 10011101.",
    "5",
    "XOR gives 01010111. Count its five 1s.",
  ),
  calc(
    "26-28",
    "What is the smallest number of checks for a 64-bit data word with single-error correction?",
    "7",
    "Six checks give only 64 outcomes for 71 cases. Seven give 128 outcomes for 72 cases.",
  ),
  calc(
    "26-28",
    "With five check bits, how many data bits at most can a single-error-correcting word protect?",
    "26",
    "There are 32 syndrome values. Reserve one for no error and five for the checks, leaving 26.",
  ),
  calc(
    28,
    "A word has 32 data bits. For single-error correction only, by what percentage does its length increase?",
    "18.75",
    "Six checks are needed. Divide 6 by the original 32 and multiply by 100.",
  ),
  calc(
    28,
    "Use the Lecture 8 single-error correction plus double-error detection table. How many bits in total are stored for 16 data bits?",
    "22",
    "The second scheme needs six check bits for 16 data bits. The total is 16 + 6 = 22.",
  ),
  mc(
    "29-31",
    "Which data positions contribute to C4 in the lecture’s 12-bit word?",
    "5, 6, 7, 12",
    "The 4 bit in each index is set. Exclude position 4 itself when computing the check from data.",
    "3, 5, 7, 9, 11",
    "3, 6, 7, 10, 11",
    "9, 10, 11, 12",
  ),
  mc(
    "29-33",
    "A received word gives syndrome 1001. Under the one-error assumption, which bit should change?",
    "D5",
    "1001 is position 9. Data occupies 3, 5, 6, 7, 9 and onward, so position 9 contains D5.",
    "C8",
    "D4",
    "D8",
  ),
  mc(
    "29-33",
    "Which syndrome identifies an error in a check bit of a 12-bit word?",
    "0100",
    "0100 means position 4, a power of two. The other positions carry data.",
    "0011",
    "1100",
    "0111",
  ),
  mc(
    "25-28",
    "Why do three check bits fail for eight data bits even though 2³ = 8?",
    "The check bits can also fail and no error needs a distinct outcome.",
    "Eight data errors, three check errors and no error need 12 distinct outcomes.",
    "Parity requires an odd number of data bits.",
    "Only 2 of the 8 syndromes are usable.",
    "Every data bit requires a separate check bit.",
  ),
  ...bitDrills,
];
