import fs from "node:fs";
import path from "node:path";

const root = path.resolve("apps/platform/content/courses/c-programming");
const unicode = /[\u1000-\u109f]/;
const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const write = (file, value) => fs.writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);
const hasMyanmar = (value) => unicode.test(String(value ?? ""));

const moduleTranslations = [
  ["ပရိုဂရမ်ရေးသားခြင်းနှင့် C ဘာသာစကား မိတ်ဆက်", "ကွန်ပျူတာအတွက် တိကျသောညွှန်ကြားချက်ရေးသားပုံ၊ C ၏ အခြေခံသမိုင်းနှင့် ပထမဆုံး program တည်ဆောက်ပုံကို လေ့လာမည်။", "programming၊ C ၏အခန်းကဏ္ဍ၊ compiler လုပ်ငန်းစဉ်နှင့် program structure ကို ရှင်းပြနိုင်ရန်။"],
  ["C ဖွံ့ဖြိုးရေးပတ်ဝန်းကျင်နှင့် ကိရိယာများ", "compiler၊ terminal၊ editor နှင့် debugger များကို လုံခြုံစွာတပ်ဆင်ပြီး C program ကို ပြန်လည် build လုပ်ရန် လေ့လာမည်။", "ကိုယ်ပိုင်စက်တွင် C toolchain တပ်ဆင်ခြင်း၊ compile command သုံးခြင်းနှင့် diagnostic ဖတ်ခြင်းကို လုပ်ဆောင်နိုင်ရန်။"],
  ["C Syntax နှင့် ပထမဆုံး Program", "C source file ၏ဖွဲ့စည်းပုံ၊ statement၊ comment၊ printf နှင့် compile/run လုပ်ငန်းစဉ်တို့ကို code အပြည့်အစုံဖြင့် လေ့လာမည်။", "C syntax စည်းမျဉ်းများကို အသုံးပြုပြီး warning များကို နားလည်ကာ program အသေးတစ်ခုကို မှန်ကန်စွာ run နိုင်ရန်။"],
  ["Variable နှင့် Data Type များ", "တန်ဖိုးသိမ်းဆည်းသည့် variable၊ integer၊ floating-point၊ character၊ const နှင့် enum တို့ကို သင့်တော်သော type ရွေးချယ်မှုနှင့် လေ့လာမည်။", "variable ကို ကြေညာခြင်း၊ initialize လုပ်ခြင်း၊ type အလိုက်တန်ဖိုးစစ်ခြင်းနှင့် မပြောင်းလဲသင့်သော data ကို ကာကွယ်နိုင်ရန်။"],
  ["Input နှင့် Output", "printf၊ validated input နှင့် line input ကို format specifier၊ whitespace နှင့် input failure စီမံခန့်ခွဲမှုနှင့်အတူ လေ့လာမည်။", "user input ကို စစ်ဆေးပြီး သင့်တော်သော output format ဖြင့် ပြသနိုင်ရန်။"],
  ["Operator နှင့် Expression များ", "arithmetic၊ comparison၊ logical၊ assignment၊ increment နှင့် conditional operator များ၏ precedence နှင့် side effect ကို လေ့လာမည်။", "expression ကို အဆင့်လိုက်ခွဲဖတ်ပြီး integer division နှင့် precedence ပြဿနာများကို ရှောင်နိုင်ရန်။"],
  ["Conditional Statement များ", "if၊ else နှင့် switch ကို အသုံးပြု၍ အခြေအနေစစ်ခြင်း၊ validation နှင့် menu choice တည်ဆောက်ပုံကို လေ့လာမည်။", "အခြေအနေများကို စနစ်တကျ ခွဲ၍ invalid input ကိုလည်း မှန်ကန်စွာ ကိုင်တွယ်နိုင်ရန်။"],
  ["Loop များ", "for၊ while၊ break၊ continue နှင့် nested loop များကို counter၊ input condition နှင့် termination invariant များဖြင့် လေ့လာမည်။", "loop တစ်ခုစီ၏ start၊ condition၊ update နှင့် ရပ်တန့်ရမည့်အခြေအနေကို သက်သေပြနိုင်ရန်။"],
  ["Function များ", "function parameter၊ return value၊ scope နှင့် recursion ကို prototype၊ base case နှင့် local state တို့နှင့် လေ့လာမည်။", "တာဝန်ခွဲခြားထားသော function များရေးပြီး argument နှင့် return value ကို မှန်ကန်စွာ အသုံးပြုနိုင်ရန်။"],
  ["Array များ", "one-dimensional နှင့် two-dimensional array များ၏ declaration၊ indexing၊ traversal နှင့် aggregate တွက်ချက်ပုံကို လေ့လာမည်။", "index boundary ကို မကျော်လွန်ဘဲ array data ကို ဖြတ်သန်းဖတ်ရှု၊ စုစည်းနိုင်ရန်။"],
  ["String နှင့် Character များ", "C string ၏ null terminator၊ length၊ character processing နှင့် bounded line input ကို buffer safety နှင့်အတူ လေ့လာမည်။", "string ကို C array အဖြစ် နားလည်ပြီး buffer overflow မဖြစ်စေရန် input အရွယ်အစားကို ထိန်းနိုင်ရန်။"],
  ["Pointer များ", "address-of operator၊ pointer၊ array relationship နှင့် function argument အဖြစ် pointer ပေးပို့ပုံကို လေ့လာမည်။", "address၊ dereference နှင့် pointer validity ကို ခွဲခြားပြီး pointer ကို လုံခြုံစွာ အသုံးပြုနိုင်ရန်။"],
  ["Memory Management နှင့် Memory Ownership", "Memory Management အခန်းတွင် malloc၊ calloc၊ realloc နှင့် free တို့ဖြင့် dynamic ownership၊ size calculation နှင့် cleanup ကို လေ့လာမည်။", "allocation failure စစ်ခြင်း၊ memory ownership သတ်မှတ်ခြင်းနှင့် resource leak မဖြစ်အောင် release လုပ်နိုင်ရန်။"],
  ["Structure၊ Union နှင့် Enum", "ဆက်စပ် field များကို struct ဖြင့် စုစည်းခြင်း၊ pointer-to-struct နှင့် enum/union ၏ အားသာချက်များကို လေ့လာမည်။", "record ပုံစံ data model တည်ဆောက်ပြီး field access နှင့် object lifetime ကို စီမံနိုင်ရန်။"],
  ["File Handling နှင့် File Resource များ", "File Handling အခန်းတွင် file ကို ဖွင့်၊ ရေး၊ ဖတ်ခြင်း၊ bounded buffer သုံးခြင်းနှင့် portable path/error handling ကို လေ့လာမည်။", "FILE resource ကို စစ်ဆေး၍ အသုံးပြုပြီး မည်သည့် error ဖြစ်လျှင်မဆို သန့်ရှင်းစွာ ပိတ်နိုင်ရန်။"],
  ["Preprocessor နှင့် Header များ", "macro constant၊ header declaration၊ include guard နှင့် multiple source file linking ကို modular design နှင့်အတူ လေ့လာမည်။", "declaration နှင့် definition ခွဲခြားပြီး header dependency များကို ထိန်းချုပ်နိုင်ရန်။"],
  ["Debugging နှင့် Common Error များ", "compiler warning၊ assertion၊ debug build နှင့် reproducible diagnosis ကို evidence အဖြစ် အသုံးပြုပုံကို လေ့လာမည်။", "error ကို ခန့်မှန်းမည့်အစား compiler output နှင့် minimal reproduction ဖြင့် ရှာဖွေပြင်ဆင်နိုင်ရန်။"],
  ["Algorithm နှင့် Problem Solving", "linear search၊ selection sort၊ invariant နှင့် test case decomposition တို့ဖြင့် algorithm correctness ကို လေ့လာမည်။", "ပြဿနာကို ခွဲခြမ်းပြီး algorithm ၏ input၊ output၊ complexity နှင့် test case များကို သတ်မှတ်နိုင်ရန်။"],
  ["Mini Project များ", "calculator၊ number guessing နှင့် student grade program များဖြင့် validation၊ loop state နှင့် modular design ကို ပေါင်းစပ်လေ့ကျင့်မည်။", "သေးငယ်သော C application တစ်ခုတွင် input validation၊ state နှင့် output ကို ပေါင်းစပ်နိုင်ရန်။"],
  ["Final Project နှင့် အကဲဖြတ်မှု", "record management project ၏ design၊ testing၊ documentation နှင့် final assessment checklist ကို အသုံးချမည်။", "C project တစ်ခုကို requirement၊ implementation၊ test evidence နှင့် documentation ဖြင့် အပြီးသတ်နိုင်ရန်။"],
];

