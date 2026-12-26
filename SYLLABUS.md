# CSC2104 · Computer Architecture

The syllabus follows the nine supplied ECU files. Page numbers start at 1 for the first page of each PDF. The combined Lectures 5–6 PDF has no marked boundary between the two lectures. There is no Lecture 9 attachment.

Each lecture group includes practice on related topics. Seven supplementary questions have no matching page in the supplied decks and are labeled accordingly. The 40 drawing prompts use simplified diagrams to practice the concepts. These are study aids and do not predict exam content.

## Course map

| File | Focus | Pages | Topics and cards | Questions |
| --- | --- | ---: | ---: | ---: |
| Lecture 1 | Introduction to Computer Architecture | 29 | 6 | 25 |
| Lecture 2 | Central Processing Unit (CPU) | 31 | 6 | 26 |
| Lecture 3 | CPU Performance & Pipelining | 36 | 6 | 31 |
| Lecture 4 | Registers & Out-of-Order Execution | 26 | 6 | 35 |
| Lectures 5–6 | Instruction Sets & Addressing Modes | 43 | 8 | 45 |
| Lecture 7 | Memory Hierarchy & Cache | 35 | 6 | 30 |
| Lecture 8 | Internal Memory & Error Correction | 43 | 8 | 56 |
| Lecture 10 | Input & Output Systems | 49 | 7 | 42 |
| Lecture 11 | Parallel Processing | 29 | 7 | 43 |
| Total | | 321 | 60 | 333 |

## Practice formats

- Multiple choice · 93
- True or false · 24
- Short answer · 25
- Comparison · 35
- Essay · 60
- Diagram · 10
- Calculation · 33
- Trace · 33
- Completion · 20

## Lecture 1 · Introduction to Computer Architecture

- **Design goals** · A successful design does the required work, meets the performance target and fits the cost budget. (Lecture 1 · pp. 6–10)
- **Architecture and organization** · Architecture exposes instructions, registers and addressing. Organization is how the hardware implements them. (Lecture 1 · p. 11)
- **Levels of abstraction** · An algorithm becomes a program, then assembly and machine instructions. A microarchitecture realizes those instructions with logic and physical devices. (Lecture 1 · pp. 12–18)
- **Design feedback** · New hardware enables better software. Users then ask for improvements that motivate the next design. (Lecture 1 · pp. 13–14)
- **Programmable machines** · Program instructions and data share memory in the von Neumann model. (Lecture 1 · pp. 19–22)
- **Inside a system** · A program is a list of instructions. The information store contains what the program processes. (Lecture 1 · pp. 23–28)

**Worked application** · Classify a CPU redesign (Lecture 1 · pp. 11–18)

- Algorithm requirements = definite steps + effective operations + termination (Lecture 1 · p. 17)
- Design targets = function, performance and cost (Lecture 1 · p. 10)

**Common trap** · Different microarchitectures can implement one ISA. A circuit change alone need not change a program. (Lecture 1 · pp. 11–18)

## Lecture 2 · Central Processing Unit (CPU)

- **Processor and buses** · Address signals select a location, data signals carry the value and control signals specify the action. (Lecture 2 · pp. 3–7)
- **Datapath and control** · The control unit selects operations and routes data. The datapath includes registers, internal buses and the arithmetic logic unit (ALU). (Lecture 2 · pp. 8–9)
- **Primary storage** · Cache holds frequently accessed instructions and data closer to the processor, reducing delays. (Lecture 2 · pp. 9–11)
- **Von Neumann and Harvard** · Independent paths lead to separate instruction and data memories. A single shared path makes the two requests compete. (Lecture 2 · pp. 12–17)
- **Instruction cycle** · The control unit decodes the instruction and identifies operands. Execution then produces the result. (Lecture 2 · pp. 18–21)
- **Instruction-level parallelism** · It holds upcoming instructions so fetching can overlap execution. (Lecture 2 · pp. 22–30)

**Worked application** · Follow 5 + 3 through the CPU (Lecture 2 · pp. 8–21)

- Address = where, data = what, control = which action (Lecture 2 · p. 14)
- Instruction phase = fetch + decode. Execution phase = execute + store. (Lecture 2 · pp. 18–21)

