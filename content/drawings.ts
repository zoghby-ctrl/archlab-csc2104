import type { Question } from "./model";

export const drawings: Question[] = [
  {
    id: "draw-t1-2",
    unit: 1,
    p: "12-18",
    text: "Draw the layers from a problem to hardware. Where does the ISA fit?",
    figure:
      "Problem → Algorithm → High-level program;Assembly → Machine code (ISA) → Hardware",
    answer:
      "A problem leads to an algorithm and a program. Translation expresses the program as machine instructions.",
    why: "نحوّل المشكلة إلى خوارزمية ثم برنامج، وبعد الترجمة نحصل على تعليمات الآلة.",
    criteria: ["Algorithm", "Translation", "ISA boundary"],
    kind: "Essay",
  },
  {
    id: "draw-t1-3",
    unit: 1,
    p: "13-14",
    text: "Draw and explain the positive cycle of computer science.",
    figure:
      "Hardware improves → Better software;Adoption → New demands → Hardware improves",
    answer:
      "Faster hardware enables more capable software. Users become accustomed to the new features and request further improvements.",
    why: "يسمح تحسّن العتاد ببرامج أقوى. يعتاد المستخدمون المزايا الجديدة ويطلبون المزيد.",
    criteria: ["Hardware", "Software adoption", "Feedback loop"],
    kind: "Essay",
  },
  {
    id: "draw-t1-5",
    unit: 1,
    p: "23-28",
    text: "Sketch a complete computer system. Trace input to output and show storage.",
    figure:
      "Keyboard / mouse → Computer → Display / printer;Disk ↔ Computer ↔ Memory",
    answer:
      "Input devices supply data. The computer processes it using working memory and sends the result to an output device.",
    why: "ترسل وحدات الإدخال البيانات، ويعالجها الحاسب بالاستعانة بالذاكرة ثم يرسل الناتج لوحدة الإخراج.",
    criteria: ["Input", "Processor and memory", "Output and storage"],
    kind: "Essay",
  },
  {
    id: "draw-t2-0",
    unit: 2,
    p: "3-7",
    text: "Draw the system bus and label its three kinds of signals for a memory read.",
    figure:
      "CPU ↔ System bus ↔ Memory + I/O;CPU → Address + Read → Memory;CPU ← Data ← Memory",
    answer:
      "The CPU places the target address on the address bus and signals a read on the control bus. Memory returns the requested value on the data bus.",
    why: "يضع المعالج العنوان على ناقل العناوين ويرسل أمر قراءة على ناقل التحكم. تعيد الذاكرة القيمة على ناقل البيانات.",
    criteria: ["Address bus", "Read control", "Data direction"],
    kind: "Essay",
  },
  {
    id: "draw-t2-1",
    unit: 2,
    p: "8-9",
    text: "Draw the CPU datapath and control unit. Show how an ADD is executed.",
    figure:
      "Instruction → Control unit → Select ADD;Registers → ALU → Result register",
    answer:
      "The control unit decodes ADD and selects the operand registers and ALU operation. The datapath supplies both values and writes the sum to the destination.",
    why: "تفك وحدة التحكم تعليمة ADD وتختار المسجلات وعملية ALU. يمر المعاملان عبر مسار البيانات ثم يُكتب المجموع في مسجل النتيجة.",
    criteria: ["Control signals", "ALU inputs", "Result write-back"],
    kind: "Essay",
  },
  {
    id: "draw-t2-3",
    unit: 2,
    p: "12-17",
    text: "Draw von Neumann and Harvard side by side. Explain simultaneous accesses.",
    figure: "CPU ↔ One path ↔ Code + data;Instructions → CPU ↔ Data memory",
    answer:
      "Von Neumann uses one memory path for code and data. Harvard gives instructions and data separate memories and paths.",
    why: "تشترك التعليمات والبيانات في مسار ذاكرة واحد في von Neumann، بينما تخصص Harvard ذاكرة ومسارًا مستقلين لكل منهما.",
    criteria: ["Shared memory", "Separate buses", "Concurrent access"],
    kind: "Essay",
  },
  {
    id: "draw-t2-4",
    unit: 2,
    p: "18-21",
    text: "Draw the repeating instruction cycle for a load and explain each step.",
    figure:
      "Fetch → Decode → Execute;Read memory → Write register → Next fetch",
    answer:
      "Fetch the instruction at the PC, decode the load and calculate its address. Read the operand from that location and write it to the target register.",
    why: "اجلب التعليمة التي يشير إليها PC وفكّها واحسب العنوان، ثم اقرأ القيمة منه واكتبها في المسجل الهدف.",
    criteria: ["Fetch and decode", "Effective address", "Load and repeat"],
    kind: "Essay",
  },
  {
    id: "draw-t3-2",
    unit: 3,
    p: "17-23",
    text: "Draw three loads of laundry with and without pipelining. Explain throughput.",
    figure:
      "#Time   1   2   3   4   5;A      W   D   F;B          W   D   F;C              W   D   F",
    answer:
      "Use W, D and F for wash, dry and fold. Sequential loads take nine equal slots. Overlap allows the three loads to finish in five slots.",
    why: "يمثل W الغسل وD التجفيف وF الطي. التنفيذ المتتابع يستغرق تسع فترات متساوية. بالتداخل تنتهي الدفعات خلال خمس فترات.",
    criteria: ["W / D / F", "9 vs 5 slots", "Latency vs throughput"],
    kind: "Essay",
  },
  {
    id: "draw-t3-3",
    unit: 3,
    p: "24-28",
    text: "Draw the five MIPS stages over time for three independent instructions. Count cycles.",
    figure:
      "#Cycle  1   2   3   4   5   6   7;I1    IF  ID  EX  MEM WB;I2        IF  ID  EX  MEM WB;I3            IF  ID  EX  MEM WB",
    answer:
      "Each instruction goes through fetch, decode, execute, memory and write-back. The next instruction starts one cycle later.",
    why: "تمر التعليمة بالجلب وفك الشفرة والتنفيذ والذاكرة وكتابة النتيجة. تبدأ التعليمة التالية بعد دورة.",
    criteria: ["Five stages", "Staggered starts", "7 cycles"],
    kind: "Essay",
  },
  {
    id: "draw-t3-4",
    unit: 3,
    p: "29-33",
    text: "Sketch a RAW dependency between two ALU instructions and add a forwarding path.",
    figure:
      "ADD writes R1 → EX/MEM result;EX/MEM → Bypass → SUB reads R1 in EX",
    answer:
      "The second instruction needs the value produced by the first. Feed the saved ALU result directly to the next ALU input before register write-back.",
    why: "تحتاج التعليمة الثانية لناتج الأولى. نمرر الناتج من مسجل المرحلة مباشرة إلى مدخل ALU قبل كتابته في المسجلات.",
    criteria: ["RAW on R1", "Forwarding arrow", "Stall condition"],
    kind: "Essay",
  },
  {
    id: "draw-t3-5",
    unit: 3,
    p: "34-35",
    text: "Draw a branch prediction with both possible outcomes at resolution.",
    figure:
      "Predict next PC → Fetch → Resolve;Correct → Continue;Wrong → Flush younger work → Redirect PC",
    answer:
      "The processor fetches from the predicted path while waiting for the branch result. It keeps that work on a correct prediction.",
    why: "يجلب المعالج التعليمات من المسار المتوقع حتى تتضح نتيجة التفرع ويحتفظ بها إذا صح التوقع.",
    criteria: ["Prediction", "Resolution", "Flush and redirect"],
    kind: "Essay",
  },
  {
    id: "draw-t4-1",
    unit: 4,
    p: "7-9",
    text: "Show the register transfers during instruction fetch. Distinguish MAR from MDR.",
    figure:
      "PC → MAR → Memory address;Memory data → MDR / MBR → IR;PC → Next sequential address",
    answer:
      "Copy the PC to the MAR and issue a read. The fetched instruction passes through the MDR or MBR into the IR. Advance the PC for sequential execution.",
    why: "انسخ PC إلى MAR وأصدر أمر قراءة. تمر التعليمة عبر MDR أو MBR إلى IR، ثم يتقدم PC للتعليمة التالية.",
    criteria: ["PC and MAR", "MDR and IR", "PC update"],
    kind: "Essay",
  },
  {
    id: "draw-t4-2",
    unit: 4,
    p: "10-14",
    text: "Sketch in-order and out-of-order execution when I2 is waiting but I3 is independent.",
    figure: "In order → I1 → Wait → I2 → I3;Out of order → I1 → I3 → I2",
    answer:
      "An in-order issue path waits behind I2. A scheduler can send the ready I3 to a free execution unit before I2 if it has no conflicting dependency.",
    why: "في التنفيذ بالترتيب تنتظر I3 خلف I2. ويمكن للمجدول تشغيل I3 المستقلة أولًا إذا توافرت وحدة تنفيذ.",
    criteria: ["Blocked I2", "Independent I3", "Readiness"],
    kind: "Essay",
  },
  {
    id: "draw-t4-4",
    unit: 4,
    p: "14-20",
    text: "Draw a register alias table before and after a new write to r3. Show an older reader.",
    figure:
      "Old RAT → r3 ↦ P10 → Older reader;New writer → P12;New RAT → r3 ↦ P12 → Later reader",
    answer:
      "An earlier reader keeps the physical source P10. Allocate P12 for the new destination r3 and update the RAT. Later readers use the new mapping.",
    why: "تحتفظ القراءة الأقدم بالمصدر P10. نحجز P12 للكتابة الجديدة في r3 ونحدث RAT فتستخدم القراءات التالية العنوان الجديد.",
    criteria: ["Old mapping", "Allocation and update", "RAW preserved"],
    kind: "Essay",
  },
  {
    id: "draw-t5-2",
    unit: 5,
    p: "10-13",
    text: "Draw both PC paths for BRZ at 0x10C targeting 0x114 with four-byte instructions.",
    figure: "0x10C → R1 = 0 → 0x114 (HALT);0x10C → R1 ≠ 0 → 0x110 (ADD)",
    answer:
      "The processor tests R1. Zero takes the branch and loads the target. Otherwise the next sequential address is 0x10C + 4 = 0x110.",
    why: "يفحص المعالج R1. إذا كان صفرًا ينتقل للهدف وإلا يتقدم أربعة بايت إلى 0x110.",
    criteria: ["BRZ condition", "PC + 4", "Branch target"],
    kind: "Essay",
  },
  {
    id: "draw-t5-3",
    unit: 5,
    p: "16-20",
    text: "Sketch ADD on a stack and an accumulator. Identify the implicit operands.",
    figure: "SP → Top B, then A → ADD → Push A+B;AC + M[X] → ALU → AC",
    answer:
      "The stack supplies the top two values and receives their sum on top. In an accumulator machine ADD X combines the old AC with memory location X and writes AC.",
    why: "يأخذ المكدس أعلى قيمتين ويضع مجموعهما في القمة. تجمع ADD X قيمة AC مع محتوى العنوان X وتعيد الناتج إلى AC.",
    criteria: ["SP and top", "Pop and push", "AC input and output"],
    kind: "Essay",
  },
  {
    id: "draw-t5-4",
    unit: 5,
    p: "16-26",
    text: "Draw the operand paths for register-register, register-memory and memory-memory ADD.",
    figure: "R1 + R2 → ALU → R3;R1 + M[B] → ALU → R1;M[A] + M[B] → ALU → M[C]",
    answer:
      "Register-register ADD operates on register values after any loads. Register-memory ADD accesses one memory operand. Memory-memory ADD can take both operands directly from memory.",
    why: "تعمل الأولى على المسجلات بعد التحميل. تصل الثانية إلى معامل في الذاكرة، وتسمح الثالثة بقراءة المعاملين من الذاكرة مباشرةً.",
    criteria: ["R + R", "R + M", "M + M"],
    kind: "Essay",
  },
  {
    id: "draw-t5-6",
    unit: 5,
    p: "33-37",
    text: "Draw the path from field A to the operand in immediate, direct and indirect addressing.",
    figure: "Immediate → A;Direct → A → M[A];Indirect → A → M[A] → M[M[A]]",
    answer:
      "Immediate uses the field itself. Direct reads the value at A. Indirect first reads an address from A and follows it to the value.",
    why: "تستخدم الفورية الحقل نفسه. تقرأ المباشرة محتوى A. تقرأ غير المباشرة عنوانًا من A ثم تتبعه إلى القيمة.",
    criteria: ["Literal A", "Direct read", "Pointer and value"],
    kind: "Essay",
  },
  {
    id: "draw-t5-7",
    unit: 5,
    p: "38-42",
    text: "Sketch register, register indirect, displacement and stack addressing. Label the effective address.",
    figure:
      "Register → R;Indirect → R → M[R];Displacement → A + R → M[A + R];Stack → SP → M[SP]",
    answer:
      "A register operand is already in the CPU. Register indirect uses its contents as an address, displacement adds the field A and stack addressing implicitly selects the top.",
    why: "المعامل بالمسجل موجود في المعالج. تستخدم العنونة غير المباشرة محتواه كعنوان وتضيف الإزاحة A. يحدد المكدس قمته ضمنيًا.",
    criteria: ["R vs M[R]", "A + R", "SP"],
    kind: "Essay",
  },
  {
    id: "draw-t7-3",
    unit: 7,
    p: "17-24",
    text: "Draw the memory hierarchy. Show how cost, capacity and access time change downward.",
    figure:
      "Registers → Cache → Main memory → Disk;Downward → Capacity ↑ → Cost per bit ↓;Lower levels → Longer access time",
    answer:
      "Keep small, fast, expensive storage close to the processor. Lower levels hold more data at a lower cost per bit and usually have longer access times.",
    why: "نضع الذاكرة الصغيرة السريعة المكلفة قرب المعالج. تزيد السعة ويقل سعر البت ويزداد زمن الوصول عادة كلما نزلنا.",
    criteria: ["Level order", "Cost per bit", "Capacity and time"],
    kind: "Essay",
  },
  {
    id: "draw-t7-4",
    unit: 7,
    p: "25-28",
    text: "Draw the cache read flowchart including word and block transfers.",
    figure:
      "CPU address → Cache lookup;Hit → Select word → CPU;Miss → Fetch RAM block → Fill line + return word",
    answer:
      "Check whether the requested block is in the cache. Return the selected word on a hit. On a miss fetch its block from main memory, fill a line and supply the requested word.",
    why: "ابحث عن الكتلة في Cache. عند الإصابة أعد الكلمة، وعند الإخفاق اجلب الكتلة من الذاكرة واملأ سطرًا وأعد الكلمة المطلوبة.",
    criteria: ["Lookup", "Hit path", "Miss and line fill"],
    kind: "Essay",
  },
  {
    id: "draw-block",
    unit: 7,
    p: "25-26",
    text: "Draw main-memory blocks beside cache lines. Show where the tag and offset are used.",
    figure:
      "Main memory → Block of K words → Cache line;Line → Tag + K words;Offset → Select one word",
    answer:
      "Divide memory into equal blocks of K words. A cache line holds a block and a tag that helps identify which memory block is present.",
    why: "قسّم الذاكرة إلى كتل بكل منها K كلمات. يحمل سطر Cache كتلة ووسمًا يساعد في التعرف عليها.",
    criteria: ["K words", "Tag", "Word offset"],
    kind: "Essay",
  },
  {
    id: "draw-t7-5",
    unit: 7,
    p: "31-32",
    text: "Place the MMU in a logical-cache and a physical-cache diagram. Label each address type.",
    figure: "CPU → Virtual cache → MMU → RAM;CPU → MMU → Physical cache → RAM",
    answer:
      "The CPU produces a virtual address. A logical cache checks it before translation. A physical cache checks the address after the MMU translates it.",
    why: "ينتج المعالج عنوانًا افتراضيًا. تبحث Cache المنطقية قبل الترجمة والفيزيائية بعد أن تحوّل MMU العنوان.",
    criteria: ["Virtual address", "MMU", "Physical address"],
    kind: "Essay",
  },
  {
    id: "draw-t8-0",
    unit: 8,
    p: "4-8",
    text: "Sketch a one-bit memory cell in read and write modes. Label select, control and data.",
    figure: "Select + Write → Cell ← Data in;Select + Read → Cell → Data out",
    answer:
      "Selection enables the cell. The control input chooses the operation. A write supplies a bit to store and a read senses the stored state.",
    why: "تفعّل إشارة الاختيار الخلية وتحدد إشارة التحكم العملية. نرسل بتًا للتخزين عند الكتابة ونستشعر الحالة عند القراءة.",
    criteria: ["Select", "Read / write", "Data direction"],
    kind: "Essay",
  },
  {
    id: "draw-t8-1",
    unit: 8,
    p: "9-12",
    text: "Sketch the DRAM and SRAM cells. Explain the function of the word line and the need for refresh.",
    figure:
      "Word line → Access transistor;Bit line ↔ Transistor ↔ Capacitor;Bit lines ↔ Access gates ↔ Cross-coupled inverters",
    answer:
      "In DRAM the word line enables a transistor connecting the bit line to a capacitor. SRAM maintains state with feedback between two inverters while power is supplied.",
    why: "في DRAM يفتح خط الكلمة ترانزستورًا يربط خط البت بمكثف. تحفظ SRAM الحالة بتغذية راجعة بين عاكسين في وجود الطاقة.",
    criteria: ["Access switch", "Capacitor leakage", "SRAM feedback"],
    kind: "Essay",
  },
  {
    id: "draw-venn",
    unit: 8,
    p: "23-24",
    text: "Draw the three-circle Hamming diagram for four data bits. How do two failed circles identify a single error?",
    figure: "@venn",
    answer:
      "Place a check bit in the exclusive part of each circle and four data bits in the overlaps. Make each circle even. If A and B fail but C passes, flip the bit in A and B outside C.",
    why: "ضع بت فحص في الجزء المنفرد من كل دائرة وأربعة بتات بيانات في التقاطعات. اجعل كل دائرة زوجية. إذا فشلت A وB ونجحت C فاقلب البت المشترك بين A وB خارج C.",
    criteria: ["Three check bits", "Four overlaps", "Failed circles"],
    kind: "Essay",
  },
  {
    id: "draw-t8-4",
    unit: 8,
    p: "25-30",
    text: "Draw a 12-position Hamming word and show which checks protect D3.",
    figure:
      "#12  11  10   9   8   7;D8  D7  D6  D5  C8  D4;; 6   5   4   3   2   1;D3  D2  C4  D1  C2  C1",
    answer:
      "Reserve positions 1, 2, 4 and 8 for check bits. Place D1 through D8 in the remaining positions in ascending order. D3 occupies position 6.",
    why: "احجز 1 و2 و4 و8 للفحص، ثم ضع D1 إلى D8 في الخانات الباقية تصاعديًا. يقع D3 عند 6.",
    criteria: ["Check positions", "D3 at 6", "C4 and C2"],
    kind: "Essay",
  },
  {
    id: "draw-t8-6",
    unit: 8,
    p: "36-39",
    text: "Draw the clock and mark the transfer edges for SDR and DDR over two cycles.",
    figure:
      "#CLK   ┌───┐   ┌───┐;    ──┘   └───┘   └──;SDR   ↑       ↑;DDR   ↑   ↓   ↑   ↓",
    answer:
      "Mark one transfer on each rising edge for SDR. Mark both rising and falling edges for DDR. Two cycles give two SDR transfers or four DDR transfers.",
    why: "حدد عملية نقل على الحافة الصاعدة لكل دورة في SDR وعلى الحافتين في DDR. خلال دورتين يحدث نقلان مقابل أربعة.",
    criteria: ["Clock", "Single edge", "Both edges"],
    kind: "Essay",
  },
  {
    id: "draw-t10-0",
    unit: 10,
    p: "4-9",
    text: "Sketch an external device connected to an I/O module. Trace output to the environment.",
    figure:
      "I/O module → Control logic → Device;I/O module → Buffer → Transducer → Environment;I/O module ← Status ← Device",
    answer:
      "The module sends commands to control logic and data to a buffer. A transducer converts electrical signals to the physical output and the device returns status.",
    why: "ترسل الوحدة أوامر إلى منطق التحكم وبيانات إلى المخزن المؤقت. يحول المحوّل الإشارة الكهربائية إلى خرج مادي ويعيد الجهاز حالته.",
    criteria: ["Control and status", "Buffer", "Transducer"],
    kind: "Essay",
  },
  {
    id: "draw-t10-1",
    unit: 10,
    p: "10-13",
    text: "Draw the inside of an I/O module and label the system and device interfaces.",
    figure:
      "Address + control → I/O logic → Device interface;Data bus ↔ Data register ↔ Device interface;Status register ← I/O logic ← Device",
    answer:
      "The module recognizes an address, decodes the command and selects the device interface. Its data register buffers the transfer and its status register reports readiness or errors.",
    why: "تتعرف الوحدة على العنوان وتفك الأمر وتختار واجهة الجهاز. يحتفظ مسجل البيانات بالقيمة مؤقتًا ويعرض مسجل الحالة الجاهزية والأخطاء.",
    criteria: ["Address decoding", "Data register", "Device status"],
    kind: "Essay",
  },
  {
    id: "draw-t10-2",
    unit: 10,
    p: "14-19",
    text: "Draw parallel flowcharts for programmed, interrupt-driven and DMA input. Who moves the data?",
    figure:
      "Poll → Ready? → CPU moves word;Interrupt → Handler → CPU moves word;Configure DMA → DMA moves block → Interrupt",
    answer:
      "Programmed I/O repeatedly tests status. Interrupt-driven I/O allows other CPU work until the device signals readiness. In both methods the CPU moves data.",
    why: "يفحص الإدخال المبرمج الحالة مرارًا. تتيح المقاطعات للمعالج أداء أعمال أخرى حتى الجاهزية، وفي الطريقتين ينقل المعالج البيانات.",
    criteria: ["Polling loop", "Interrupt handler", "DMA block"],
    kind: "Essay",
  },
  {
    id: "draw-t10-4",
    unit: 10,
    p: "23-27",
    text: "Draw the interrupt sequence from a running program to a handler and back.",
    figure:
      "Program → Accept interrupt → Save PC and status;Handler → Service device → Restore state → Resume",
    answer:
      "After recognizing the interrupt the processor preserves the return address and status, transfers to the handler and services the device. Return restores the saved context.",
    why: "يحفظ المعالج عنوان العودة والحالة بعد قبول المقاطعة ثم ينتقل إلى روتين الخدمة. تستعيد العودة السياق المحفوظ.",
    criteria: ["Return address", "Service routine", "Restore state"],
    kind: "Essay",
  },
  {
    id: "draw-t10-5",
    unit: 10,
    p: "28-32",
    text: "Draw the DMA controller, CPU, device and memory. Illustrate cycle stealing.",
    figure:
      "CPU → Address + count + direction → DMA;Device ↔ DMA ↔ Main memory;DMA → Completion interrupt → CPU",
    answer:
      "The CPU configures the transfer. DMA obtains bus access and moves a word between the device and memory, updates the address and count, and repeats until completion.",
    why: "يضبط المعالج عملية النقل وتحصل DMA على الناقل وتنقل كلمة ثم تحدّث العنوان والعدد وتكرر العملية حتى الانتهاء.",
    criteria: ["Setup registers", "Bus grant", "Completion interrupt"],
    kind: "Essay",
  },
  {
    id: "draw-dma",
    unit: 10,
    p: 32,
    text: "Sketch the three DMA configurations and identify the link used for device traffic.",
    figure:
      "System bus ↔ Separate DMA and I/O;System bus ↔ Integrated DMA + I/O ↔ Devices;System bus ↔ DMA ↔ I/O bus ↔ Modules",
    answer:
      "Separate DMA and I/O modules exchange data on the system bus. An integrated design uses a local connection. A dedicated I/O bus can connect several modules to one DMA controller.",
    why: "تتبادل الوحدات المنفصلة البيانات عبر ناقل النظام، ويستخدم التصميم المدمج وصلة محلية. يسمح ناقل I/O خاص بتوصيل وحدات متعددة بمتحكم واحد.",
    criteria: ["Separate modules", "Integrated path", "I/O bus"],
    kind: "Essay",
  },
  {
    id: "draw-t11-0",
    unit: 11,
    p: "3-8",
    text: "Draw Flynn’s classification as a 2 × 2 grid. Sketch the control path for SIMD.",
    figure:
      "#           One data   Many data;One instr    SISD       SIMD;Many instr   MISD       MIMD;;One control → PE1(D1), PE2(D2)",
    answer:
      "Use instruction streams as rows and data streams as columns. Each axis can be single or multiple. SIMD broadcasts one instruction stream to units working on separate data.",
    why: "الصفوف لتيارات التعليمات والأعمدة لتيارات البيانات. لكل منهما حالة واحدة أو متعددة. يرسل SIMD نفس التعليمة لوحدات تعمل على بيانات مختلفة.",
    criteria: ["Two axes", "Four classes", "SIMD broadcast"],
    kind: "Essay",
  },
  {
    id: "draw-t11-1",
    unit: 11,
    p: "9-13",
    text: "Draw a bus-based SMP. Identify private caches, shared resources and a bottleneck.",
    figure:
      "CPU 1 ↔ Cache 1 ↔ Shared bus;CPU 2 ↔ Cache 2 ↔ Shared bus;Shared bus ↔ Main memory + I/O",
    answer:
      "Each peer processor has a local cache and reaches shared main memory and I/O through the common interconnection. One operating system schedules the work.",
    why: "لكل معالج نظير Cache خاصة ويصل الجميع إلى الذاكرة وأجهزة I/O عبر وصلة مشتركة. يديرهم نظام تشغيل واحد.",
    criteria: ["Private caches", "Shared bus and RAM", "Contention"],
    kind: "Essay",
  },
  {
    id: "draw-t11-2",
    unit: 11,
    p: "13-15",
    text: "Sketch two cached copies of X. Show why one write creates a coherence problem.",
    figure:
      "Cache 1 (X=1) ↔ Bus ↔ Cache 2 (X=1);CPU 1 writes 2 → Invalidate old copy → CPU 2 reads 2",
    answer:
      "Both processors initially cache the same value. If one updates X and the other continues to use its old copy, their observations disagree.",
    why: "يخزن المعالجان القيمة نفسها أولًا. إذا غيّر أحدهما X واستعمل الآخر النسخة القديمة فستختلف القراءتان.",
    criteria: ["Initial copies", "Write", "Invalidate or update"],
    kind: "Essay",
  },
  {
    id: "draw-t11-3",
    unit: 11,
    p: "16-19",
    text: "Draw a process containing two threads. Which state belongs to each thread?",
    figure:
      "Process → Shared code + data;Thread 1 → PC 1 + registers + stack 1;Thread 2 → PC 2 + registers + stack 2",
    answer:
      "Threads within one process share its address space and resources. Each thread has its own execution position, registers and stack.",
    why: "تتشارك الخيوط في مساحة عناوين العملية ومواردها. لكل خيط عداد برنامج ومسجلات ومكدس خاص.",
    criteria: ["Shared resources", "Private registers", "Separate stacks"],
    kind: "Essay",
  },
  {
    id: "draw-t11-4",
    unit: 11,
    p: "20-24",
    text: "Draw two clusters, one with separate disks and one with shared disks. Explain failover.",
    figure:
      "Disk A ↔ Node A ↔ Node B ↔ Disk B;Node A ↔ Shared disks ↔ Node B;Failed node → Service moves → Surviving node",
    answer:
      "An inter-node link carries coordination messages. A separate-disk cluster must arrange data access or replication for recovery. Shared storage gives both nodes access to the disks.",
    why: "تنقل الوصلة رسائل التنسيق بين العقد. تحتاج الأقراص المنفصلة إلى خطة لإتاحة البيانات أو نسخها، بينما تسمح المشتركة بالوصول من العقدتين.",
    criteria: ["Node link", "Disk ownership", "Failover"],
    kind: "Essay",
  },
  {
    id: "draw-t11-6",
    unit: 11,
    p: "27-28",
    text: "Draw UMA beside NUMA. Trace one local and one remote memory access.",
    figure:
      "UMA CPUs ↔ Shared memory;CPU A ↔ Local RAM A;CPU A ↔ Interconnect ↔ Remote RAM B",
    answer:
      "In UMA, processors see comparable access times to shared memory. In NUMA, memory is physically distributed but addressable in a common address space.",
    why: "في UMA تتقارب أزمنة الوصول للذاكرة. في NUMA تتوزع الذاكرة فعليًا ضمن مساحة عناوين مشتركة.",
    criteria: ["Uniform access", "Local RAM", "Remote path"],
    kind: "Essay",
  },
];