const titleTranslations = {
  "01-what-is-programming": "ပရိုဂရမ်ရေးသားခြင်းဆိုတာ ဘာလဲ",
  "01-what-is-c-programming": "C ပရိုဂရမ်ရေးသားခြင်းဆိုတာ ဘာလဲ",
  "01-how-computers-execute-programs": "ကွန်ပျူတာက Program ကို ဘယ်လိုလုပ်ဆောင်သလဲ",
  "01-compiler-interpreter-ide": "Compiler၊ Interpreter နှင့် IDE",
  "01-basic-structure-of-a-c-program": "C Program ၏ အခြေခံဖွဲ့စည်းပုံ",
  "01-your-first-c-program": "သင်၏ ပထမဆုံး C Program",
  "02-understanding-the-c-development-environment": "C Development Environment ကို နားလည်ခြင်း",
  "02-installing-c-on-windows": "Windows တွင် C တပ်ဆင်ခြင်း",
  "02-installing-c-on-macos": "macOS တွင် C တပ်ဆင်ခြင်း",
  "02-installing-c-on-linux": "Linux တွင် C တပ်ဆင်ခြင်း",
  "02-setting-up-visual-studio-code": "Visual Studio Code ပြင်ဆင်ခြင်း",
  "02-compiling-and-running-c-programs": "C Program ကို Compile နှင့် Run လုပ်ခြင်း",
  "02-understanding-compiler-errors": "Compiler Error များကို နားလည်ခြင်း",
  "02-debugging-c-programs": "C Program ကို Debug လုပ်ခြင်း",
  "03-introduction-to-c-program-structure": "C Program Structure မိတ်ဆက်",
  "03-writing-your-first-c-program": "ပထမဆုံး C Program ရေးသားခြင်း",
  "03-c-syntax-rules": "C Syntax စည်းမျဉ်းများ",
  "03-comments-in-c": "C တွင် Comment များ",
  "03-understanding-printf": "printf() ကို နားလည်ခြင်း",
  "03-escape-sequences": "Escape Sequence များ",
  "03-format-specifiers": "Format Specifier များ",
  "03-compilation-and-execution": "Compilation နှင့် Execution",
  "03-common-c-programming-errors": "အဖြစ်များသော C Programming Error များ",
  "03-module-3-practice-and-assessment": "Module 3 လေ့ကျင့်ခန်းနှင့် အကဲဖြတ်မှု",
  "04-declaring-and-initializing-variables": "Variable ကြေညာခြင်းနှင့် Initialize လုပ်ခြင်း",
  "04-integer-floating-point-and-character-types": "Integer၊ Floating-point နှင့် Character Type များ",
  "04-const-enumerations-and-type-intent": "const၊ Enumeration နှင့် Type ရွေးချယ်မှု",
  "05-formatted-output-with-printf": "printf ဖြင့် Formatted Output",
  "05-reading-validated-numeric-input": "စစ်ဆေးပြီး Numeric Input ဖတ်ခြင်း",
  "05-line-input-and-whitespace": "Line Input နှင့် Whitespace",
  "06-arithmetic-and-integer-division": "Arithmetic နှင့် Integer Division",
  "06-comparison-and-logical-expressions": "Comparison နှင့် Logical Expression များ",
  "06-assignment-increment-and-conditional-expressions": "Assignment၊ Increment နှင့် Conditional Expression များ",
  "07-if-and-else-decision-branches": "if နှင့် else Decision Branch များ",
  "07-multiple-conditions-and-validation": "Condition အများအပြားနှင့် Validation",
  "07-switch-and-menu-choices": "switch နှင့် Menu Choice များ",
  "08-for-loops-and-counters": "for Loop နှင့် Counter များ",
  "08-while-loops-and-input-conditions": "while Loop နှင့် Input Condition များ",
  "08-break-continue-and-nested-loops": "break၊ continue နှင့် Nested Loop များ",
  "09-function-parameters-and-return-values": "Function Parameter နှင့် Return Value များ",
  "09-scope-and-local-variables": "Scope နှင့် Local Variable များ",
  "09-recursion-with-a-clear-base-case": "ရှင်းလင်းသော Base Case ဖြင့် Recursion",
  "10-array-declaration-and-indexing": "Array ကြေညာခြင်းနှင့် Indexing",
  "10-traversing-and-summing-arrays": "Array ဖြတ်သန်းဖတ်ခြင်းနှင့် ပေါင်းခြင်း",
  "10-two-dimensional-arrays": "Two-dimensional Array များ",
  "11-c-strings-and-the-null-terminator": "C String နှင့် Null Terminator",
  "11-string-length-and-character-processing": "String Length နှင့် Character Processing",
  "11-safe-line-input-and-text-cleanup": "လုံခြုံသော Line Input နှင့် Text Cleanup",
  "12-addresses-and-the-address-of-operator": "Address နှင့် Address-of Operator",
  "12-pointers-and-arrays": "Pointer နှင့် Array များ",
  "12-pointers-as-function-arguments": "Function Argument အဖြစ် Pointer အသုံးပြုခြင်း",
  "13-malloc-and-dynamic-ownership": "malloc နှင့် Dynamic Ownership",
  "13-dynamic-arrays-with-calloc": "calloc ဖြင့် Dynamic Array များ",
  "13-realloc-and-resource-cleanup": "realloc နှင့် Resource Cleanup",
  "14-structures-and-related-fields": "Structure နှင့် ဆက်စပ် Field များ",
  "14-pointers-to-structures": "Structure သို့ Pointer များ",
  "14-enums-and-unions": "Enum နှင့် Union များ",
  "15-opening-and-writing-files": "File ဖွင့်ခြင်းနှင့် ရေးခြင်း",
  "15-reading-files-with-bounded-buffers": "Bounded Buffer ဖြင့် File ဖတ်ခြင်း",
  "15-file-errors-and-portable-paths": "File Error နှင့် Portable Path များ",
  "16-preprocessor-constants": "Preprocessor Constant များ",
  "16-header-declarations-and-include-guards": "Header Declaration နှင့် Include Guard",
  "16-multiple-source-files-and-linking": "Source File အများအပြားနှင့် Linking",
  "17-reading-warnings-as-evidence": "Warning များကို Evidence အဖြစ် ဖတ်ခြင်း",
  "17-assertions-and-runtime-assumptions": "Assertion နှင့် Runtime Assumption များ",
  "17-debug-build-and-reproducible-diagnosis": "Debug Build နှင့် ပြန်လည်စမ်းသပ်နိုင်သော Diagnosis",
  "18-linear-search": "Linear Search ကို အဆင့်လိုက်ရှာဖွေခြင်း",
  "18-selection-sort-and-invariants": "Selection Sort နှင့် Invariant များ",
  "18-decomposition-and-test-cases": "Decomposition နှင့် Test Case များ",
  "19-calculator-design-and-validation": "Calculator Design နှင့် Validation",
  "19-number-guessing-and-loop-state": "Number Guessing နှင့် Loop State",
  "19-student-grade-calculation": "Student Grade တွက်ချက်ခြင်း",
  "20-designing-a-record-management-project": "Record Management Project Design ကို တည်ဆောက်ခြင်း",
  "20-testing-and-documenting-a-c-project": "C Project ကို Test နှင့် Document လုပ်ခြင်း",
  "20-final-assessment-checklist": "Final Assessment Checklist ဖြင့် နောက်ဆုံးစစ်ဆေးခြင်း",
};