**Common trap** · Primary storage includes ROM in this lecture. Volatility is a property to check separately. (Lecture 2 · pp. 10–11)

## Lecture 3 · CPU Performance & Pipelining

- **Clock and machine cycles** · Three billion clock cycles each second. One instruction can span several ticks. (Lecture 3 · pp. 3–8)
- **Heat and multiprocessing** · Work per cycle, cache, available parallelism, thermal limits and the workload all matter. (Lecture 3 · pp. 9–15)
- **Throughput and latency** · Each load still needs every stage, but different loads occupy different stages at once. More loads finish per hour. (Lecture 3 · pp. 17–23)
- **The MIPS pipeline** · IF fetches, ID decodes and reads registers, EX computes, MEM accesses data and WB writes a register. (Lecture 3 · pp. 24–28)
- **Structural and data hazards** · Two stages may need one resource, or a consumer may need a result that is still in flight. (Lecture 3 · pp. 29–33)
- **Control hazards** · Until the branch resolves, the processor may fetch from the wrong path. (Lecture 3 · pp. 34–35)

**Worked application** · 1,000 instructions at 500 MHz (Lecture 3 · p. 28)

- Period (ns) = 1 ÷ frequency (GHz) (Lecture 3 · pp. 5–7)
- Ideal cycles = stages + instructions − 1. Add any stall cycles. (Lecture 3 · pp. 24–28)
- Time = cycles × period. Speedup = old time ÷ new time. (Lecture 3 · pp. 26–28)
- Long-run estimate = pipeline depth ÷ (1 + stalls per instruction) (Lecture 3 · p. 28)

**Common trap** · 800 ps ÷ 200 ps gives 4× steady-state throughput. The 5× limit assumes five balanced stages with no overhead. Use the numbers in the question. (Lecture 3 · pp. 26–28)

## Lecture 4 · Registers & Out-of-Order Execution

- **Register roles** · General-purpose, data, address and condition codes. (Lecture 4 · pp. 3–6)
- **Execution registers** · PC tracks the next instruction address, IR holds the fetched instruction, MAR carries a memory address and MDR carries the transferred word. (Lecture 4 · pp. 7–9)
- **Execution order** · It can run a later independent instruction if the necessary operands and execution unit are ready. (Lecture 4 · pp. 10–11)
- **True and false dependencies** · They come from reuse of a name. RAW represents an actual value passing from producer to consumer. (Lecture 4 · pp. 12–14)
- **Register renaming** · It maps each architectural register to the physical register holding its latest assigned version. (Lecture 4 · pp. 14–20)
- **Cost and parallelism** · More physical registers, table lookups, a free list and recovery logic use area and power. (Lecture 4 · pp. 21–25)

**Worked application** · Two writes to r3 (Lecture 4 · pp. 16–21)

- PC = next address, IR = instruction, MAR = memory address, MDR = memory word (Lecture 4 · pp. 8–9)
- Resolve sources first, then allocate a fresh destination and update the RAT. (Lecture 4 · pp. 14–20)

**Common trap** · Renaming cannot make a true result available sooner. A consumer still waits for its own producer. (Lecture 4 · pp. 14–20)

## Lectures 5–6 · Instruction Sets & Addressing Modes

- **The ISA contract** · The operations, storage, addressing rules, formats and data types that machine-language programs can use. (Lectures 5–6 · pp. 3–8)
- **Instruction fields** · ADD is the opcode, r1 and r2 supply the operands, and r0 is the destination in this notation. (Lectures 5–6 · pp. 9–14)
- **Following the PC** · A taken branch loads its target address into the PC. Otherwise execution continues at the sequential address. (Lectures 5–6 · pp. 10–13)
- **Stack and accumulator** · The top two entries supply its operands implicitly. An accumulator machine instead keeps one operand and the result in a special register. (Lectures 5–6 · pp. 15–20)
- **Where operands live** · Load/store arithmetic uses registers. Register–memory arithmetic can use a memory operand directly. (Lectures 5–6 · pp. 21–26)
- **RISC and CISC** · RISC favors regular, simpler instructions and explicit memory operations. CISC can express more work in a complex instruction. (Lectures 5–6 · pp. 27–31)
- **Immediate, direct and indirect** · Immediate gives A itself. Direct reads M[A]. Memory indirect follows the pointer to M[M[A]]. (Lectures 5–6 · pp. 33–37)
- **Register, indexed and stack modes** · Register indirect uses the contents of R as an address. Register mode takes its contents as the value. (Lectures 5–6 · pp. 38–42)

