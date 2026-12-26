export type TopicAid = {
  name: string;
  title: string;
  front: string;
  back: string;
  detail: string;
} & (
  | { steps: string[]; pairs?: never }
  | { steps?: never; pairs: [string, string][] }
);
export const topicAids: Record<string, TopicAid> = {
  "t1-0": {
    name: "Design goals",
    title: "أهداف التصميم",
    front: "متى يكون تصميم الكمبيوتر ناجحًا؟",
    back: "ينفذ الوظائف المطلوبة بالسرعة المحددة وداخل الميزانية.",
    detail: "إذا زادت السرعة وتجاوزنا التكلفة، فالتصميم لم يحقق كل الأهداف.",
    pairs: [
      ["Function", "Required tasks"],
      ["Performance", "Target speed"],
      ["Cost", "Budget limit"],
    ],
  },
  "t1-1": {
    name: "Architecture & organization",
    title: "المعمارية والتنظيم",
    front: "ما القرارات التي تظهر للمبرمج؟",
    back: "تحدد Architecture التعليمات والمسجلات وطرق العنونة. يحدد Organization الدوائر التي تنفذها.",
    detail: "قد يتغير تصميم دائرة الجمع دون تغيير معنى ADD للبرنامج.",
    pairs: [
      ["Architecture", "ADD instruction"],
      ["Organization", "Adder circuit"],
    ],
  },
  "t1-2": {
    name: "Abstraction",
    title: "مستويات التجريد",
    front: "كيف تتحول المسألة إلى عمل تنفذه الدوائر؟",
    back: "نحدد خطوات منتهية وواضحة في خوارزمية، ثم نكتب برنامجًا يترجم إلى تعليمات آلة.",
    detail:
      "تحدد ISA معنى التعليمة وتنفذها المعمارية الدقيقة عبر المنطق والدوائر.",
    steps: ["Problem", "Algorithm", "Program", "Machine code", "Hardware"],
  },
  "t1-3": {
    name: "Design feedback",
    title: "تطور العتاد والبرامج",
    front: "لماذا يتطور الـ Hardware والـ Software معًا؟",
    back: "العتاد الأقوى يسمح ببرامج أفضل. بعد أن يعتادها المستخدمون يطلبون إمكانيات جديدة.",
    detail: "توجه تلك الطلبات التصميم التالي ضمن حدود تقنية التصنيع.",
    steps: [
      "Better hardware",
      "Better software",
      "New demands",
      "Hardware redesign",
    ],
  },
  "t1-4": {
    name: "Stored programs",
    title: "البرنامج المخزّن",
    front: "ما الذي يميز فكرة البرنامج المخزّن؟",
    back: "في نموذج Von Neumann توجد تعليمات البرنامج وبياناته في الذاكرة نفسها.",
    detail:
      "قارن إعداد ENIAC اليدوي بجلب التعليمات المخزنة من الذاكرة في EDSAC.",
    pairs: [
      ["Shared memory", "Code + data"],
      ["CPU", "Fetch and execute"],
    ],
  },
  "t1-5": {
    name: "System components",
    title: "مكونات النظام",
    front: "ما الفرق بين البرنامج والبيانات؟",
    back: "البرنامج تعليمات تحدد ما نفعله، والبيانات هي ما تنفذ عليه التعليمات.",
    detail:
      "مثلًا يقرأ المعالج المدخلات ويعالجها في الذاكرة ويعرض النتيجة. القرص يحتفظ بالملفات المحفوظة.",
    steps: ["Keyboard", "Input", "CPU + RAM", "Output", "Display"],
  },
  "t2-0": {
    name: "System buses",
    title: "نواقل النظام",
    front: "ما الإشارات الثلاث التي تربط المعالج بباقي النظام؟",
    back: "ينقل Address bus العنوان، وData bus البيانات، وControl bus إشارات التحكم.",
    detail:
      "في القراءة يحدد المعالج الموقع ويطلب القراءة ثم تصل البيانات إليه.",
    pairs: [
      ["Address", "Where?"],
      ["Data", "What value?"],
      ["Control", "Read or write?"],
    ],
  },
  "t2-1": {
    name: "Datapath & control",
    title: "مسار البيانات والتحكم",
    front: "من يختار العملية ومن ينفذها؟",
    back: "تختار وحدة التحكم CU العملية ومسارات النقل، وينفذ مسار البيانات العملية في ALU باستخدام المسجلات.",
    detail: "في الجمع تحدد إشارات التحكم المصدر والوجهة وتجمع ALU القيمتين.",
    pairs: [
      ["Control", "Select ADD"],
      ["Datapath", "Registers → ALU → result"],
    ],
  },
  "t2-2": {
    name: "Primary storage",
    title: "التخزين الأساسي",
    front: "لماذا توجد Cache بين المعالج وRAM؟",
    back: "لأن الذاكرة الرئيسية أبطأ من المعالج. تحتفظ Cache بنسخ قريبة من البيانات المطلوبة كثيرًا.",
    detail:
      "إذا وجد المعالج الكلمة فيها يحصل عليها أسرع. ROM تحتفظ بالمحتوى دون طاقة.",
    steps: ["CPU request", "Cache lookup", "On miss · RAM", "Cache fill"],
  },
  "t2-3": {
    name: "Memory paths",
    title: "مسارات الذاكرة",
    front: "كيف تسمح Harvard بوصولين في الوقت نفسه؟",
    back: "هناك مساران منفصلان للتعليمات والبيانات، بينما يتنافسان على مسار مشترك في Von Neumann.",
    detail:
      "يمكن أن تفصل المعمارية المعدلة ذاكرات Cache مع مشاركة الذاكرة الرئيسية.",
    pairs: [
      ["Von Neumann", "Code + data · one path"],
      ["Harvard", "Code path ∥ data path"],
    ],
  },
  "t2-4": {
    name: "Instruction cycle",
    title: "دورة التعليمة",
    front: "ماذا يحدث بين الجلب وكتابة النتيجة؟",
    back: "يفك المعالج التعليمة ويحدد المعاملات وينفذ العملية ويصل للذاكرة إذا احتاج إليها.",
    detail: "يحمل PC عنوان الجلب، ويحتفظ IR بالتعليمة بعد جلبها.",
    steps: ["Fetch", "Decode", "Execute", "Memory if needed", "Write back"],
  },
  "t2-5": {
    name: "Parallel instructions",
    title: "توازي التعليمات",
    front: "كيف يساعد مخزن الجلب المسبق؟",
    back: "يجلب المعالج تعليمات قادمة أثناء معالجة التعليمة الحالية ليقلل وقت الانتظار.",
    detail:
      "يستفيد التنفيذ المتداخل من وجود تعليمات جاهزة ما دامت التبعيات تسمح بذلك.",
    pairs: [
      ["Now", "Execute current"],
      ["In parallel", "Prefetch next"],
      ["Buffer", "Upcoming instructions"],
    ],
  },
  "t3-0": {
    name: "Clock cycles",
    title: "دورات الساعة",
    front: "ماذا تعني سرعة 3 GHz؟",
    back: "ثلاثة مليارات نبضة في الثانية. زمن الدورة مقلوب التردد، أي حوالي ثلث نانوثانية.",
    detail:
      "عدد التعليمات المنجزة يعتمد أيضًا على عدد الدورات التي تستغرقها كل تعليمة.",
    steps: ["3 GHz", "3 × 10⁹ cycles/s", "T = 1 / f", "0.333 ns"],
  },
  "t3-1": {
    name: "CPU performance",
    title: "أداء المعالج والحرارة",
    front: "لماذا يختلف أداء معالجين بنفس التردد؟",
    back: "قد ينفذ أحدهما تعليمات أكثر في الدورة الواحدة أو يستخدم عدة أنوية لأعمال مستقلة.",
    detail:
      "رفع التردد مقيد بالطاقة والحرارة. يسرع Coprocessor مهمة متخصصة، أما Multicore فيجمع عدة أنوية على شريحة.",
    pairs: [
      ["Clock", "Cycles per second"],
      ["IPC", "Instructions per cycle"],
      ["Cores", "Concurrent work"],
    ],
  },
  "t3-2": {
    name: "Latency & throughput",
    title: "الزمن ومعدل الإنجاز",
    front: "لماذا يساعد تداخل دفعات الغسيل؟",
    back: "يمكن غسل دفعة أثناء تجفيف السابقة. يزيد عدد الدفعات المكتملة في الساعة دون تقليل زمن مرور دفعة بكل المراحل.",
    detail:
      "Latency زمن عنصر واحد وThroughput عدد العناصر المكتملة في وحدة الزمن.",
    pairs: [
      ["Load A", "Wash → Dry → Fold"],
      ["Load B", "Wait → Wash → Dry"],
      ["Load C", "Wait → Wait → Wash"],
    ],
  },
  "t3-3": {
    name: "MIPS pipeline",
    title: "خط أنابيب MIPS",
    front: "ما ترتيب مراحل MIPS الخمس؟",
    back: "جلب التعليمة ثم فكها وقراءة المسجلات ثم التنفيذ ثم الذاكرة ثم كتابة النتيجة.",
    detail:
      "زمن تعليمة واحدة عبر خمس مراحل طول كل منها 200 ps هو 1000 ps. بعد الامتلاء المثالي تنتهي تعليمة كل 200 ps.",
    steps: ["IF", "ID", "EX", "MEM", "WB"],
  },
  "t3-4": {
    name: "Pipeline hazards",
    title: "تعارض الموارد والبيانات",
    front: "لماذا قد تتوقف تعليمة مؤقتًا؟",
    back: "قد تتنافس تعليمتان على مورد واحد أو تحتاج إحداهما نتيجة لم تصبح جاهزة.",
    detail:
      "يمكن تكرار المورد أو الانتظار. يمرر Forwarding نتيجة متاحة قبل كتابتها في المسجل.",
    pairs: [
      ["Structural", "Shared resource → stall"],
      ["RAW", "Missing value → forward or stall"],
    ],
  },
  "t3-5": {
    name: "Control hazards",
    title: "تعارض التحكم",
    front: "كيف يتسبب الفرع في ضياع عمل؟",
    back: "قد يجلب المعالج تعليمات من مسار خاطئ قبل معرفة نتيجة الفرع. عندها يتخلص منها.",
    detail:
      "التنبؤ الثابت يستخدم قاعدة محددة والديناميكي يعتمد على السجل السابق. حسم الفرع مبكرًا يقلل العقوبة.",
    steps: ["Branch", "Predict", "Resolve", "Keep or flush"],
  },
  "t4-0": {
    name: "Register roles",
    title: "وظائف المسجلات",
    front: "ما فئات المسجلات المتاحة للمبرمج؟",
    back: "مسجلات عامة ومسجلات بيانات ومسجلات عناوين وأعلام تصف نتائج العمليات.",
    detail: "يخزن SP عنوان قمة المكدس ويمكن للفرع اختبار علم الصفر.",
    pairs: [
      ["GPR", "Flexible"],
      ["DR", "Data"],
      ["Address", "Pointer"],
      ["Flags", "Status"],
    ],
  },
  "t4-1": {
    name: "Execution registers",
    title: "مسجلات التنفيذ",
    front: "ما الفرق بين PC وIR وMAR وMDR؟",
    back: "يحمل PC عنوان التعليمة التالية وIR التعليمة الحالية. يحمل MAR عنوان الذاكرة وMDR البيانات المنقولة.",
    detail:
      "عند الجلب نرسل العنوان ثم نستقبل بتات التعليمة. يسمى MDR أيضًا MBR.",
    steps: ["PC", "MAR", "Memory", "MDR / MBR", "IR"],
  },
  "t4-2": {
    name: "Execution order",
    title: "ترتيب التنفيذ",
    front: "ماذا يفعل معالج Out-of-order عند تأخر معامل؟",
    back: "يمكنه تنفيذ تعليمة لاحقة مستقلة إذا توفرت معاملاتها ووحدة التنفيذ.",
    detail: "لا يسمح ذلك بتجاوز اعتماد حقيقي على قيمة لم تحسب بعد.",
    pairs: [
      ["In order", "I1 → wait for I2 → I3"],
      ["Out of order", "I1 → ready I3 → I2"],
    ],
  },
  "t4-3": {
    name: "Dependencies",
    title: "تبعيات التعليمات",
    front: "لماذا تعد WAR وWAW تبعيات اسمية؟",
    back: "ينشأ التعارض لأن التعليمات تعيد استخدام اسم المسجل. يمكن إزالته بإعادة التسمية.",
    detail: "أما RAW فيحتاج فعلًا إلى القيمة التي أنتجتها التعليمة السابقة.",
    pairs: [
      ["RAW", "Write → Read · value"],
      ["WAR", "Read → Write · name"],
      ["WAW", "Write → Write · name"],
    ],
  },
  "t4-4": {
    name: "Register renaming",
    title: "إعادة تسمية المسجلات",
    front: "ماذا يتتبع جدول RAT؟",
    back: "يربط كل اسم معماري بأحدث مسجل فعلي يحمل نسخته الحالية.",
    detail:
      "تحتفظ التعليمة بوسوم مصادرها السابقة حتى إذا خصصت تعليمة أحدث مسجلًا جديدًا لنفس الاسم.",
    steps: [
      "R1 → P10",
      "Reader takes P10",
      "New writer gets P12",
      "RAT · R1 → P12",
    ],
  },
  "t4-5": {
    name: "Cost of parallelism",
    title: "تكلفة التوازي",
    front: "ما تكلفة كشف سلاسل التعليمات المستقلة؟",
    back: "نحتاج إلى مسجلات فعلية إضافية وجدول تعيين ومنطق لتتبع الاعتماد.",
    detail: "يسمح ذلك بتنفيذ متوازٍ أكبر مقابل مساحة وطاقة وتعقيد أعلى.",
    pairs: [
      ["Benefit", "More independent work"],
      ["Cost", "Storage + logic + power"],
    ],
  },
  "t5-0": {
    name: "ISA",
    title: "معمارية مجموعة التعليمات",
    front: "ماذا تحدد ISA؟",
    back: "هي الواجهة بين البرامج والعتاد. تحدد العمليات والمسجلات وأنواع البيانات وطرق الوصول للمعاملات.",
    detail: "يمكن لأكثر من تصميم داخلي تنفيذ مجموعة التعليمات نفسها.",
    steps: ["Software", "ISA contract", "Microarchitecture"],
  },
  "t5-1": {
    name: "Instruction fields",
    title: "حقول التعليمة",
    front: "كيف نقرأ ADD r0, r1, r2؟",
    back: "العملية جمع. نقرأ r1 وr2 ونضع الناتج في r0 وفق ترتيب المعاملات في المحاضرة.",
    detail: "ميّز بين رمز العملية وحقول المصادر والوجهة.",
    pairs: [
      ["Opcode", "ADD"],
      ["Sources", "r1 + r2"],
      ["Destination", "r0"],
    ],
  },
  "t5-2": {
    name: "Program counter",
    title: "تتبّع عداد البرنامج",
    front: "كيف يتغير PC عند الفرع؟",
    back: "عند تحقق الشرط يحمل عنوان الهدف وإلا يستمر إلى التعليمة التالية بالترتيب.",
    detail:
      "في مثال الفرع عند 0x10C، عنوان الهدف 0x114 والعنوان المتتابع 0x110.",
    pairs: [
      ["Taken", "0x10C → 0x114"],
      ["Not taken", "0x10C → 0x110"],
    ],
  },
  "t5-3": {
    name: "Stack & accumulator",
    title: "المكدس والمجمّع",
    front: "لماذا لا تحتاج ADD في المكدس لعناوين صريحة؟",
    back: "المعاملان هما أعلى عنصرين. تسحبهما العملية وتدفع الناتج إلى القمة.",
    detail: "يستخدم نموذج Accumulator المجمّع ضمنيًا ويذكر عادة معاملًا واحدًا.",
    pairs: [
      ["Stack", "Pop A, B → push A+B"],
      ["Accumulator", "AC ← AC + M[X]"],
    ],
  },
  "t5-4": {
    name: "Operand storage",
    title: "موقع المعاملات",
    front: "كيف يختلف Load/store عن Register-memory؟",
    back: "في الأول الحساب على المسجلات فقط ويلزم نقل مستقل للذاكرة. في الثاني قد تقرأ التعليمة الحسابية معاملًا من الذاكرة.",
    detail:
      "في نموذج Memory-memory في المحاضرة تكون المعاملات كلها في الذاكرة.",
    pairs: [
      ["Load/store", "R + R"],
      ["Register-memory", "R + M"],
      ["Memory-memory", "M + M"],
    ],
  },
  "t5-5": {
    name: "RISC & CISC",
    title: "مقارنة RISC وCISC",
    front: "كيف يختلف النموذجان في التعقيد؟",
    back: "يميل RISC لتعليمات أبسط ومنتظمة وقد يحتاج عددًا أكبر منها. يدمج CISC خطوات أكثر في تعليمة واحدة.",
    detail:
      "في مثال الضرب نحتاج عمليتي نقل وضربًا وتخزينًا في RISC مقابل تعليمة واحدة في CISC. عدد التعليمات وحده لا يحدد الزمن.",
    pairs: [
      ["RISC example", "Move → Move → Multiply → Store"],
      ["CISC example", "Memory multiply"],
    ],
  },
  "t5-6": {
    name: "Memory addressing",
    title: "عنونة الذاكرة",
    front: "كيف نحدد قيمة المعامل من الحقل A؟",
    back: "في Immediate القيمة هي A، وفي Direct نقرأ الموقع A، وفي Indirect نقرأ منه عنوانًا آخر ثم نقرأ القيمة.",
    detail:
      "عدّ مرات الوصول للبيانات دون جلب التعليمة. هي صفر ثم واحدة ثم اثنتان.",
    pairs: [
      ["Immediate", "A"],
      ["Direct", "M[A]"],
      ["Indirect", "M[M[A]]"],
    ],
  },
  "t5-7": {
    name: "Register addressing",
    title: "العنونة بالمسجلات",
    front: "متى يكون المسجل مؤشرًا؟",
    back: "في العنونة غير المباشرة يحمل المسجل عنوان المعامل، وفي المباشرة بالمسجل يحمل القيمة نفسها.",
    detail:
      "يمكن جمع فهرس مع قاعدة للوصول إلى عنصر مصفوفة. يشير SP إلى قمة المكدس.",
    pairs: [
      ["Register", "R"],
      ["Register indirect", "M[R]"],
      ["Indexed", "M[A + R]"],
      ["Stack", "M[SP]"],
    ],
  },
  "t7-0": {
    name: "Locality",
    title: "محلية الوصول",
    front: "لماذا تستفيد الحلقات والمصفوفات من Cache؟",
    back: "المحلية الزمنية تعني تكرار الوصول لنفس الموقع والمكانية تعني الوصول لجيرانه.",
    detail: "يفيد الاحتفاظ بعدّاد الحلقة وجلب عناصر المصفوفة في كتلة واحدة.",
    pairs: [
      ["Temporal", "12 → 12 → 12"],
      ["Spatial", "12 → 13 → 14"],
    ],
  },
  "t7-1": {
    name: "Address units",
    title: "وحدات العنونة",
    front: "هل حجم الكلمة يساوي وحدة العنونة ووحدة النقل؟",
    back: "لا. الكلمة وحدة المعالجة الطبيعية، ووحدة العنونة أصغر موقع له عنوان، ووحدة النقل كمية البيانات في عملية واحدة.",
    detail:
      "عدد المواقع يساوي 2 مرفوعة لعدد بتات العنوان. اضربه في حجم الموقع لحساب السعة.",
    steps: ["12 address bits", "4096 locations", "4 bytes each", "16 KiB"],
  },
  "t7-2": {
    name: "Memory timing",
    title: "توقيت الذاكرة",
    front: "لماذا قد يزيد زمن الدورة عن زمن الوصول؟",
    back: "قد تحتاج الذاكرة فترة استعادة قبل السماح بعملية جديدة.",
    detail:
      "اجمع زمن الوصول والاستعادة ثم خذ مقلوب زمن الدورة لحساب أقصى معدل للعمليات.",
    steps: ["40 ns access", "10 ns recovery", "50 ns cycle", "20 M cycles/s"],
  },
  "t7-3": {
    name: "Memory hierarchy",
    title: "هرم الذاكرة",
    front: "ماذا يتغير كلما نزلنا في الهرم؟",
    back: "تزداد السعة وزمن الوصول وتنخفض تكلفة البت وتكرار وصول المعالج عادةً.",
    detail: "نضع البيانات الأكثر استخدامًا بالقرب من المعالج.",
    steps: ["Registers", "L1 / L2 cache", "Main memory", "Secondary storage"],
  },
  "t7-4": {
    name: "Cache reads",
    title: "القراءة من Cache",
    front: "ماذا يحدث عند Cache miss؟",
    back: "تجلب الذاكرة الأدنى الكتلة المطلوبة، ثم نحفظها في سطر ونرسل الكلمة إلى المعالج.",
    detail:
      "قد يتزامن ملء السطر وتسليم البيانات. في حالة Hit تصل الكلمة محليًا.",
    pairs: [
      ["Hit", "Cache → CPU"],
      ["Miss", "RAM block → Cache + CPU"],
    ],
  },
  "t7-5": {
    name: "Address translation",
    title: "ترجمة العناوين",
    front: "أين تقع Cache المنطقية والفعلية بالنسبة إلى MMU؟",
    back: "تبحث المنطقية بالعنوان الافتراضي قبل الترجمة والفعلية بالعنوان الناتج بعدها.",
    detail:
      "قد تتطابق العناوين الافتراضية لعمليتين مختلفتين فيلزم التمييز بينهما.",
    pairs: [
      ["Logical", "CPU → Cache → MMU"],
      ["Physical", "CPU → MMU → Cache"],
    ],
  },
  "t8-0": {
    name: "Memory cell",
    title: "خلية الذاكرة",
    front: "ماذا تخزن الخلية؟",
    back: "بتًا واحدًا في إحدى حالتين. نختار الخلية ونحدد القراءة أو الكتابة.",
    detail: "القراءة تكشف الحالة والكتابة تضبطها حسب قيمة الإدخال.",
    steps: ["Select cell", "Read or write", "Bit · 0 or 1"],
  },
  "t8-1": {
    name: "RAM",
    title: "أنواع RAM",
    front: "لماذا تحتاج DRAM للإنعاش رغم وجود الكهرباء؟",
    back: "تتسرب الشحنة من المكثف بمرور الوقت. تستخدم SRAM دائرة ثابتة تحتفظ بالحالة مع وجود الطاقة.",
    detail:
      "تناسب SRAM السريعة ذاكرة Cache وتناسب DRAM الأعلى كثافة الذاكرة الرئيسية.",
    pairs: [
      ["SRAM", "Flip-flop · no refresh"],
      ["DRAM", "Capacitor · refresh"],
    ],
  },
  "t8-2": {
    name: "ROM",
    title: "أنواع ROM",
    front: "كيف تختلف طرق برمجة ومسح ROM؟",
    back: "يبرمج Mask ROM عند التصنيع وPROM مرة واحدة بعده. يمسح EPROM بالأشعة فوق البنفسجية وEEPROM كهربائيًا.",
    detail: "يمكن تعديل بايتات منفردة في EEPROM.",
    pairs: [
      ["Mask ROM", "Factory"],
      ["PROM", "Once"],
      ["EPROM", "UV"],
      ["EEPROM", "Electrical"],
    ],
  },
  "t8-3": {
    name: "Memory errors",
    title: "أخطاء الذاكرة",
    front: "ما الفرق بين العطل الدائم والخطأ العابر؟",
    back: "العطل الدائم تلف مادي مستمر، والخطأ العابر يغير المحتوى دون تلف دائم.",
    detail: "مسافة Hamming عدد المواضع المختلفة. احسب XOR ثم عدّ الواحدات.",
    steps: ["10010101 ⊕ 10011001", "00001100", "Distance = 2"],
  },
  "t8-4": {
    name: "Check positions",
    title: "مواضع الفحص",
    front: "لماذا نحتاج إلى 2ᴷ ≥ M + K + 1؟",
    back: "نحتاج احتمالًا لكل بت بيانات ولكل بت فحص واحتمالًا لعدم وجود خطأ.",
    detail: "لثمانية بتات بيانات نحتاج أربعة بتات فحص في مواضع قوى العدد 2.",
    pairs: [
      ["Checks", "1, 2, 4, 8"],
      ["Data", "3, 5, 6, 7, 9, 10, 11, 12"],
      ["Total", "8 + 4 = 12"],
    ],
  },
  "t8-5": {
    name: "Syndrome",
    title: "تحديد الخطأ",
    front: "كيف تحدد المتلازمة 0110 البت المتغير؟",
    back: "قيمة 0110 هي 6 وهو موضع D3 في الكلمة المشفرة. نقلب البت السادس لتصحيح خطأ واحد.",
    detail: "رتّب بتات الفحص من C8 إلى C1 ثم احسب XOR بين المخزن والمحسوب.",
    steps: ["0111 ⊕ 0001", "0110", "Position 6", "Flip D3"],
  },
  "t8-6": {
    name: "SDRAM & DDR",
    title: "النقل المتزامن",
    front: "كيف تنقل DDR بيانات أكثر في الدورة؟",
    back: "تنقل عند الحافتين الصاعدة والهابطة للساعة.",
    detail: "عند نفس التردد تكون فرص النقل ضعف النقل عند حافة واحدة.",
    pairs: [
      ["SDR", "↑ one transfer"],
      ["DDR", "↑ ↓ two transfers"],
    ],
  },
  "t8-7": {
    name: "Flash",
    title: "الذاكرة غير المتطايرة",
    front: "كيف يختلف مسح Flash عن تحديث EEPROM؟",
    back: "تمسح Flash كتلة كاملة بينما تسمح EEPROM بالتعديل على مستوى البايت.",
    detail:
      "يؤثر ذلك في كمية البيانات التي يجب التعامل معها عند تغيير قيمة صغيرة.",
    pairs: [
      ["EEPROM", "Byte erase"],
      ["Flash", "Block erase"],
    ],
  },
  "t10-0": {
    name: "Peripherals",
    title: "الأجهزة الطرفية",
    front: "ما الذي يربط الجهاز الطرفي بالنظام؟",
    back: "تربطه وحدة I/O عبر إشارات تحكم وحالة وبيانات.",
    detail: "يحول Transducer شكل الإشارة ويحتفظ Buffer بالبيانات مؤقتًا.",
    steps: ["System bus", "I/O module", "Device interface", "Transducer"],
  },
  "t10-1": {
    name: "I/O buffering",
    title: "التخزين المؤقت",
    front: "لماذا نستخدم Buffer في وحدة الإدخال والإخراج؟",
    back: "للتوفيق بين سرعة الجهاز وسرعة النظام.",
    detail: "تنظم الوحدة التوقيت وتفك العنوان وتتبادل البيانات وتكشف الأخطاء.",
    steps: ["Slow device", "Buffer", "Fast system bus"],
  },
  "t10-2": {
    name: "Transfer techniques",
    title: "طرق نقل البيانات",
    front: "من ينقل البيانات في طرق I/O المختلفة؟",
    back: "ينقل المعالج البيانات بنفسه عند الاستطلاع أو المقاطعة، ويتولى متحكم DMA نقل الكتلة بعد الإعداد.",
    detail: "تسمح المقاطعة بتنفيذ عمل آخر أثناء الانتظار.",
    pairs: [
      ["Programmed", "CPU polls + moves"],
      ["Interrupt", "Device signals · CPU moves"],
      ["DMA", "Controller moves block"],
    ],
  },
  "t10-3": {
    name: "I/O addresses",
    title: "عناوين الأجهزة",
    front: "كيف تصل تعليمة ذاكرة عادية إلى جهاز؟",
    back: "في Memory-mapped I/O تشارك مسجلات الأجهزة الذاكرة في فضاء العناوين.",
    detail: "تستخدم Isolated I/O فضاء منفصلًا وتعليمات خاصة.",
    pairs: [
      ["Memory-mapped", "Shared addresses · LOAD/STORE"],
      ["Isolated", "Separate ports · IN/OUT"],
    ],
  },
  "t10-4": {
    name: "Interrupts",
    title: "معالجة المقاطعة",
    front: "ماذا يلزم لاستكمال البرنامج بعد المقاطعة؟",
    back: "نحفظ عنوان الرجوع وحالة المعالج وأي مسجلات سيغيرها روتين الخدمة.",
    detail: "بعد الخدمة نستعيد السياق ونستأنف التنفيذ.",
    steps: ["Interrupt", "Save PC + state", "Run handler", "Restore", "Resume"],
  },
  "t10-5": {
    name: "DMA",
    title: "النقل المباشر",
    front: "ماذا يحدد المعالج لمتحكم DMA؟",
    back: "يحدد الجهاز واتجاه النقل وعنوان الذاكرة وعدد الوحدات.",
    detail:
      "قد يستعير DMA دورة من الناقل فينتظر المعالج إذا احتاجه في نفس الوقت.",
    steps: [
      "CPU configures DMA",
      "Bus grant",
      "Block transfer",
      "Completion interrupt",
    ],
  },
  "t10-6": {
    name: "Interfaces",
    title: "واجهات التوصيل",
    front: "كيف تختلف واجهات الأجهزة؟",
    back: "تختلف في التوصيل وطريقة التنظيم والوسط المستخدم.",
    detail:
      "يستخدم USB موزعات، وPCIe وصلات نقطة لنقطة، وEthernet سلكي وWi-Fi لاسلكي في الأمثلة.",
    pairs: [
      ["USB", "Host + hubs"],
      ["PCIe", "Point to point"],
      ["Ethernet", "Wired"],
      ["Wi-Fi", "Wireless"],
    ],
  },
  "t11-0": {
    name: "Flynn",
    title: "تصنيف فلين",
    front: "ما الذي نعده لتحديد نوع التوازي؟",
    back: "نعد مسارات التعليمات ثم مسارات البيانات. يرمز S لواحد وM لعدة مسارات.",
    detail: "تطبيق عملية موحدة على عناصر كثيرة مثال SIMD.",
    pairs: [
      ["SISD", "1 instruction · 1 data"],
      ["SIMD", "1 instruction · many data"],
      ["MISD", "Many instructions · 1 data"],
      ["MIMD", "Many instructions · many data"],
    ],
  },
  "t11-1": {
    name: "SMP",
    title: "المعالجة المتماثلة",
    front: "ما معنى التماثل في SMP؟",
    back: "معالجات متكافئة تشترك في الذاكرة وموارد الإدخال والإخراج ويديرها نظام تشغيل واحد.",
    detail:
      "يمكن توزيع المهام بينها واستمرار العمل بأداء أقل عند تعطل معالج إذا سمح النظام.",
    pairs: [
      ["CPU 1", "Shared RAM + I/O"],
      ["CPU 2", "Shared RAM + I/O"],
      ["OS", "Schedules both"],
    ],
  },
  "t11-2": {
    name: "Coherence",
    title: "اتساق الذاكرة المخبئية",
    front: "كيف يسبب وجود Cache خاصة بكل معالج مشكلة؟",
    back: "قد تحتوي ذاكرتان على نسختين من الكلمة نفسها وتتغير إحداهما فقط.",
    detail: "يلزم تحديث النسخ أو إبطال النسخة القديمة قبل استخدامها.",
    steps: [
      "Both cache X = 1",
      "CPU 1 writes X = 2",
      "Invalidate stale copy",
      "CPU 2 reads 2",
    ],
  },
  "t11-3": {
    name: "Threads",
    title: "خيوط التنفيذ",
    front: "لماذا يكون التبديل بين خيطين في العملية نفسها أقل كلفة؟",
    back: "يتشارك الخيطان الموارد وفضاء العناوين ولكل منهما سياقه ومكدسه.",
    detail: "نبدل حالة التنفيذ مع الاحتفاظ بموارد العملية المشتركة.",
    pairs: [
      ["Process", "Shared resources"],
      ["Thread A", "Stack A + context"],
      ["Thread B", "Stack B + context"],
    ],
  },
  "t11-4": {
    name: "Clusters",
    title: "العناقيد",
    front: "ما العقدة في Cluster؟",
    back: "حاسوب مستقل يتعاون مع حواسيب أخرى عبر شبكة.",
    detail:
      "يمكن لعقدة بديلة تولي الخدمة عند العطل إذا توافرت البيانات والموارد اللازمة.",
    steps: [
      "Active node",
      "Failure detected",
      "Failover",
      "Standby takes over",
    ],
  },
  "t11-5": {
    name: "Parametric computing",
    title: "تقسيم الحساب",
    front: "متى نستخدم Parametric computing؟",
    back: "عند تكرار البرنامج نفسه بمدخلات مختلفة مع استقلال التجارب.",
    detail: "نوزع قيم المعاملات على العقد ثم نجمع النتائج.",
    pairs: [
      ["Node A", "Run with x = 1"],
      ["Node B", "Run with x = 2"],
      ["Node C", "Run with x = 3"],
    ],
  },
  "t11-6": {
    name: "UMA & NUMA",
    title: "الوصول إلى الذاكرة",
    front: "ما الذي يتغير من UMA إلى NUMA؟",
    back: "يظل فضاء العناوين مشتركًا لكن زمن الوصول يعتمد على موقع البيانات في NUMA.",
    detail: "ضع البيانات المستخدمة بكثرة بالقرب من المعالج الذي يحتاجها.",
    pairs: [
      ["UMA", "Local time ≈ remote time"],
      ["NUMA", "Local faster than remote"],
    ],
  },
};