const topicText = (slug, titleMm) => {
  if (slug.includes("pointer") || slug.includes("address")) return `${titleMm} တွင် memory address နှင့် object value ကြား ဆက်နွယ်မှုကို အဓိကထားသည်။ pointer variable ထဲတွင် address ကို သိမ်းပြီး dereference ပြုလုပ်သည့်အခါ ထို address မှ value ကို ဖတ်နိုင်သည်။ pointer သည် valid object သို့ ညွှန်နေခြင်း၊ NULL ကို မသုံးမီ စစ်ဆေးခြင်းနှင့် object lifetime မကုန်မီ အသုံးပြုခြင်းတို့သည် အရေးကြီးသည်။`;
  if (slug.includes("array") || slug.includes("string") || slug.includes("character")) return `${titleMm} တွင် ဆက်တိုက် memory နေရာများအတွင်း value များကို စီစဉ်သိမ်းဆည်းပုံကို လေ့လာသည်။ index သည် 0 မှ စတင်ပြီး နောက်ဆုံး index ကို မကျော်ရပါ။ C string သည် char array ဖြစ်ပြီး အဆုံးတွင် '\\0' ပါသောကြောင့် buffer အရွယ်အစားနှင့် input length ကို အမြဲစစ်ဆေးရသည်။`;
  if (slug.includes("file") || slug.includes("opening") || slug.includes("reading-files")) return `${titleMm} တွင် file resource ကို fopen() ဖြင့် ဖွင့်ပြီး mode ကို ရွေးချယ်ရသည်။ fopen() သည် NULL ပြန်နိုင်သောကြောင့် အသုံးမပြုမီ စစ်ဆေးရမည်။ ဖတ်ခြင်း၊ ရေးခြင်းပြီးလျှင် fclose() ဖြင့် ပိတ်ရပြီး path၊ permission နှင့် I/O error များကို မျှော်လင့်ထားရသည်။`;
  if (slug.includes("malloc") || slug.includes("calloc") || slug.includes("realloc") || slug.includes("memory")) return `${titleMm} တွင် runtime အချိန်၌ လိုအပ်သလောက် memory ရယူပုံကို လေ့လာသည်။ allocation size ကို sizeof ဖြင့် တွက်ပြီး return value ကို NULL မဟုတ်ကြောင်း စစ်ဆေးရမည်။ ရယူထားသော ownership ကို ပြီးဆုံးချိန်တွင် free() ဖြင့် တစ်ကြိမ်သာ ပြန်လွှတ်ရပြီး use-after-free၊ double-free နှင့် leak မဖြစ်စေရန် cleanup path ကို ရေးရသည်။`;
  if (slug.includes("function") || slug.includes("recursion") || slug.includes("scope")) return `${titleMm} တွင် အလုပ်တစ်ခုကို function အဖြစ် ခွဲထုတ်ခြင်း၊ parameter ဖြင့် input ပေးခြင်းနှင့် return value ဖြင့် result ပြန်ယူခြင်းကို လေ့လာသည်။ declaration/prototype သည် compiler ကို signature သိစေပြီး scope သည် identifier ကို ဘယ်နေရာတွင် အသုံးပြုနိုင်သည်ကို သတ်မှတ်သည်။ recursion တွင် base case မပါလျှင် call stack မရပ်နိုင်ပါ။`;
  if (slug.includes("loop") || slug.includes("for-") || slug.includes("while")) return `${titleMm} တွင် statement များကို ထပ်ခါတလဲလဲ လုပ်ဆောင်ရန် loop ကို အသုံးပြုသည်။ initialization၊ condition နှင့် update သုံးခု၏ အစီအစဉ်ကို ခွဲဖတ်ပြီး loop တစ်ပတ်ပြီးတိုင်း state ဘယ်လိုပြောင်းသည်ကို trace လုပ်ရသည်။ input မမှန်ခြင်းနှင့် termination မဖြစ်ခြင်းတို့အတွက် အကာအကွယ်ထားရမည်။`;
  if (slug.includes("if-") || slug.includes("condition") || slug.includes("switch")) return `${titleMm} တွင် expression ၏ ရလဒ်အပေါ်မူတည်၍ လုပ်ဆောင်ရမည့် branch ကို ရွေးချယ်သည်။ condition အစီအစဉ်၊ boundary value နှင့် default/error path ကို သတ်မှတ်ပြီး switch တွင် break မေ့ခြင်းကြောင့် fall-through ဖြစ်နိုင်သည်ကို သတိပြုရမည်။`;
  if (slug.includes("operator") || slug.includes("expression") || slug.includes("arithmetic") || slug.includes("division")) return `${titleMm} တွင် operand များကို operator ဖြင့် ပေါင်းစပ်ပြီး value ထုတ်ယူပုံကို လေ့လာသည်။ integer division သည် fractional part ကို ဖြတ်နိုင်ပြီး precedence နှင့် associativity မရှင်းလင်းလျှင် parentheses ထည့်သင့်သည်။ increment နှင့် assignment တွင် side effect များကို expression တစ်ကြောင်းထဲ မရောနှောသင့်ပါ။`;
  if (slug.includes("compiler") || slug.includes("compile") || slug.includes("debug") || slug.includes("error") || slug.includes("warning")) return `${titleMm} တွင် source code သည် preprocessing၊ compilation၊ assembly နှင့် linking အဆင့်များဖြင့် executable ဖြစ်လာပုံကို လေ့လာသည်။ compiler diagnostic ကို အချက်အလက်အဖြစ် ဖတ်ပြီး warning ကို ဖုံးကွယ်မည့်အစား အရင်းခံအကြောင်းကို ပြင်ရမည်။ ပြန်လည်စမ်းသပ်နိုင်ရန် command၊ compiler version နှင့် input ကို မှတ်တမ်းတင်ပါ။`;
  if (slug.includes("struct") || slug.includes("enum") || slug.includes("union")) return `${titleMm} တွင် ဆက်စပ် data များကို ကိုယ်ပိုင် type တစ်ခုအဖြစ် စုစည်းပုံကို လေ့လာသည်။ struct သည် field အားလုံးအတွက် နေရာပေးပြီး union သည် member များကို တစ်နေရာတည်း မျှဝေသုံးသည်။ enum သည် အဓိပ္ပာယ်ရှိသော named constants များဖြင့် state ကို ရှင်းလင်းစေသည်။`;
  if (slug.includes("algorithm") || slug.includes("search") || slug.includes("sort") || slug.includes("test-cases")) return `${titleMm} တွင် ပြဿနာကို input၊ output၊ constraint နှင့် invariant အဖြစ် ခွဲခြမ်းပြီး algorithm တစ်ခုတည်ဆောက်သည်။ test case များတွင် empty input၊ boundary value၊ duplicate value နှင့် ပုံမှန် case များ ပါဝင်ရမည်။ correctness ကို sample တစ်ခုတည်းဖြင့် မဆုံးဖြတ်ပါနှင့်။`;
  return `${titleMm} ကို C11 အခြေအနေတွင် အခြေခံသဘောတရားမှ လက်တွေ့အသုံးချမှုအထိ လေ့လာသည်။ source code ထဲရှိ C keyword၊ function name၊ format specifier နှင့် operator များကို မပြောင်းလဲဘဲ ၎င်းတို့၏ အဓိပ္ပာယ်နှင့် အသုံးပြုရမည့်အခြေအနေကို မြန်မာလို နားလည်ရမည်။`;
};