**Worked application** · Will the branch at 0x10C jump? (Lectures 5–6 · p. 12)

- Immediate value = A. Direct EA = A. Indirect EA = M[A]. (Lectures 5–6 · pp. 35–37)
- Register indirect EA = contents of R. Indexed EA = base + offset. (Lectures 5–6 · pp. 38–41)
- Sequential PC = current address + instruction size (Lectures 5–6 · pp. 11–12)

**Common trap** · The subtraction comment on p. 21 can mislead if you assume destination-first arithmetic. For A×B − (A + C×B), use the explicit order R9 − R8 on p. 23. (Lectures 5–6 · pp. 21–25)

## Lecture 7 · Memory Hierarchy & Cache

- **Locality of reference** · A loop reuses recent instructions in time. A scan touches neighbors in address space. (Lecture 7 · pp. 4–9)
- **Addressable units** · No. The natural word, the smallest individually named unit and the amount moved together can differ. (Lecture 7 · pp. 10–12)
- **Access and performance** · The memory may need recovery after data becomes available before another access can start. (Lecture 7 · pp. 13–16)
- **The memory hierarchy** · Capacity and access time generally rise. Cost per bit and frequency of processor access generally fall. (Lecture 7 · pp. 17–24)
- **Cache read path** · The system obtains the containing block from lower memory, fills a cache line and supplies the requested word. (Lecture 7 · pp. 25–28)
- **Address translation and cache design** · A logical cache uses virtual addresses before translation. A physical cache uses translated addresses. (Lecture 7 · pp. 30–34)

**Worked application** · Trace word accesses 8, 9, 8 (Lecture 7 · pp. 25–27)

- Addressable units = 2ᴬ, where A is address width in bits (Lecture 7 · p. 12)
- Memory cycle time = access + recovery. Transfers/s = 1 ÷ cycle time in seconds. (Lecture 7 · pp. 15–16)

**Common trap** · Always state what an address selects. A 12-bit address gives 4,096 units, but those units may be bytes or words. (Lecture 7 · pp. 11–16)

## Lecture 8 · Internal Memory & Error Correction

- **Memory cells** · One of two states representing a bit. Selection chooses the cell and control determines read or write. (Lecture 8 · pp. 4–8)
- **Static and dynamic RAM** · Charge leaks from its capacitors. SRAM uses powered flip-flop logic that holds state without periodic refresh. (Lecture 8 · pp. 9–12)
- **ROM families** · Mask ROM is fixed during manufacture. PROM is programmed once afterward. EPROM is UV-erasable. EEPROM supports electrical byte erasure. (Lecture 8 · pp. 13–16)
- **Faults and distance** · A hard failure is a persistent physical defect. A soft error changes stored contents without permanent damage. (Lecture 8 · pp. 17–24)
- **Hamming check positions** · K syndrome bits must distinguish M data-bit errors, K check-bit errors and the no-error case under a single-error assumption. (Lecture 8 · pp. 25–30)
- **Reading the syndrome** · Binary 0110 equals 6. In the 12-bit layout, position 6 contains D3. Invert it to correct a single error. (Lecture 8 · pp. 31–33)
- **SDRAM and DDR** · It uses both rising and falling edges. Bus frequency and buffering also affect throughput. (Lecture 8 · pp. 34–39)
- **Nonvolatile memory** · Flash clears a block of cells together. EEPROM can operate at byte granularity. (Lecture 8 · pp. 40–42)

**Worked application** · Encode 00111001 with even parity (Lecture 8 · pp. 29–33)

- Hamming distance = number of differing bit positions (Lecture 8 · p. 24)
- Single-error correction requires 2ᴷ ≥ M + K + 1. Overhead = K ÷ M × 100%. (Lecture 8 · pp. 25–28)
- Syndrome = stored checks XOR recomputed checks (Lecture 8 · pp. 29–33)

**Common trap** · Position 6 and data bit 6 are different. Reserve powers of two first. A zero syndrome means no detected error within the model. (Lecture 8 · pp. 25–33)

## Lecture 10 · Input & Output Systems

