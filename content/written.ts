import { type Prompt, type Ref, mc, compare } from "./model";
function essay(
  p: Ref,
  text: string,
  criteria: string[],
  answer: string,
  why: string,
): Prompt {
  return { kind: "Essay", p, text, criteria, answer, why };
}
function contrast(
  p: Ref,
  text: string,
  pair: [string, string],
  rows: [string, string, string][],
  why: string,
): Prompt {
  const answer = rows
    .map(
      ([axis, a, b]) =>
        axis + " — " + pair[0] + " (" + a + ") · " + pair[1] + " (" + b + ").",
    )
    .join(" ");
  return compare(p, text, answer, why, { pair, rows });
}
export const written: Record<number, Prompt[]> = {
  1: [
    essay(
      "10-18",
      "A team wants to redesign the processor without rewriting its programs. Explain which decisions can change and how you would judge the new design.",
      [
        "Identify the programmer-visible contract",
        "Give an internal implementation change",
        "Explain how to test the design goals",
      ],
      "Programs depend on the instruction meanings, visible registers and addressing rules. A designer can change the internal datapath or the control circuitry while preserving that interface. Existing instructions must still produce their specified results. Compare the new design with the functional requirements, performance target and cost limit.",
      "A fast design still fails the brief if it changes a required instruction or exceeds the budget.",
    ),
    essay(
      "12-18",
      "Explain how a problem stated in ordinary language becomes an operation in hardware. Give the role of an algorithm, a program, the ISA and the microarchitecture.",
      [
        "Distinguish a problem from a finite procedure",
        "Relate a program to machine instructions",
        "Explain the hardware implementation",
      ],
      "A problem statement can be imprecise. An algorithm supplies definite, executable steps that finish. A program expresses those steps in a language and the work is ultimately represented by machine instructions. The ISA defines what those instructions do. The microarchitecture realizes them through datapaths, control and logic built from devices.",
      "A list of layer names alone misses the connection between adjacent layers.",
    ),
    contrast(
      "12-18",
      "Compare an algorithm with a program in terms of representation, requirements and portability of the idea.",
      ["Algorithm", "Program"],
      [
        [
          "Representation",
          "A procedure for solving the problem",
          "An expression of the procedure in a programming language",
        ],
        [
          "Requirements",
          "Definite, effective, finite steps",
          "Valid statements that implement those steps",
        ],
        [
          "Language choice",
          "The procedure can be described independently of syntax",
          "Its expression uses a particular language",
        ],
      ],
      "One procedure can have several implementations.",
    ),
    mc(
      "13-14",
      "Faster hardware enables richer software. What closes the feedback loop in the lecture?",
      "Users ask for further improvements",
      "As people adopt the new software, their expectations drive the next design.",
      "Programmers stop considering performance",
      "Process technology loses its constraints",
      "Software requirements become fixed",
    ),
  ],
  2: [
    essay(
      "18-21",
      "Trace one arithmetic instruction through fetch, decode, execute and store. Identify where its operands and result are used.",
      [
        "Locate and fetch the instruction",
        "Decode the operation and identify operands",
        "Explain execution and destination",
      ],
      "The program counter identifies the instruction to fetch. The processor reads it from memory and holds it for decoding. The control unit interprets the operation and arranges the required operands. The ALU performs the arithmetic, and the result is written to the specified destination, such as a register. The processor can then continue with the next instruction.",
      "Keep fetching the instruction separate from fetching any data it needs.",
    ),
    essay(
      "12-17",
      "Explain the von Neumann bottleneck using an instruction fetch and a data load that are ready together. How could a different memory design remove this particular conflict?",
      [
        "Describe the shared storage and path",
        "Explain why a transfer must wait",
        "Relate independent paths to concurrency and cost",
      ],
      "In the lecture’s von Neumann model, instructions and data share memory and the same bus. If the next fetch and a data load both require it, one waits while the other transfers. That delay can leave the CPU waiting even when its arithmetic hardware is free. A Harvard organization gives instructions and data separate storage and buses so the accesses can overlap, at the cost of extra hardware.",
      "Distinguish a shared-path conflict from an arithmetic dependency.",
    ),
    contrast(
      "3-7",
      "Compare the address bus and data bus during a CPU read and a CPU write.",
      ["Address bus", "Data bus"],
      [
        ["Purpose", "Selects the location", "Carries the value"],
        [
          "Read",
          "CPU supplies the address",
          "Memory returns the requested contents",
        ],
        [
          "Write",
          "CPU supplies the destination",
          "CPU supplies the value to store",
        ],
      ],
      "The control signals specify which operation is occurring.",
    ),
    mc(
      "18-21",
      "An ADD instruction is already decoded. Which action belongs to execution?",
      "The ALU combines the operands",
      "The arithmetic operation occurs after decoding and before storing the result.",
      "The processor selects the next instruction address",
      "The control unit identifies the opcode",
      "The instruction is fetched from memory",
    ),
  ],
  3: [
    essay(
      "24-28",
      "Explain why pipelining can increase throughput without making one instruction finish faster. Apply the lecture’s 800 ps and 200 ps timings.",
      [
        "Trace the five stages",
        "Distinguish latency and steady-state throughput",
        "Calculate the timing ratio and state assumptions",
      ],
      "An instruction passes through IF, ID, EX, MEM and WB. At 200 ps per stage, traversing five stages takes 1,000 ps, compared with 800 ps in the single-cycle example. Different instructions can occupy different stages at once. Once the pipeline fills, the ideal completion interval is 200 ps, so steady-state throughput improves by 800 ÷ 200 = 4 times. Filling, stalls and other delays reduce the gain for finite programs.",
      "Use the given times. A five-stage structure alone does not establish a fivefold speedup.",
    ),
    essay(
      "29-35",
      "Describe the three pipeline hazards. For each, give a concrete cause and explain one response.",
      [
        "Identify a structural conflict and remedy",
        "Identify a data dependency and remedy",
        "Explain a branch hazard and remedy",
      ],
      "A structural hazard occurs when two stages need the same resource, such as one memory port. Separate paths or a stall can resolve the conflict. A data hazard occurs when an instruction needs an earlier result too soon. Forward the available result or stall until it is ready. A control hazard occurs when a branch leaves the next fetch uncertain. Prediction chooses a path, and a wrong guess requires discarding the wrong-path work.",
      "For each hazard, connect the response to its particular cause.",
    ),
    contrast(
      "32-33",
      "Compare stalling and forwarding for a dependent arithmetic instruction.",
      ["Stalling", "Forwarding"],
      [
        [
          "Mechanism",
          "Delays the consumer with a bubble",
          "Routes the produced value directly to its consumer",
        ],
        [
          "Timing",
          "Waits until the operand is available",
          "Can use a value before register write-back",
        ],
        [
          "Limitation",
          "Lost cycles reduce throughput",
          "A result that does not yet exist can still require a stall",
        ],
      ],
      "Forwarding preserves the dependency while changing the route the value takes.",
    ),
    contrast(
      "17-28",
      "Compare instruction latency and throughput, including the effect of pipelining.",
      ["Latency", "Throughput"],
      [
        [
          "Quantity",
          "Time for one instruction to finish",
          "Instructions completed per unit time",
        ],
        [
          "Measurement",
          "Follow one instruction from entry to exit",
          "Count completed instructions over an interval",
        ],
        [
          "Overlap",
          "May stay similar or increase",
          "Can rise as multiple stages work concurrently",
        ],
      ],
      "A short interval between completions does not equal one instruction’s full latency.",
    ),
    mc(
      35,
      "A compiler fills a branch delay slot. Which instruction is safe to place there?",
      "An independent operation required on both paths",
      "The delay slot executes regardless of the branch outcome.",
      "A store needed only if taken",
      "An increment needed only if the branch falls through",
      "An operation that must wait for the target to finish",
    ),
    mc(
      "32-35",
      "Which response can supply a dependent ALU instruction before register write-back?",
      "Forward a result from a pipeline register",
      "The value can bypass the normal register-file path.",
      "Predict a branch",
      "Add a second instruction memory",
      "Change the program counter",
    ),
  ],
  4: [
    essay(
      "12-20",
      "Explain how register renaming permits out-of-order execution while preserving a true dependency. Use two writes to r3 with a reader between them.",
      [
        "Describe the two writes and the intervening reader",
        "Assign fresh destination tags",
        "Preserve the earlier source tag and true dependency",
      ],
      "Map the first write to r3 to a fresh physical register P10. A following reader records P10 as its source. The later write to r3 receives P12 and updates the register alias table. The old reader keeps P10 even though new readers see P12. This separates the two writes and protects the old value, but the reader must still wait for the first producer to supply P10.",
      "Resolve each source with the mapping that exists before changing the destination mapping.",
    ),
    essay(
      "7-9",
      "Trace an instruction fetch using PC, MAR, MDR and IR. Explain why four distinct roles are useful.",
      [
        "Distinguish the next address from the active address",
        "Describe the memory transfer register",
        "Explain where the instruction is decoded",
      ],
      "The PC identifies the next instruction. Its address is supplied to the MAR for the memory access. Memory returns the instruction word through the MDR. The processor places the word in the IR so it can be decoded while the PC can track the next address. Keeping an address, a transferred word and a current instruction separate prevents their roles from being confused.",
      "The MAR contains a location. The memory word travels through the MDR.",
    ),
    contrast(
      "12-15",
      "Compare RAW with WAR and WAW dependencies. Explain what renaming can remove.",
      ["RAW", "WAR and WAW"],
      [
        [
          "Cause",
          "A reader requires a value produced earlier",
          "An architectural name is reused for different values",
        ],
        [
          "Ordering",
          "The producer must supply its value before consumption",
          "A later write must not destroy a needed older value or leave the wrong final version",
        ],
        [
          "Renaming",
          "Cannot remove the need for the result",
          "Different physical destinations remove these name conflicts",
        ],
      ],
      "RAW is a true flow of data. WAR and WAW arise from name reuse.",
    ),
    mc(
      "14-20",
      "A source has been renamed to P10. A younger instruction remaps that architectural name to P12. Which tag does the old source use?",
      "P10",
      "The source was resolved before the younger write.",
      "P12",
      "Both tags are added",
      "Whichever tag becomes ready first",
    ),
  ],

  5: [
    essay(
      "35-37",
      "A field contains 20. Memory holds M[20] = 60 and M[60] = 9. Explain the operand and the data-memory reads for immediate, direct and memory-indirect addressing.",
      [
        "Give the immediate value without a data read",
        "Separate the direct address from its value",
        "Follow the pointer through both reads",
      ],
      "Immediate mode takes 20 from the instruction and uses no data-memory read. Direct mode treats 20 as the effective address and reads M[20] = 60 once. Indirect mode first reads M[20] to obtain effective address 60, then reads M[60] = 9. It uses two data-memory reads. All counts exclude fetching the instruction itself.",
      "Give the effective address and the operand separately whenever an address is involved.",
    ),
    essay(
      "27-31",
      "Explain how the RISC and CISC examples implement A = A × B. Discuss instruction count, compiler work and why instruction count alone cannot settle performance.",
      [
        "Describe the memory multiply",
        "Explain both loads, multiply and store",
        "Connect simplicity to compiler work and timing",
      ],
      "The lecture’s CISC example uses one multiply instruction that operates on the memory values and leaves the result in A. The RISC sequence moves A and B into registers, multiplies them, then stores the result back to A. The compiler arranges four simpler instructions. The shorter sequence stores fewer instructions, but comparing execution time also requires knowing the cost of each operation.",
      "These are the lecture’s example sequences. Do not assume every multiply on every implementation uses exactly these steps.",
    ),
    contrast(
      "36-40",
      "Contrast memory-indirect and register-indirect addressing for one operand read.",
      ["Memory indirect", "Register indirect"],
      [
        [
          "Pointer location",
          "In memory at the supplied address A",
          "In the named register R",
        ],
        ["Effective address", "M[A]", "Contents of R"],
        [
          "Data-memory reads",
          "Two, one for the pointer and one for the value",
          "One for the operand after reading the register",
        ],
      ],
      "Exclude the instruction fetch. Locating the pointer is the extra memory access.",
    ),
    mc(
      "35-37",
      "An instruction specifies field 8. M[8] = 16 and M[16] = 32. Which operand does memory-indirect addressing supply?",
      "32",
      "Use M[8] as the effective address and read M[16].",
      "8",
      "16",
      "24",
    ),
    mc(
      "15-20",
      "A zero-address arithmetic instruction removes two inputs and leaves a result. Where are the operands selected?",
      "At the top of the stack",
      "Operand locations are implicit in the stack discipline.",
      "In two explicit address fields",
      "Inside the program counter",
      "In the next instruction",
    ),
  ],
  7: [
    essay(
      "4-9",
      "A loop repeatedly updates one counter while scanning consecutive array elements. Explain both forms of locality and how a cache can exploit each.",
      [
        "Connect the repeated counter to time",
        "Connect neighboring array elements to space",
        "Explain retention and block transfer",
      ],
      "The counter exhibits temporal locality because the same address is reused after a short interval. Keeping a recent copy in cache can serve later accesses quickly. The array exhibits spatial locality because adjacent elements occupy nearby addresses. Fetching a block on a miss may bring in elements the loop will soon need. The next access still depends on what remains in cache.",
      "Identify specific addresses or values in the scenario for each type of locality.",
    ),
    essay(
      "25-28",
      "Trace a processor read from address generation to delivery on both a cache hit and a miss. Explain why the miss brings in a block.",
      [
        "Explain the lookup and hit path",
        "Trace a miss to main memory",
        "Link block transfer to possible future hits",
      ],
      "The processor generates the address of a word. The cache checks whether the relevant block is present. A hit supplies the requested word from the cache. A miss requires obtaining the containing block from main memory, making it available in the cache and delivering the requested word to the processor. Retaining the block can speed later requests for that word or its neighbors.",
      "A processor can request a single word even when the memory system transfers a whole block.",
    ),
    contrast(
      "13-16",
      "Compare memory access time and cycle time. Use a read that takes 40 ns followed by 10 ns recovery.",
      ["Access time", "Cycle time"],
      [
        [
          "Interval",
          "From initiating a read until data is available",
          "From starting an access until another may start",
        ],
        ["Recovery", "Excludes later recovery", "Includes access and recovery"],
        ["Example", "40 ns", "50 ns"],
      ],
      "The maximum repetition rate depends on the cycle interval.",
    ),
    mc(
      "27-28",
      "A read hits in the cache shown in Lecture 7. Which transfer uses the system bus?",
      "No transfer for this read",
      "The cache supplies the word to the CPU locally. The bus buffers stay disabled on a hit.",
      "A block fill from main memory",
      "A read address sent to RAM",
      "A copy of the word from RAM to the CPU",
    ),
  ],
  8: [
    essay(
      "25-31",
      "Derive the check-bit inequality for single-error correction and construct the 12-position layout for eight data bits. Justify each reserved position.",
      [
        "Count data errors, check errors and the no-error case",
        "Test K = 3 and K = 4",
        "Place checks and assign D1 through D8",
      ],
      "K check bits distinguish 2ᴷ syndromes. One is needed for no error, M for individual data errors and K for individual check errors. Therefore 2ᴷ ≥ M + K + 1. For M = 8, K = 3 gives only 8 patterns for 12 cases, while K = 4 gives 16 for 13. Reserve 1, 2, 4 and 8 because each has a single set index bit. Place D1 through D8 at 3, 5, 6, 7, 9, 10, 11 and 12.",
      "Use the smallest K that works and count errors in check bits as well as in data.",
    ),
    essay(
      "29-33",
      "A receiver obtains 001101101111, written from position 12 down to 1. Show how the lecture’s even-parity scheme detects and corrects one error. Recover the original eight data bits.",
      [
        "Read the four stored checks",
        "Recompute the data contribution",
        "XOR the checks and identify the exact bit",
        "Correct the word and remove check positions",
      ],
      "The received checks in C8 C4 C2 C1 order are 0111. Set data positions are 3, 6, 7, 9 and 10. Their XOR is 1, giving recomputed checks 0001. The syndrome is 0111 ⊕ 0001 = 0110, or position 6. That position holds D3. Invert it to recover 001101001111. Removing positions 8, 4, 2 and 1 gives 00111001.",
      "Do not flip the sixth data bit. The syndrome indexes the full encoded word.",
    ),
    contrast(
      "26-28",
      "Compare the two Hamming protection options in the lecture table for 32 data bits. Include checks, final length and overhead.",
      [
        "Single-error correction",
        "Single-error correction plus double-error detection",
      ],
      [
        [
          "Protection",
          "Correct one erroneous bit",
          "Correct one or detect two erroneous bits",
        ],
        ["Check bits", "6", "7"],
        ["Stored length", "38 bits", "39 bits"],
        ["Increase over data", "6 ÷ 32 = 18.75%", "7 ÷ 32 = 21.875%"],
      ],
      "Detection of two errors does not imply correction of two errors.",
    ),
    contrast(
      "9-12",
      "A student says both types of RAM lose their data without power, so they must need identical refresh. Evaluate the claim.",
      ["SRAM", "DRAM"],
      [
        [
          "Cell",
          "Powered logic holds the state",
          "Capacitor charge represents the state",
        ],
        [
          "While powered",
          "No periodic charge refresh",
          "Leakage requires periodic refresh",
        ],
        [
          "Design trade-off",
          "Fast, larger cells suit cache",
          "Dense, lower cost per bit suits main memory",
        ],
      ],
      "Volatility concerns power loss. Refresh concerns charge leakage while powered.",
    ),
    mc(
      "13-16",
      "A nonvolatile memory must support electrical changes to individual bytes. Which type fits?",
      "EEPROM",
      "Byte-level electrical erasure distinguishes EEPROM from block-oriented flash.",
      "Mask ROM",
      "EPROM",
      "Flash",
    ),
  ],

  10: [
    essay(
      "14-31",
      "Explain how a block of input travels to memory under programmed I/O, interrupt-driven I/O and DMA. Identify who waits and who moves the data.",
      [
        "Identify the polling loop and CPU transfer",
        "Explain readiness notification and CPU service",
        "Separate DMA setup, block movement and completion",
      ],
      "With programmed I/O, the CPU issues a read, polls status and moves each available item to memory. With interrupt-driven I/O, it performs other work until the device signals readiness, then handles the interrupt and transfers the item. With DMA, the CPU supplies the direction, device, start address and word count. The DMA controller moves the block between the device and memory and signals completion.",
      "Interrupts remove repeated status checks. DMA also takes over the individual transfers.",
    ),
    essay(
      "28-31",
      "Why can DMA still slow a running processor? Explain setup, bus ownership, cycle stealing and completion.",
      [
        "Specify the transfer parameters",
        "Explain why the bus can delay the CPU",
        "Distinguish a stolen bus cycle from the completion interrupt",
      ],
      "The CPU programs the controller with direction, device, starting address and transfer count. DMA then needs the bus to move data. In cycle stealing, the controller takes a bus cycle for a transfer, delaying a processor that needs the same bus. The delay does not require an interrupt handler for each stolen cycle. The controller can interrupt the CPU when the block is complete.",
      "A delay in obtaining the bus differs from an interrupt that redirects execution.",
    ),
    contrast(
      "20-22",
      "Compare memory-mapped and isolated I/O for accessing a device register.",
      ["Memory-mapped I/O", "Isolated I/O"],
      [
        [
          "Address space",
          "Device registers share the memory address space",
          "I/O has a separate address space",
        ],
        [
          "Instructions",
          "Ordinary memory-access operations",
          "Dedicated I/O operations",
        ],
        [
          "Memory addresses",
          "Device locations consume part of the shared range",
          "Port numbers do not consume memory addresses",
        ],
      ],
      "Specify which address space a number belongs to before counting available locations.",
    ),
    contrast(
      "23-31",
      "Compare interrupt-driven I/O and DMA for a large input block.",
      ["Interrupt-driven I/O", "DMA"],
      [
        [
          "CPU involvement",
          "Services ready data and moves items",
          "Initializes a controller and handles completion",
        ],
        [
          "Data path",
          "Processor handles the transfer to memory",
          "Controller transfers between I/O and memory",
        ],
        [
          "Cost",
          "Repeated CPU service for items",
          "Shared-bus contention can still delay the CPU",
        ],
      ],
      "Both can use interrupts. The main difference is who moves the data.",
    ),
    mc(
      "28-31",
      "What does a processor normally do in response to a single DMA cycle steal?",
      "Wait for bus access if it needs that cycle",
      "The DMA unit uses the bus temporarily. A handler is not invoked for each such cycle.",
      "Enter an interrupt handler every time",
      "Copy the DMA word itself",
      "Reset the word count to zero",
    ),
    mc(
      "20-22",
      "When memory-mapped I/O reserves 32 addresses in a 10-bit address space, how many remain for memory?",
      "992",
      "There are 1,024 distinct addresses. Subtract the 32 used for device registers.",
      "1,024",
      "1,056",
      "32",
    ),
  ],
  11: [
    essay(
      "5-8",
      "Classify SISD, SIMD, MISD and MIMD using Flynn’s two criteria. Explain how a shared operation on many data values differs from independent programs running together.",
      [
        "Identify instruction and data streams",
        "Classify all four combinations",
        "Apply SIMD and MIMD to the two situations",
      ],
      "Flynn counts instruction streams first and data streams second. SISD has one of each. SIMD applies one instruction stream to multiple data streams. MISD uses multiple instruction streams with a single data stream. MIMD uses multiple instruction streams and multiple data streams. Applying the same operation to separate values under one control stream is SIMD. Independent processors running different instruction sequences on different data fit MIMD.",
      "Counting processors alone does not establish the stream pattern.",
    ),
    essay(
      "13-15",
      "Explain the attraction and the performance limit of a shared bus in a multiprocessor. How do private caches help, and what new problem do they create?",
      [
        "Give a reason for using a shared bus",
        "Explain contention and the benefit of cache hits",
        "Explain stale copies and the coherence requirement",
      ],
      "A common bus lets processors use a simple shared interface to memory. As more processors request transfers, the same bus must serve more traffic, so its cycle time limits throughput. Private caches reduce bus requests by serving local hits. If two caches hold the same word and one processor changes it, another may retain an old copy. Cache coherence mechanisms must keep the copies consistent.",
      "Explain both why caching reduces traffic and why sharing writable data complicates the design.",
    ),
    contrast(
      "27-28",
      "Compare UMA and NUMA in terms of addressing, latency and data placement.",
      ["UMA", "NUMA"],
      [
        [
          "Addressing",
          "Processors share addressable memory",
          "Processors also share addressable memory",
        ],
        [
          "Latency",
          "Access times are uniform in the model",
          "Local memory is faster to reach than remote memory",
        ],
        [
          "Placement",
          "Location has no local-versus-remote timing advantage",
          "Keeping frequently used data near its processor can reduce access delay",
        ],
      ],
      "Both models can offer shared addressing. Uniformity refers to access time.",
    ),
    mc(
      "5-8",
      "One controller directs many processing elements to apply the same operation to separate values. Which class fits?",
      "SIMD",
      "There is one instruction stream and more than one data stream.",
      "SISD",
      "MISD",
      "MIMD",
    ),
  ],
};