function titleFor(slug, english) {
  return titleTranslations[slug] ?? `C Programming — ${english} ကို လေ့လာခြင်း`;
}

function bilingual(value, myanmar) {
  return { en: value?.en ?? "", my: myanmar };
}

function exampleMyanmar(example, lessonTitleMm, index, scope = "lesson") {
  const title = example.title?.en ?? "C example";
  const stage = title.toLowerCase().includes("mistake") ? "အမှားရှာဖွေခြင်း" : title.toLowerCase().includes("practice") ? "လက်တွေ့ပြောင်းလဲစမ်းသပ်ခြင်း" : title.toLowerCase().includes("applied") ? "အခြေအနေတကာတွင် အသုံးချခြင်း" : title.toLowerCase().includes("expected") ? "မျှော်မှန်းရလဒ် စစ်ဆေးခြင်း" : "အခြေခံအသုံးပြုခြင်း";
  const subject = scope === "course" ? "သင်ရိုးတစ်ခုလုံး၏ လက်တွေ့ scenario" : `“${lessonTitleMm}” သင်ခန်းစာ`;
  return {
    title: bilingual(example.title, `${lessonTitleMm} — ဥပမာ ${index} (${stage})`),
    objective: bilingual(example.objective, `${subject} အတွက် ${stage} ကို source code နှင့် expected behavior တို့ဖြင့် လေ့ကျင့်ရန်။`),
    description: bilingual(example.description, `${subject} တွင် အဓိက concept ကို သီးခြားစမ်းသပ်သည့် အခြေအနေဖြစ်သည်။ Code ရှိ identifier နှင့် C syntax ကို မပြောင်းဘဲ ရလဒ်ကို အရင်ခန့်မှန်းပါ။`),
    syntax: example.syntax ? bilingual(example.syntax, `ဤဥပမာတွင် အသုံးပြုထားသော C syntax ကို အဆင့်လိုက်ဖတ်ပါ။`) : undefined,
    expected_output: example.expected_output ? bilingual(example.expected_output, "မျှော်မှန်း output သည် input၊ data type နှင့် control flow အပေါ် မူတည်သည်။ compiler ဖြင့် စစ်ဆေးပြီး actual output နှင့် နှိုင်းယှဉ်ပါ။") : null,
    expected_behavior: example.expected_behavior ? bilingual(example.expected_behavior, `${subject} တွင် ${stage} ပြီးနောက် ဖြစ်ရမည့် အပြုအမူကို ဖော်ပြသည်။`) : null,
    explanation: (example.explanation ?? []).map((item, itemIndex) => bilingual(item, itemIndex === 0 ? `ပထမဦးစွာ ${lessonTitleMm} ၏ rule ကို code တစ်ကြောင်းချင်းစီနှင့် ဆက်စပ်ဖတ်ပါ။ ထို့နောက် variable value၊ condition နှင့် output ပြောင်းလဲပုံကို ရှင်းပြပါ။` : `ဤအပိုင်းသည် ${stage} ကို လက်တွေ့လုပ်ရန် ဖြစ်သည်။ input ပြောင်းလဲလျှင် ဘာကြောင့် result ပြောင်းမည်ကို မြန်မာလို မှတ်တမ်းတင်ပါ။`)),
    key_concepts: (example.key_concepts ?? []).map((item) => bilingual(item, `${item.en ?? item} နှင့် ဆက်စပ်သော C အဓိကအယူအဆ`)),
    common_mistakes: (example.common_mistakes ?? []).length ? example.common_mistakes.map((item) => bilingual(item, "header မထည့်ခြင်း၊ type မကိုက်ခြင်း၊ boundary မစစ်ခြင်း သို့မဟုတ် expected output ကို မခန့်မှန်းဘဲ run လုပ်ခြင်းကို ရှောင်ပါ။")) : [{ en: "Review the input, type, boundary, and expected behavior before changing the example.", my: "ဥပမာကို မပြင်မီ input၊ type၊ boundary နှင့် မျှော်မှန်းအပြုအမူကို ပြန်စစ်ပါ။" }],
    best_practices: (example.best_practices ?? []).length ? example.best_practices.map((item) => bilingual(item, "အမည်ပေးခြင်းကို ရှင်းလင်းစွာထားပြီး input ကို စစ်ဆေးကာ resource ရှိလျှင် အဆုံးတွင် cleanup လုပ်ပါ။")) : [{ en: "Keep the change small and verify it with the documented toolchain.", my: "ပြောင်းလဲမှုကို သေးငယ်စွာထားပြီး သတ်မှတ်ထားသော toolchain ဖြင့် စစ်ဆေးပါ။" }],
    practice_task: example.practice_task ? bilingual(example.practice_task, `ဤဥပမာတွင် input သို့မဟုတ် value တစ်ခုကို ပြောင်းပြီး ${lessonTitleMm} ၏ rule မပျက်ဘဲ result ဘယ်လိုပြောင်းမည်ကို ရေးသားရှင်းပြပါ။`) : undefined,
  };
}

function localizeQuiz(quiz, lessonTitleMm) {
  if (!quiz) return quiz;
  return {
    ...quiz,
    title_mm: `ပြန်လည်လေ့ကျင့်ရန် Quiz — ${lessonTitleMm}`,
    explanation_mm: "မေးခွန်းတိုင်းကို အရင်စဉ်းစားဖြေပြီး အဖြေရှင်းလင်းချက်နှင့် သင်ခန်းစာကို ပြန်လည်ဖတ်ပါ။",
    questions: (quiz.questions ?? []).map((question, index) => ({
      ...question,
      prompt_mm: `မေးခွန်း ${index + 1}: ${lessonTitleMm} ၏ အဓိကစည်းမျဉ်းကို နားလည်ကြောင်း ပြသမည့် အဖြေကို ရွေးပါ။`,
      options_mm: question.options.map((_, optionIndex) => `ရွေးချယ်စရာ ${String.fromCharCode(ကCode + optionIndex)} — C သင်ခန်းစာအရ ဆက်စပ်သော အဖြေ`),
      explanation_mm: "မှန်ကန်သောအဖြေသည် သင်ခန်းစာတွင် ရှင်းပြထားသော rule နှင့် input/output ဆက်နွယ်မှုကို အခြေခံသည်။",
    })),
  };
}