- **Devices and signals** · An I/O module bridges the system bus and the device. The device link carries data, control and status. (Lecture 10 · pp. 4–9)
- **I/O modules** · Devices and memory often run at different speeds. A buffer accepts a burst and releases it at the destination rate. (Lecture 10 · pp. 10–13)
- **Transfer techniques** · The CPU moves each item for programmed and interrupt-driven I/O. Direct memory access (DMA) lets a controller transfer the block. (Lecture 10 · pp. 14–19)
- **I/O addressing** · With memory-mapped I/O, device registers occupy locations in the memory address space. (Lecture 10 · pp. 20–22)
- **Interrupt handling** · The PC identifies the next instruction and the program status word (PSW) records processor state. (Lecture 10 · pp. 23–27)
- **DMA and cycle stealing** · Direction, device address, starting memory location and word count. (Lecture 10 · pp. 28–35)
- **Peripheral connections** · USB uses a host-rooted tree. FireWire supports daisy chaining. The illustrated parallel SCSI uses a shared bus. (Lecture 10 · pp. 36–48)

**Worked application** · Share a 10-bit address space (Lecture 10 · p. 21)

- 7 bits → 2⁷ = 128 character codes (Lecture 10 · p. 8)
- Mapped memory locations = 2ᴬ − reserved I/O addresses (Lecture 10 · p. 21)
- DMA setup = direction + device + memory start + word count (Lecture 10 · p. 30)

**Common trap** · An interrupt saves waiting time, but the CPU still transfers the item. A stolen DMA bus cycle pauses the CPU without invoking a handler. (Lecture 10 · pp. 23–31)

## Lecture 11 · Parallel Processing

- **Flynn’s taxonomy** · Count instruction streams and data streams separately. Each may be single or multiple. (Lecture 11 · pp. 3–8)
- **Symmetric multiprocessing** · Comparable processors can perform the same functions under one integrated OS, sharing memory and I/O. (Lecture 11 · pp. 9–12)
- **Shared buses and coherence** · A write in one cache can leave an old copy in another. Other processors need to learn about the change. (Lecture 11 · pp. 13–15)
- **Threads and scheduling** · Threads share process resources. Each still needs execution context including a PC, stack pointer and stack. (Lecture 11 · pp. 16–19)
- **Clusters and failover** · A complete computer able to run independently that cooperates with others as a unified resource. (Lecture 11 · pp. 20–24)
- **Dividing computation** · Run the same algorithm many times with different parameter sets and distribute those runs. (Lecture 11 · pp. 25–26)
- **UMA and NUMA** · Both allow shared load/store access. In NUMA, access time depends on the processor and the memory region. (Lecture 11 · pp. 27–28)

**Worked application** · Compare instruction rates (Lecture 11 · p. 18)

- MIPS rate = frequency (MHz) × average IPC (Lecture 11 · p. 18)
- Flynn order = instruction streams first, then data streams (Lecture 11 · pp. 5–8)

**Common trap** · Shared memory does not imply equal latency. NUMA preserves shared addressing while allowing access times to vary. (Lecture 11 · pp. 27–28)

## Source handling

The nine lecture files have 321 PDF pages. Every page was rendered, text-extracted and processed with Windows OCR. Later decks contain placed slides above typeset speaker notes. A printed slide number can repeat on pages that continue the notes. The app uses physical PDF pages. All 321 previews were verified locally. Public citations work with a student’s own copy of the PDF.

OCR can confuse subscripts, superscripts, table columns and arrows. Use the cited slide for exact notation. Numerical review included the clock examples in Lecture 3 pp. 26–28, the mapping sequence in Lecture 4 pp. 16–20, the branch and subtraction conventions in Lectures 5–6 pp. 12 and 21–25, the addressing relation in Lecture 7 p. 12, the Hamming example in Lecture 8 pp. 25–33 and the frequency units in Lecture 11 p. 18.

The three reference PDFs were processed separately for context. Basic Computer Architecture has 788 pages, Computer Organization and Design (3rd) Edition has 689, and The Architecture of Computer Hardware, Systems Software, Networking An Information Technology Approach has 699. Text and previews were extracted across all 2,176 pages. Secondary review was selective. No question depends on material unique to these books. No textbook pages are bundled.