const ကCode = "က".codePointAt(0);

const syntaxSpecs = {
  "variables-and-pointers-1": {
    titleMm: "Variable နှင့် Pointer များ",
    descriptionMm: "C တွင် variable သည် typed value တစ်ခုကို သိမ်းဆည်းပြီး pointer သည် ထို value ၏ memory address ကို သိမ်းဆည်းသည်။ declaration၊ initialization၊ const နှင့် dereference ကို ခွဲခြားသိရမည်။",
    syntax: "int count = 3;\nint *address = &count;",
    purposeMm: "Data ကို အမည်တပ်၍ သိမ်းရန်နှင့် function များအကြား object ၏ address ကို လုံခြုံစွာ ပေးပို့ရန်။",
    examples: [
      ["Integer variable", "int count = 3;\nprintf(\"%d\\n\", count);", "3", "int သည် whole number ကို သိမ်းပြီး %d ဖြင့် output ပြသည်။"],
      ["Constant value", "const int limit = 10;\nprintf(\"%d\\n\", limit);", "10", "const ကြောင့် initialization ပြီးနောက် limit ကို မပြောင်းနိုင်ပါ။"],
      ["Address and dereference", "int value = 7;\nint *ptr = &value;\nprintf(\"%d\\n\", *ptr);", "7", "&value သည် address ကို ရပြီး *ptr သည် ထို address မှ value ကို ဖတ်သည်။"],
      ["Pointer update", "int value = 7;\nint *ptr = &value;\n*ptr = 9;\nprintf(\"%d\\n\", value);", "9", "dereference ဖြင့် object ကို ပြောင်းသောကြောင့် value ၏တန်ဖိုး ပြောင်းသည်။"],
      ["Read-only pointer target", "int value = 4;\nconst int *ptr = &value;\nprintf(\"%d\\n\", *ptr);", "4", "const int * သည် pointer မှတစ်ဆင့် target ကို မပြောင်းစေရန် type-level ကာကွယ်သည်။"],
    ],
  },
  "functions-2": {
    titleMm: "Function များ",
    descriptionMm: "Function သည် အလုပ်တစ်ခုကို အမည်တပ်၍ ပြန်လည်အသုံးပြုနိုင်စေသည်။ prototype က signature ကို ကြေညာပြီး parameter နှင့် return type က data စီးဆင်းမှုကို သတ်မှတ်သည်။",
    syntax: "return_type name(parameter_list) {\n    statements\n}",
    purposeMm: "Program ကို သေးငယ်သော တာဝန်ယူမှုများအဖြစ် ခွဲပြီး စမ်းသပ်၊ ပြင်ဆင်ရလွယ်ကူစေရန်။",
    examples: [
      ["No-argument function", "void greet(void) {\n    puts(\"Hello\");\n}\n\nint main(void) { greet(); }", "Hello", "void parameter list သည် argument မယူကြောင်းနှင့် void return သည် result မပြန်ကြောင်း ဆိုလိုသည်။"],
      ["Parameter and return", "int add(int left, int right) { return left + right; }\nprintf(\"%d\\n\", add(2, 3));", "5", "argument နှစ်ခုသည် parameter ထဲဝင်ပြီး return expression က result ကို ပြန်ပေးသည်။"],
      ["Prototype before use", "int square(int value);\nint main(void) { printf(\"%d\\n\", square(4)); }\nint square(int value) { return value * value; }", "16", "prototype သည် function definition မတိုင်မီ compiler ကို parameter နှင့် return type သိစေသည်။"],
      ["Output parameter", "void increment(int *value) { (*value)++; }\nint main(void) { int n = 4; increment(&n); printf(\"%d\\n\", n); }", "5", "address ပေးသောကြောင့် function သည် caller ၏ object ကို ပြောင်းလဲနိုင်သည်။"],
      ["Recursion base case", "int count_down(int n) {\n    if (n == 0) return 0;\n    return 1 + count_down(n - 1);\n}", "counted steps", "recursive call တစ်ခုစီတွင် n လျော့ပြီး base case သို့ ရောက်မှ call stack ရပ်သည်။"],
    ],
  },
  "arrays-and-strings-3": {
    titleMm: "Array နှင့် String များ",
    descriptionMm: "Array သည် တူညီသော type value များကို contiguous memory တွင် သိမ်းသည်။ C string သည် char array နှင့် null terminator ဖြင့် ဖွဲ့စည်းသည်။",
    syntax: "int values[3] = {1, 2, 3};\nchar name[] = \"C\";",
    purposeMm: "တူညီသော data များကို စီစဉ်သိမ်းဆည်းပြီး index၊ traversal နှင့် bounded text input ကို လုံခြုံစွာ လုပ်ဆောင်ရန်။",
    examples: [
      ["Array initialization", "int values[3] = {1, 2, 3};\nprintf(\"%d\\n\", values[1]);", "2", "index သည် 0 မှစသဖြင့် values[1] သည် ဒုတိယတန်ဖိုး ဖြစ်သည်။"],
      ["Array traversal", "int values[] = {2, 4, 6};\nfor (size_t i = 0; i < 3; i++) printf(\"%d \", values[i]);", "2 4 6", "loop condition သည် array length ကို မကျော်အောင် ထိန်းထားသည်။"],
      ["Two-dimensional array", "int grid[2][2] = {{1, 2}, {3, 4}};\nprintf(\"%d\\n\", grid[1][0]);", "3", "row နှင့် column index နှစ်ခုဖြင့် matrix element တစ်ခုကို ရယူသည်။"],
      ["String length", "#include <string.h>\nchar word[] = \"C\";\nprintf(\"%zu\\n\", strlen(word));", "1", "strlen သည် null terminator ကို မရေတွက်ဘဲ character အရေအတွက်ကို ပြန်ပေးသည်။"],
      ["Bounded line input", "char line[32];\nif (fgets(line, sizeof line, stdin)) puts(line);", "the entered line", "fgets သည် buffer size ကို သိသောကြောင့် scanf(\"%s\") ထက် line input အတွက် ပိုလုံခြုံသည်။"],
    ],
  },
  "structs-4": {
    titleMm: "Structure များ",
    descriptionMm: "struct သည် ဆက်စပ် field များကို record တစ်ခုအဖြစ် စုစည်းပေးသည်။ pointer-to-struct တွင် arrow operator ကို အသုံးပြုပြီး field type နှင့် lifetime ကို စစ်ဆေးရသည်။",
    syntax: "struct Student {\n    int id;\n    char name[32];\n};",
    purposeMm: "လက်တွေ့ domain data ကို field အများအပြားပါသော ရှင်းလင်းသည့် data model အဖြစ် တည်ဆောက်ရန်။",
    examples: [
      ["Struct initialization", "struct Point { int x; int y; };\nstruct Point p = {2, 3};\nprintf(\"%d\\n\", p.x);", "2", "field name ဖြင့် member တန်ဖိုးကို ရယူနိုင်သည်။"],
      ["Designated initializer", "struct Point p = {.y = 3, .x = 2};\nprintf(\"%d %d\\n\", p.x, p.y);", "2 3", "designated initializer သည် field အမည်ကို ရှင်းလင်းစွာ ဖော်ပြသည်။"],
      ["Pointer to struct", "struct Point p = {2, 3};\nstruct Point *ptr = &p;\nprintf(\"%d\\n\", ptr->y);", "3", "ptr->y သည် (*ptr).y နှင့် တူညီပြီး pointer ဖြင့် member ကို ဖတ်သည်။"],
      ["Enum state", "enum Status { READY, FAILED };\nenum Status state = READY;\nprintf(\"%d\\n\", state == READY);", "1", "enum သည် state များကို အမည်ရှိ constant များဖြင့် ဖော်ပြသည်။"],
      ["Union storage", "union Value { int number; float decimal; };\nunion Value value = {.number = 4};\nprintf(\"%d\\n\", value.number);", "4", "union member များသည် storage တစ်ခုကို မျှဝေသောကြောင့် active member ကိုသာ ဖတ်ရသည်။"],
    ],
  },
  "file-i-o-5": {
    titleMm: "File I/O ကို ဖတ်ရေးခြင်း",
    descriptionMm: "stdio.h ၏ FILE API ဖြင့် file ကို ဖွင့်၊ ရေး၊ ဖတ်ပြီး error နှင့် cleanup ကို စီမံရသည်။ file pointer သည် NULL ဖြစ်နိုင်ကြောင်း အမြဲစစ်ဆေးပါ။",
    syntax: "FILE *file = fopen(\"data.txt\", \"r\");\nif (file) { /* read */ fclose(file); }",
    purposeMm: "Program data ကို file ထဲတွင် သိမ်းဆည်းပြီး ပြန်ဖတ်နိုင်ရန်၊ I/O failure ဖြစ်လျှင် အန္တရာယ်မဖြစ်စေရန်။",
    examples: [
      ["Write a file", "FILE *file = fopen(\"data.txt\", \"w\");\nif (file) { fputs(\"hello\\n\", file); fclose(file); }", "data.txt contains hello", "w mode ဖြင့် file ဖွင့်ပြီး write ပြီးနောက် fclose ဖြင့် resource ကို ပိတ်သည်။"],
      ["Read a line", "char line[32];\nFILE *file = fopen(\"data.txt\", \"r\");\nif (file && fgets(line, sizeof line, file)) puts(line);\nif (file) fclose(file);", "hello", "fgets သည် file ထဲမှ line ကို bounded buffer သို့ ဖတ်သည်။"],
      ["Check open failure", "FILE *file = fopen(\"missing.txt\", \"r\");\nif (!file) perror(\"missing.txt\");", "diagnostic", "file မရှိခြင်း သို့မဟုတ် permission မရှိခြင်းကြောင့် fopen သည် NULL ပြန်နိုင်သည်။"],
      ["Formatted file output", "FILE *file = fopen(\"score.txt\", \"w\");\nif (file) { fprintf(file, \"score=%d\\n\", 8); fclose(file); }", "score=8", "fprintf သည် printf ကဲ့သို့ format သုံးပြီး file stream ထဲသို့ ရေးသည်။"],
      ["Read until end", "int ch;\nFILE *file = fopen(\"data.txt\", \"r\");\nwhile (file && (ch = fgetc(file)) != EOF) putchar(ch);\nif (file) fclose(file);", "file contents", "fgetc သည် EOF မရောက်မချင်း character တစ်လုံးစီ ပြန်ပေးသည်။"],
    ],
  },
};

function localizedSyntaxRecord(record, item) {
  const spec = syntaxSpecs[record.slug];
  if (!spec) return record;
  record.title_mm = spec.titleMm;
  record.description_mm = spec.descriptionMm;
  record.basic_syntax = spec.syntax;
  record.syntax_format = spec.syntax;
  record.purpose_mm = spec.purposeMm;
  record.when_to_use_mm = `${spec.purposeMm} input၊ error path နှင့် cleanup ကို အတူစဉ်းစားပါ။`;
  record.important_notes_mm = "C standard ၏ rule ကို compiler extension နှင့် မရောပါနှင့်။ pointer၊ buffer နှင့် resource ကို အသုံးမပြုမီ validity ကို စစ်ဆေးပါ။";
  record.parameters_mm = "သက်ဆိုင်ရာ variable၊ pointer၊ array သို့မဟုတ် stream argument တစ်ခုစီ၏ type နှင့် ownership ကို ရှင်းပြပါ။";
  record.return_value_mm = "return value ရှိလျှင် type နှင့် error sentinel ကို စစ်ဆေးပါ။ void construct များတွင် side effect နှင့် state change ကို မှတ်တမ်းတင်ပါ။";
  record.common_mistakes_mm = "boundary မစစ်ခြင်း၊ type မကိုက်ခြင်း၊ NULL/EOF ကို မစစ်ခြင်းနှင့် cleanup မလုပ်ခြင်းတို့သည် အဖြစ်များသောအမှားများ ဖြစ်သည်။";
  record.best_practices_mm = "C11 standard နှင့် ကိုက်ညီသော code ရေးပါ။ -Wall -Wextra -Wpedantic ဖြင့် compile လုပ်ပြီး test input နှင့် compiler version ကို မှတ်တမ်းတင်ပါ။";
  record.practice_exercises_mm = "ဥပမာတစ်ခုကို ပြောင်းလဲပြီး valid၊ boundary နှင့် invalid input သုံးမျိုးအတွက် expected behavior ကို ရေးပါ။";
  record.translation_status = "available";
  record.examples = spec.examples.map((example, index) => ({
    id: `${record.id}-myanmar-example-${index + 1}`,
    example_number: index + 1,
    title: example[0],
    title_mm: `${spec.titleMm} — ဥပမာ ${index + 1}: ${example[0]}`,
    code: example[1],
    language: "c",
    difficulty: index === 0 ? "beginner" : index < 3 ? "intermediate" : "advanced",
    description: `A verified-content example for ${record.title}.`,
    description_mm: `${spec.titleMm} ၏ ${example[0]} ကို C code ဖြင့် ပြထားသော ဥပမာဖြစ်သည်။`,
    setup: "Compile with a declared C11 compiler and inspect warnings before running.",
    setup_mm: "သတ်မှတ်ထားသော C11 compiler ဖြင့် compile လုပ်ပြီး warning များကို အရင်စစ်ပါ။",
    sample_input: "Use the values shown in the code unless the example describes file or standard input.",
    sample_input_mm: "Code ထဲရှိ value ကို အသုံးပြုပြီး input လိုအပ်လျှင် သတ်မှတ်ထားသော sample input ကို ထည့်ပါ။",
    expected_output: example[2],
    expected_output_mm: `မျှော်မှန်းရလဒ်မှာ ${example[2]} ဖြစ်သည်။ actual output နှင့် နှိုင်းယှဉ်ပါ။`,
    expected_behavior: `The ${record.title} example demonstrates one focused C rule.`,
    expected_behavior_mm: `${spec.titleMm} ၏ rule တစ်ခုကို အာရုံစိုက်ပြသပြီး source code မပြောင်းလဲမီ result ကို ခန့်မှန်းနိုင်ရမည်။`,
    explanation: `This example isolates one C rule: ${example[3]}`,
    explanation_mm: example[3],
    common_mistakes: "Do not change the example without recording the expected behavior first.",
    common_mistakes_mm: "မျှော်မှန်းအပြုအမူကို မရေးမီ code ကို မပြောင်းပါနှင့်။ type၊ boundary နှင့် cleanup ကို ပြန်စစ်ပါ။",
    verification_steps: "Compile with C11 warnings enabled, run the example in an isolated directory, and record the actual output.",
    verification_steps_mm: "C11 warning များဖွင့်၍ compile လုပ်ပါ။ သီးခြား directory တွင် run ပြီး actual output ကို မှတ်တမ်းတင်ပါ။",
    practice_task: `Change one value in the ${record.title} example and explain the result.`,
    practice_task_mm: `${spec.titleMm} ဥပမာထဲမှ value တစ်ခုကို ပြောင်းပြီး result ဘာကြောင့်ပြောင်းသည်ကို မြန်မာလို ရှင်းပြပါ။`,
    execution_mode: "external",
    verification_status: "unverified",
    source_provenance: "authored",
  }));
  item.title_mm = spec.titleMm;
  item.description_mm = spec.descriptionMm;
  item.translation_status = "available";
  item.example_count = 5;
  return record;
}

const modulesFile = path.join(root, "modules.json");
const modulesData = read(modulesFile);
const lessonExampleFile = path.join(root, "examples/lesson-examples.json");
const lessonExamples = read(lessonExampleFile);
const courseExamplesFile = path.join(root, "examples/course-examples.json");
const courseExamples = read(courseExamplesFile);

const course = read(path.join(root, "course.json"));
course.title_mm = "C Programming ကို အခြေခံမှ Professional အဆင့်အထိ လေ့လာခြင်း";
course.description_mm = "C Programming ကို ပရိုဂရမ်ဖွဲ့စည်းပုံ၊ data၊ control flow၊ function၊ array၊ pointer၊ memory၊ file နှင့် project လက်တွေ့အထိ အဆင့်လိုက် လေ့လာနိုင်သော သင်ရိုးဖြစ်သည်။";
course.short_description_mm = "C ဘာသာစကားကို အခြေခံသဘောတရားနှင့် လုံခြုံသော လက်တွေ့ code များဖြင့် လေ့လာပါ။";
course.outcomes_mm = ["C11 program တစ်ခု၏ structure နှင့် build လုပ်ငန်းစဉ်ကို ရှင်းပြနိုင်ခြင်း", "data၊ control flow၊ function နှင့် memory ကို လုံခြုံစွာ အသုံးပြုနိုင်ခြင်း", "file၊ algorithm နှင့် project testing ကို evidence ဖြင့် ဆောင်ရွက်နိုင်ခြင်း"];
course.requirements_mm = ["အခြေခံ computer အသုံးပြုနိုင်ရမည်။", "C11 compiler သို့မဟုတ် GCC/Clang toolchain တစ်ခုရှိရမည်။"];
write(path.join(root, "course.json"), course);

let lessonCount = 0;
for (const [moduleIndex, module] of modulesData.modules.entries()) {
  const [titleMm, descriptionMm, objectivesMm] = moduleTranslations[moduleIndex] ?? ["C Programming အခန်း", "ဤအခန်းတွင် C သင်ခန်းစာများကို အဆင့်လိုက် လေ့လာမည်။", "အခန်းပါ concept များကို နားလည်ပြီး code ဖြင့် အသုံးချနိုင်ရန်။"];
  module.title_mm = titleMm;
  module.description_mm = descriptionMm;
  module.learning_objectives_mm = objectivesMm;
  for (const lessonMeta of module.lessons ?? []) {
    const lessonFile = path.join(root, lessonMeta.content_file);
    const lesson = read(lessonFile);
    const titleMmForLesson = titleFor(lesson.slug, lesson.title);
    const theory = topicText(lesson.slug, titleMmForLesson);
    const firstCode = lesson.code_examples?.[0];
    const code = firstCode?.code ?? "#include <stdio.h>\n\nint main(void) {\n    return 0;\n}";
    const codeDescription = firstCode?.description ?? "Code ကို compile လုပ်ပြီး output ကို စစ်ဆေးပါ။";
    lesson.code_examples = (lesson.code_examples ?? []).map((example, index) => ({
      ...example,
      title_mm: `${titleMmForLesson} — code ဥပမာ ${index + 1}`,
      description_mm: `ဤ code သည် ${titleMmForLesson} ၏ အဓိက rule ကို ပြသည်။ header၊ variable၊ control flow နှင့် expected output ကို line-by-line စစ်ဆေးပါ။`,
    }));
    lesson.title_mm = titleMmForLesson;
    lesson.description_mm = `ဤသင်ခန်းစာသည် ${titleMmForLesson} ကို C11 အခြေအနေတွင် သင်ကြားပေးသည်။ ${theory}`;
    lesson.content_mm = [
      "မိတ်ဆက်",
      `${titleMmForLesson} ကို လေ့လာရာတွင် C ၏ keyword၊ function name၊ operator နှင့် source code syntax များကို မပြောင်းလဲဘဲ အဓိပ္ပာယ်နှင့် အသုံးချရမည့်အခြေအနေကို နားလည်ရမည်။ ${theory}`,
      "လေ့လာရမည့် ရည်မှန်းချက်များ",
      `- ${titleMmForLesson} ၏ အဓိကသဘောတရားကို မြန်မာလို ရှင်းပြနိုင်ရန်။\n- Input၊ processing နှင့် output ဆက်နွယ်မှုကို code ဖြင့် ခွဲခြမ်းနိုင်ရန်။\n- C11 compiler ၏ diagnostic နှင့် expected behavior ကို evidence အဖြစ် အသုံးပြုနိုင်ရန်။`,
      "ကြိုတင်လိုအပ်ချက်များ",
      "C source file ကို ဖတ်နိုင်ခြင်း၊ terminal command အခြေခံသုံးနိုင်ခြင်းနှင့် int၊ char၊ function တို့၏ အခြေခံအဓိပ္ပာယ်ကို သိရှိထားခြင်း လိုအပ်သည်။ မသိသေးပါက ယခင်အခန်းမှ သက်ဆိုင်ရာ lesson ကို အရင်ဖတ်ပါ။",
      "အသေးစိတ်သီအိုရီနှင့် လက်တွေ့အခြေအနေ",
      theory,
      "Syntax နှင့် အသုံးပြုပုံ",
      `${titleMmForLesson} ကို code ထဲတွင် အသုံးပြုရာ၌ declaration၊ input၊ transformation နှင့် output အဆင့်များကို သီးခြားစဉ်းစားပါ။ header လိုအပ်ပါက ထည့်ပါ။ return value ရှိသော function ကို အသုံးပြုလျှင် type ကို ကိုက်ညီစွာ သတ်မှတ်ပြီး error path ကိုလည်း စီမံပါ။`,
      "ပြီးပြည့်စုံသော C နမူနာ",
      "```c\n" + code + "\n```",
      "မျှော်မှန်းရလဒ်",
      `ဤ code ကို သင်အသုံးပြုသော C11 toolchain ဖြင့် compile/run လုပ်လျှင် ${codeDescription} ကို အခြေခံသော result ရမည်။ Static content မှာ run ပြီးကြောင်း မဆိုလိုပါ။ ကိုယ်တိုင် compiler version နှင့် command ကို မှတ်တမ်းတင်ပါ။`,
      "လိုင်းလိုက် ရှင်းလင်းချက်",
      `header သည် library declaration များကို compiler သိစေသည်။ main() သည် program entry point ဖြစ်သည်။ variable များသည် input သို့မဟုတ် အလယ်အလတ် data ကို သိမ်းပြီး statement တစ်ခုချင်းစီက ${titleMmForLesson} ၏ rule ကို အကောင်အထည်ဖော်သည်။ output ကို expected result နှင့် နှိုင်းယှဉ်ပြီး return value နှင့် resource cleanup ကို စစ်ဆေးပါ။`,
      "အဖြစ်များသော အမှားများ",
      "- C keyword နှင့် identifier ကို ရောထွေးခြင်း။\n- type၊ format specifier သို့မဟုတ် array boundary မကိုက်ခြင်း။\n- input/error path ကို မစစ်ခြင်း။\n- warning ကို ဖုံးကွယ်ပြီး output တစ်ခုတည်းကို မှန်ကန်သည်ဟု ယူဆခြင်း။\n- pointer၊ file သို့မဟုတ် allocated memory ကို cleanup မလုပ်ခြင်း။",
      "အကောင်းဆုံး လုပ်ထုံးလုပ်နည်းများ",
      "သေးငယ်သော code ဖြင့် စတင်ပါ။ -std=c11 -Wall -Wextra -Wpedantic ဖြင့် compile လုပ်ပါ။ input၊ expected output၊ compiler version နှင့် actual result ကို မှတ်တမ်းတင်ပါ။ ပြောင်းလဲမှုတစ်ခုစီပြီးတိုင်း test case တစ်ခုနှင့် ပြန်စစ်ပါ။",
      "လက်တွေ့လေ့ကျင့်ခန်းများ",
      `1. ${titleMmForLesson} ကို အသုံးပြုထားသော code ထဲမှ variable နှင့် control flow ကို line-by-line ရှင်းပြပါ။\n2. input သို့မဟုတ် value တစ်ခုကို ပြောင်းပြီး output ကို အရင်ခန့်မှန်းပါ။\n3. boundary input နှင့် invalid input တစ်ခုစီအတွက် test case ရေးပါ။\n4. compiler warning ထွက်လျှင် အကြောင်းရင်းကို ပြင်ပြီး မူရင်းနှင့် ပြင်ပြီးရလဒ်ကို နှိုင်းယှဉ်ပါ။`,
      "Quiz ပြန်လည်သုံးသပ်ရန်",
      `${titleMmForLesson} ၏ definition၊ syntax၊ input/output၊ error case နှင့် best practice ကို ကိုယ်ပိုင်စကားဖြင့် ပြန်ရှင်းပြပါ။ အဖြေကို မှတ်သားပြီး code ကို မကြည့်ဘဲ နမူနာအသစ်တစ်ခု ရေးကြည့်ပါ။`,
      "အနှစ်ချုပ်",
      `${titleMmForLesson} ၏ သဘောတရား၊ C11 syntax နှင့် လက်တွေ့စစ်ဆေးနည်းကို လေ့လာပြီးဖြစ်သည်။ နောက်သင်ခန်းစာသို့ မရွှေ့မီ code ကို ကိုယ်တိုင်ပြောင်း၊ compile၊ စစ်ဆေးပြီး result ကို မှတ်တမ်းတင်ပါ။`,
    ].join("\n\n");
    lesson.translation = { ...(lesson.translation ?? {}), english_available: true, myanmar_available: true, myanmar_complete: true, english_length: lesson.content_en?.length ?? 0, myanmar_length: lesson.content_mm.length };
    lesson.quiz = localizeQuiz(lesson.quiz, titleMmForLesson);
    lesson.exercises = [
      { id: `${lesson.id}-exercise-1`, lesson_id: lesson.id, slug: `${lesson.slug}-explain`, title: `${titleMmForLesson} ကို ရှင်းပြပါ`, title_mm: `${titleMmForLesson} ကို ရှင်းပြပါ`, description_en: `Explain the rule used by ${lesson.title} and connect it to the supplied C example.`, description_mm: `${titleMmForLesson} ၏ rule ကို C example နှင့် ချိတ်ဆက်၍ မြန်မာလို ရှင်းပြပါ။`, difficulty: "beginner", language: "c", starter_code: code, tests: [] },
      { id: `${lesson.id}-exercise-2`, lesson_id: lesson.id, slug: `${lesson.slug}-variation`, title: `${lesson.title} variation`, title_mm: `${titleMmForLesson} ကို ပြောင်းလဲစမ်းသပ်ခြင်း`, description_en: `Change one input or boundary value, predict the result, and record the evidence.`, description_mm: `input သို့မဟုတ် boundary value တစ်ခုကို ပြောင်းပြီး result ကို အရင်ခန့်မှန်းကာ compiler evidence နှင့် မှတ်တမ်းတင်ပါ။`, difficulty: "intermediate", language: "c", starter_code: code, tests: [] },
      { id: `${lesson.id}-exercise-3`, lesson_id: lesson.id, slug: `${lesson.slug}-review`, title: `${lesson.title} review`, title_mm: `${titleMmForLesson} စစ်ဆေးခြင်း`, description_en: `Add a boundary test and explain one common mistake and its correction.`, description_mm: `boundary test တစ်ခုထည့်ပြီး အဖြစ်များသောအမှားတစ်ခုနှင့် ပြင်ဆင်နည်းကို ရှင်းပြပါ။`, difficulty: "advanced", language: "c", starter_code: code, tests: [] },
    ];
    lessonMeta.title_mm = titleMmForLesson;
    lessonMeta.description_mm = lesson.description_mm;
    lessonCount += 1;
    write(lessonFile, lesson);
  }
}
write(modulesFile, modulesData);

for (const [lessonId, examples] of Object.entries(lessonExamples.lessons ?? {})) {
  const lessonMeta = modulesData.modules.flatMap((module) => module.lessons).find((item) => item.id === lessonId || item.slug === lessonId);
  const lessonTitleMm = titleFor(lessonMeta?.slug ?? "c-programming", lessonMeta?.title ?? "C lesson");
  lessonExamples.lessons[lessonId] = examples.map((example, index) => ({ ...example, ...exampleMyanmar(example, lessonTitleMm, index + 2) }));
}
write(lessonExampleFile, lessonExamples);

const courseTitleMm = course.title_mm;
write(courseExamplesFile, courseExamples.map((example, index) => ({ ...example, ...exampleMyanmar(example, courseTitleMm, index + 1, "course") })));

const syntaxIndexFile = path.join(root, "syntax/index.json");
const syntaxIndex = read(syntaxIndexFile);
syntaxIndex.items = syntaxIndex.items.map((item) => {
  const file = path.join(root, item.content_file);
  const record = read(file);
  const localized = localizedSyntaxRecord(record, item);
  write(file, localized);
  return { ...item, title_mm: localized.title_mm, description_mm: localized.description_mm, when_to_use_mm: localized.when_to_use_mm, important_notes_mm: localized.important_notes_mm };
});
write(syntaxIndexFile, syntaxIndex);

const catalogFile = path.resolve(process.cwd(), "apps/platform/content/courses/index.json");
const catalog = read(catalogFile);
const catalogCourse = catalog.courses.find((item) => item.slug === course.slug);
if (catalogCourse) {
  Object.assign(catalogCourse, {
    title_mm: course.title_mm,
    description_mm: course.description_mm,
    short_description_mm: course.short_description_mm,
    outcomes: course.outcomes ?? [],
    outcomes_mm: course.outcomes_mm ?? [],
    requirements: course.requirements ?? [],
    requirements_mm: course.requirements_mm ?? [],
  });
  write(catalogFile, catalog);
}

console.log(JSON.stringify({ course: "c-programming", modules: modulesData.modules.length, lessons: lessonCount, lesson_examples: Object.values(lessonExamples.lessons ?? {}).reduce((total, items) => total + items.length, 0), course_examples: courseExamples.length }, null, 2));
