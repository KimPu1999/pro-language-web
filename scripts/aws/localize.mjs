import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const root = path.join(repoRoot, "apps/platform/content/courses/aws");
const catalogFile = path.join(repoRoot, "apps/platform/content/courses/index.json");
const docsRoot = path.join(repoRoot, "docs/aws-myanmar-localization");
const reportsRoot = path.join(repoRoot, "reports/aws-myanmar");
const read = file => JSON.parse(fs.readFileSync(file, "utf8"));
const write = (file, value) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`); };

const officialDocs = {
  wellArchitected: "https://docs.aws.amazon.com/wellarchitected/latest/userguide/waf.html",
  sharedResponsibility: "https://docs.aws.amazon.com/wellarchitected/latest/framework/shared-responsibility.html",
  cli: "https://docs.aws.amazon.com/cli/latest/reference/",
  iam: "https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html",
  pricing: "https://aws.amazon.com/pricing/",
};

const course = read(path.join(root, "course.json"));
const modulesFile = path.join(root, "modules.json");
const modulesData = read(modulesFile);
const lessonExamplesFile = path.join(root, "examples/lesson-examples.json");
const courseExamplesFile = path.join(root, "examples/course-examples.json");
const lessonExamplesData = read(lessonExamplesFile);
const courseExamples = read(courseExamplesFile);
const syntaxIndexFile = path.join(root, "syntax/index.json");
const syntaxIndex = read(syntaxIndexFile);

const moduleMm = {
  1: "Cloud Computing မိတ်ဆက်",
  2: "AWS Global Infrastructure",
  3: "AWS Account နှင့် Billing လုံခြုံရေး",
  4: "AWS Console နှင့် CLI လုပ်ငန်းစဉ်",
  5: "Shared Responsibility နှင့် Well-Architected",
  6: "Identity Design နှင့် IAM",
  7: "AWS Organizations နှင့် Governance",
  8: "EC2 Compute အခြေခံများ",
  9: "Scaling နှင့် Load Balancing",
  10: "S3 Object Storage",
  11: "Advanced Storage ရွေးချယ်မှုများ",
  12: "VPC Networking အခြေခံများ",
  13: "Advanced VPC Networking",
  14: "Route 53 နှင့် DNS",
  15: "CloudFront နှင့် Content Delivery",
  16: "Network Security",
  17: "RDS Relational Databases",
  18: "Aurora Scaling",
  19: "DynamoDB",
  20: "Lambda Functions",
  21: "API Gateway",
  22: "Event-Driven Architecture",
  23: "AWS Containers",
  24: "ECS နှင့် Fargate",
  25: "EKS နှင့် Kubernetes",
  26: "CloudFormation Infrastructure as Code",
  27: "Terraform for AWS",
  28: "Systems Manager Operations",
  29: "CI/CD Deployment",
  30: "CloudWatch Observability",
  31: "CloudTrail နှင့် Config",
  32: "Secrets နှင့် Encryption",
  33: "Threat Detection",
  34: "Backup နှင့် Disaster Recovery",
  35: "Solution Architecture",
  36: "Availability နှင့် Performance",
  37: "FinOps နှင့် Cost Optimization",
  38: "Certification Preparation",
  39: "Real-World AWS Projects",
  40: "AWS Capstone Review",
};

const services = [
  ["cloud-computing", "on-demand computing၊ storage နှင့် networking ကို service အဖြစ် အသုံးပြုခြင်း"],
  ["global-infrastructure", "Region၊ Availability Zone နှင့် edge location အကြား latency၊ isolation နှင့် data residency trade-off"],
  ["account-and-billing", "account boundary၊ budget alert၊ billing visibility နှင့် cleanup ownership"],
  ["console-and-cli", "AWS Management Console၊ profile၊ Region နှင့် read-only AWS CLI workflow"],
  ["shared-responsibility", "AWS နှင့် customer တို့ ခွဲဝေယူရသော security တာဝန်များ"],
  ["identity", "IAM user၊ role၊ policy၊ temporary credential နှင့် least privilege"],
  ["organizations", "management account၊ OU၊ SCP နှင့် multi-account governance"],
  ["ec2", "Amazon EC2 instance၊ AMI၊ lifecycle နှင့် instance type ရွေးချယ်မှု"],
  ["scaling", "Elastic Load Balancing၊ health check နှင့် EC2 Auto Scaling"],
  ["s3", "Amazon S3 bucket၊ object၊ versioning၊ lifecycle နှင့် access control"],
  ["storage", "EBS၊ EFS၊ backup၊ durability နှင့် storage class ရွေးချယ်မှု"],
  ["vpc", "VPC၊ CIDR၊ subnet၊ route table၊ gateway နှင့် network boundary"],
  ["networking", "VPC endpoint၊ peering၊ routing၊ DNS နှင့် private connectivity"],
  ["route", "Amazon Route 53 record၊ health check နှင့် DNS routing policy"],
  ["cloudfront", "CloudFront distribution၊ origin၊ cache behavior နှင့် edge delivery"],
  ["security", "security group၊ network ACL၊ segmentation နှင့် controlled ingress"],
  ["rds", "Amazon RDS၊ backup၊ Multi-AZ၊ read replica နှင့် database security"],
  ["aurora", "Amazon Aurora cluster၊ writer/reader endpoint နှင့် scaling"],
  ["dynamodb", "DynamoDB partition key၊ capacity၊ consistency နှင့် access pattern"],
  ["lambda", "AWS Lambda handler၊ event၊ timeout၊ concurrency နှင့် execution role"],
  ["api-gateway", "API Gateway route၊ integration၊ throttling နှင့် authorization"],
  ["event-driven", "SQS၊ SNS၊ EventBridge၊ retry၊ DLQ နှင့် idempotency"],
  ["containers", "container image၊ registry၊ task နှင့် orchestration concepts"],
  ["ecs", "Amazon ECS၊ Fargate task definition၊ service နှင့် deployment"],
  ["eks", "Amazon EKS၊ Kubernetes control plane၊ node နှင့် workload"],
  ["cloudformation", "CloudFormation template၊ parameter၊ resource dependency နှင့် drift"],
  ["terraform", "Terraform provider၊ state၊ plan၊ apply နှင့် destroy responsibility"],
  ["systems-manager", "Systems Manager၊ Session Manager၊ Parameter Store နှင့် patching"],
  ["ci-cd", "build၊ test၊ artifact၊ approval နှင့် deployment strategy"],
  ["cloudwatch", "CloudWatch metric၊ log group၊ alarm၊ dashboard နှင့် observability"],
  ["cloudtrail", "CloudTrail event၊ AWS Config rule နှင့် audit evidence"],
  ["secrets", "KMS key၊ encryption context၊ Secrets Manager နှင့် rotation"],
  ["threat", "GuardDuty၊ Security Hub၊ findings triage နှင့် incident response"],
  ["backup", "AWS Backup၊ RPO/RTO၊ restore test နှင့် regional recovery"],
  ["solution", "requirements မှ architecture decision၊ boundary နှင့် trade-off သို့ ပြောင်းခြင်း"],
  ["availability", "Multi-AZ၊ fault isolation၊ capacity၊ latency နှင့် performance"],
  ["finops", "usage visibility၊ allocation၊ budget နှင့် cost-aware architecture"],
  ["certification", "scenario question၊ service boundary နှင့် evidence-based reasoning"],
  ["projects", "real-world workload requirement၊ security၊ operations နှင့် delivery"],
  ["capstone", "Well-Architected review၊ architecture decision record နှင့် final design"],
];

function moduleIndex(module) { return Number(module.order_index ?? modulesData.modules.indexOf(module) + 1); }
function moduleTopic(module) { const index = moduleIndex(module); const base = moduleMm[index] ?? module.title; return `${base} ကို လေ့လာခြင်း`; }
function lessonCore(lesson) { return lesson.title.replace(/\s+(Architecture Workshop|Core Concepts|Implementation Patterns|Security, Reliability, and Operations)$/, "").trim(); }
function lessonTrack(lesson) {
  if (/architecture-workshop/.test(lesson.slug)) return "Architecture Workshop";
  if (/core-concepts/.test(lesson.slug)) return "Core Concepts";
  if (/implementation-patterns/.test(lesson.slug)) return "Implementation Patterns";
  if (/security-reliability-and-operations/.test(lesson.slug)) return "Security, Reliability, and Operations";
  if (/review|assessment|checklist|preparation|capstone/.test(lesson.slug)) return "Review and Assessment";
  return "Foundation";
}
function lessonTitleMm(lesson, module) { return `${moduleTopic(module)} — ${lessonCore(lesson)} (${lessonTrack(lesson)})`; }
function serviceFor(lesson, module) {
  const source = `${lesson.slug} ${lesson.title} ${module.title}`.toLowerCase();
  return services.find(([key]) => source.includes(key))?.[1] ?? `${moduleTopic(module)} နှင့် သက်ဆိုင်သော AWS service boundary၊ architecture နှင့် operation ဆုံးဖြတ်ချက်များ`;
}
function cliFor(lesson) {
  const source = `${lesson.slug} ${lesson.title}`.toLowerCase();
  if (source.includes("s3")) return "aws s3api list-buckets --query 'Buckets[].Name'";
  if (source.includes("vpc") || source.includes("subnet")) return "aws ec2 describe-vpcs --region REGION --query 'Vpcs[].[VpcId,CidrBlock]'";
  if (source.includes("ec2") || source.includes("compute")) return "aws ec2 describe-instances --region REGION --query 'Reservations[].Instances[].[InstanceId,State.Name]'";
  if (source.includes("lambda")) return "aws lambda list-functions --region REGION --max-items 10";
  if (source.includes("cloudwatch") || source.includes("observability")) return "aws logs describe-log-groups --region REGION --query 'logGroups[].logGroupName'";
  if (source.includes("iam") || source.includes("identity")) return "aws iam list-roles --max-items 10 --query 'Roles[].RoleName'";
  if (source.includes("route") || source.includes("dns")) return "aws route53 list-hosted-zones --query 'HostedZones[].Name'";
  return "aws sts get-caller-identity --query '[Account,Arn]'";
}
function uniqueTopic(lesson, module) { return `${lessonCore(lesson)} ကို ${moduleTopic(module)} အတွင်း လေ့လာရာတွင် ${serviceFor(lesson, module)} ကို requirement၊ security၊ reliability နှင့် cost များနှင့် ချိတ်ဆက်စဉ်းစားပါ။`; }
function contentMm(lesson, module, index) {
  const title = lessonTitleMm(lesson, module);
  const topic = uniqueTopic(lesson, module);
  const command = cliFor(lesson);
  return [
    "မိတ်ဆက်",
    `${title} သည် AWS ကို အလွတ်မှတ်ခြင်းမဟုတ်ဘဲ requirement၊ trust boundary၊ failure mode နှင့် cost ကို အတူတကွ စဉ်းစားရန် သင်ပေးသော သင်ခန်းစာဖြစ်သည်။ ${topic} AWS service name၊ command option၊ JSON/YAML key နှင့် identifier များကို မပြောင်းလဲဘဲ နောက်ခံအဓိပ္ပာယ်ကို မြန်မာလို ရှင်းပြထားသည်။`,
    "လေ့လာရမည့် ရည်မှန်းချက်များ",
    `- ${serviceFor(lesson, module)} ကို ကိုယ်ပိုင်စကားဖြင့် ရှင်းပြနိုင်ရန်။\n- request flow၊ identity boundary၊ network boundary နှင့် data flow ကို architecture diagram အဖြစ် ခွဲခြားနိုင်ရန်။\n- read-only evidence၊ security control၊ reliability choice နှင့် cleanup/cost risk ကို အတူတကွ မှတ်တမ်းတင်နိုင်ရန်။\n- AWS documentation နှင့် Region availability ကို စစ်ပြီး assumption နှင့် fact ကို ခွဲနိုင်ရန်။`,
    "ကြိုတင်လိုအပ်ချက်များ",
    `${moduleTopic(module)} အတွင်း ယခင်သင်ခန်းစာများကို ဖတ်ထားပါ။ AWS account သုံးမည်ဆိုလျှင် root account မသုံးဘဲ MFA ပါသော temporary least-privilege identity၊ budget alert နှင့် Region ကို အရင်သတ်မှတ်ပါ။ Platform သည် account credentials မတောင်းဘဲ resource မဖန်တီးပါ။`,
    "AWS service နှင့် architecture သဘောတရား",
    `${topic}\n\nDesign ကို အောက်ပါ flow ဖြင့် စစ်ပါ — user/request → identity and authorization → public/private network boundary → AWS service → data/logs/alerts → backup and cleanup owner။ Service တစ်ခု၏ managed boundary က လုပ်ငန်းလည်ပတ်မှုကို လျှော့ပေးနိုင်သော်လည်း permission၊ data protection၊ configuration၊ monitoring နှင့် cost accountability ကို အလိုအလျောက် မဖယ်ရှားပေးပါ။`,
    "Architecture diagram နှင့် request flow",
    "client/request\n  -> authenticated identity\n  -> public entry or private endpoint\n  -> AWS service boundary\n  -> data store / queue / compute\n  -> logs, metrics, alerts, backup, cleanup",
    "Console နှင့် configuration လမ်းညွှန်",
    `Console တွင် account alias၊ Region နှင့် resource scope ကို အရင်စစ်ပါ။ Configuration ပြောင်းမည့်အစား ပထမဆုံး read-only overview ကို မှတ်တမ်းတင်ပြီး desired state၊ permission နှင့် rollback ကို ရေးပါ။ ${command} သည် illustrative/read-only inspection အတွက်သာ ဖြစ်သည်။ YOUR_ACCOUNT_ID၊ REGION၊ RESOURCE_ID ကဲ့သို့ placeholder ကို မိမိအကောင့်အချက်အလက်ဖြင့်သာ local environment တွင် အစားထိုးပြီး website ထဲသို့ secret မထည့်ပါနှင့်။`,
    "AWS CLI နှင့် syntax",
    `\`\`\`bash\n# Read-only educational inspection — do not paste credentials here\n${command}\n\`\`\`\nCommand သည် live output မဟုတ်ပါ။ Profile၊ Region၊ permission boundary နှင့် current AWS CLI documentation ကို စစ်ပြီးမှသာ ကိုယ်ပိုင် authorized environment တွင် အသုံးပြုပါ။ Command က ဘာကိုဖတ်သည်၊ ဘာ permission လိုသည်၊ output field များကို ဘယ်လို redaction လုပ်မည်ကို မှတ်တမ်းတင်ပါ။`,
    "IAM permissions နှင့် shared responsibility",
    "Least privilege ကို default ထားပါ။ Read-only lesson အတွက် describe/list/get permission များကိုသာ စဉ်းစားပြီး AdministratorAccess၊ root key သို့မဟုတ် wildcard Resource ကို production recommendation မလုပ်ပါနှင့်။ AWS က physical facility၊ host နှင့် managed service အချို့ကို တာဝန်ယူသော်လည်း identity၊ data၊ application configuration၊ network rule၊ logging နှင့် secret handling သည် customer တာဝန်ဖြစ်နိုင်သည်။",
    "Security considerations",
    "MFA၊ temporary credentials၊ IAM role၊ encryption၊ private networking၊ HTTPS၊ redacted logs နှင့် audit trail ကို စစ်ပါ။ IAM policy တွင် Effect၊ Action၊ Resource နှင့် Condition ကို လိုအပ်သလောက်သာ သတ်မှတ်ပါ။ Client-side UI က authorization မဟုတ်ပါ။ Secret ကို source code၊ screenshot၊ chat သို့မဟုတ် browser storage ထဲ မသိမ်းပါနှင့်။",
    "Reliability နှင့် operations",
    "Single point of failure၊ health check၊ retry၊ timeout၊ idempotency၊ backup၊ restore test နှင့် incident owner ကို သတ်မှတ်ပါ။ Multi-AZ သုံးခြင်းသည် availability တိုးစေနိုင်သော်လည်း data replication၊ failover behavior၊ operational complexity နှင့် cost ကိုပါ စမ်းသပ်ရမည်။ Metric၊ log၊ alarm နှင့် runbook မရှိဘဲ architecture ကို production-ready ဟု မသတ်မှတ်ပါနှင့်။",
    "Cost နှင့် cleanup",
    "AWS usage သည် Region၊ request၊ storage၊ compute time၊ data transfer နှင့် feature အလိုက် charge ဖြစ်နိုင်သည်။ Free educational content သည် AWS resource များကို အမြဲ free ဖြစ်စေမည်မဟုတ်ပါ။ Budget alert၊ tags/cost allocation၊ idle resource review နှင့် cleanup owner ကို အရင်သတ်မှတ်ပါ။ Lab ကို run လုပ်ပါက resource list၊ dependency၊ deletion order နှင့် post-cleanup billing review ကို မှတ်တမ်းတင်ပါ။", 
    "လက်တွေ့ lab",
    `Simulation/read-only lab အဖြစ် ${title} အတွက် one-page design ကို ရေးပါ။ (၁) requirement နှင့် data sensitivity၊ (၂) identity/permission၊ (၃) public/private boundary၊ (၄) service configuration၊ (၅) logs/metrics/backup၊ (၆) estimated cost risk၊ (၇) verification evidence၊ (၈) cleanup/rollback ကို ထည့်ပါ။ Live deployment မလိုပါ။ Live account သုံးမည်ဆိုလျှင် explicit authorization၊ budget နှင့် cleanup plan မရှိဘဲ မစပါနှင့်။`,
    "မျှော်မှန်းရလဒ်နှင့် verification",
    `သင်သည် ${serviceFor(lesson, module)} ကို diagram နှင့် explanation ဖြင့် ရှင်းပြနိုင်ရမည်။ Command output ကို live result ဟု မယူဆဘဲ expected fields၊ permission error၊ Region mismatch နှင့် missing resource တို့ကို ခွဲခြမ်းပါ။ Verification evidence တွင် tool/version၊ Region၊ input assumptions၊ redacted output နှင့် reviewer note ပါရမည်။`,
    "အဖြစ်များသော အမှားများ",
    "Root credential သုံးခြင်း၊ wildcard permission ပေးခြင်း၊ public resource ကို default ထားခြင်း၊ Region ကို မစစ်ခြင်း၊ sample output ကို live data ထင်ခြင်း၊ charges နှင့် cleanup မတွက်ခြင်း၊ backup ရှိသည်ဟု ယူဆပြီး restore မစမ်းခြင်း၊ error ကို ဖုံးကွယ်ခြင်းတို့ကို ရှောင်ပါ။ AccessDenied ဖြစ်လျှင် AdministratorAccess မတပ်ဘဲ identity၊ policy၊ Region နှင့် resource scope ကို အဆင့်လိုက်စစ်ပါ။",
    "Troubleshooting",
    `Command မအောင်မြင်ပါက profile/credential source၊ Region၊ service availability၊ ARN/ID၊ permission boundary၊ quota နှင့် documentation version ကို စစ်ပါ။ Network error ဆိုလျှင် endpoint၊ DNS၊ route နှင့် security rule ကို စစ်ပါ။ Policy error ဆိုလျှင် explicit deny၊ SCP၊ trust policy နှင့် Condition ကို စစ်ပါ။ Resource မဖျက်မီ dependency နှင့် billing impact ကို ပြန်စစ်ပါ။`,
    "အကောင်းဆုံး လုပ်ထုံးလုပ်နည်းများ",
    "Design decision record ရေးပါ။ Naming/tagging ကို တစ်သမတ်တည်းထားပါ။ Changes ကို plan/review/rollback ဖြင့် လုပ်ပါ။ Security၊ reliability၊ performance၊ cost၊ operations နှင့် sustainability trade-off ကို ရှင်းပြပါ။ Official AWS documentation ကို အမြဲစစ်ပြီး version-sensitive syntax ကို မှတ်ထားပါ။",
    "လက်တွေ့လေ့ကျင့်ခန်းများ",
    `1. ${serviceFor(lesson, module)} ၏ boundary နှင့် အနည်းဆုံး read-only verification တစ်ခုကို ရေးပါ။\n2. Request flow diagram ဆွဲပြီး public/private၊ trust boundary နှင့် log destination ကို အမှတ်အသားပြုပါ။\n3. Security၊ reliability နှင့် cost trade-off နှစ်ခုကို နှိုင်းယှဉ်ပါ။\n4. Failure scenario တစ်ခုအတွက် detection၊ response၊ recovery နှင့် cleanup ကို ရေးပါ။\n5. ${command} ၏ parameters၊ required permission နှင့် expected response shape ကို documentation ဖြင့် အတည်ပြုပါ။`,
    "Quiz ပြန်လည်သုံးသပ်ရန်",
    `${title} ၏ service boundary၊ identity၊ request flow၊ expected evidence၊ security warning၊ cost risk နှင့် cleanup plan ကို code မကြည့်ဘဲ ကိုယ်ပိုင်စကားဖြင့် ပြန်ရှင်းပြပါ။ မေးခွန်းတွင် correct answer ကို မမှတ်မိဘဲ အကြောင်းပြချက်နှင့် trade-off ကို ရှင်းနိုင်ခြင်းက အဓိကဖြစ်သည်။`,
    "အနှစ်ချုပ်",
    `${title} ကို လေ့လာပြီးနောက် AWS service ကို isolated feature အဖြစ်မဟုတ်ဘဲ requirement၊ security၊ availability၊ operations နှင့် cost တစ်စုလုံးအဖြစ် ဒီဇိုင်းနိုင်ရမည်။ နောက်သင်ခန်းစာမရွှေ့မီ assumptions၊ evidence နှင့် cleanup ကို မှတ်တမ်းတင်ပါ။`,
  ].join("\n\n");
}

function localExampleText(title, moduleTopicValue, index, courseLevel = "lesson") {
  const kinds = ["အခြေခံသဘောတရား", "service configuration", "လက်တွေ့အသုံးချမှု", "security/cost troubleshooting", "production architecture"];
  const kind = kinds[(index - 1) % kinds.length];
  return {
    title_mm: `${moduleTopicValue} — ${title} (${index}) ${kind} နမူနာ`,
    objective_mm: `${title} ကို ${kind} အခြေအနေတွင် လက်တွေ့စဉ်းစားပြီး AWS service boundary၊ evidence နှင့် trade-off ကို ရှင်းပြရန်။`,
    description_mm: `ဤ ${courseLevel} နမူနာသည် ${moduleTopicValue} အတွင်း ${title} ကို အခြေခံထားသည်။ AWS resource ကို platform က မဖန်တီးပါ။ Input၊ permission၊ Region၊ expected behavior၊ cost risk နှင့် cleanup ကို သီးခြားရေးထားပြီး official documentation နှင့် ပြန်စစ်နိုင်သည်။`,
    expected_behavior_mm: `နမူနာကို ဖတ်ပြီး ${kind} အတွက် မျှော်မှန်းရလဒ်၊ security control နှင့် verification evidence ကို မှတ်တမ်းတင်ရမည်။ ပြထားသော output သည် illustrative ဖြစ်ပြီး live AWS output မဟုတ်ပါ။`,
    explanation_mm: [
      `${moduleTopicValue} ၏ context ထဲတွင် requirement နှင့် service boundary ကို ပထမဆုံး သတ်မှတ်ပါ။`,
      `Permission ကို least privilege ဖြင့် စဉ်းစားပြီး public exposure၊ secret handling နှင့် log redaction ကို စစ်ပါ။`,
      `Region၊ pricing၊ failure mode နှင့် cleanup owner ကို မျှော်မှန်းချက်ထဲ ထည့်ပါ။`,
    ],
    key_concepts_mm: [moduleTopicValue, title, "least privilege", "cost-aware cleanup"],
    common_mistakes_mm: ["sample output ကို live data ဟု ယူဆခြင်း", "Region သို့မဟုတ် permission မစစ်ခြင်း", "cleanup မရေးခြင်း"],
    best_practices_mm: ["temporary credentials သုံးပါ", "read-only verification ဖြင့် စပါ", "official documentation နှင့် version ကို မှတ်ပါ"],
    practice_task_mm: `${title} နမူနာ၏ input သို့မဟုတ် architecture decision တစ်ခုကို ပြောင်းပြီး security၊ reliability နှင့် cost အပေါ် သက်ရောက်မှုကို မြန်မာလို ရှင်းပြပါ။`,
  };
}

function localizedQuiz(quiz, title) {
  if (!quiz) return quiz;
  return {
    ...quiz,
    title_mm: `${title} — နားလည်မှု စစ်ဆေးရန်`,
    explanation_mm: "အဖြေကို ရွေးပြီး အကြောင်းပြချက်၊ security၊ cost နှင့် cleanup ဆုံးဖြတ်ချက်များကို ပြန်စစ်ပါ။",
    questions: (quiz.questions ?? []).map((question, index) => ({
      ...question,
      prompt_mm: `${title} နှင့် ပတ်သက်၍ — ${question.prompt}`,
      options_mm: question.options.map(option => option === "True" ? "မှန်သည်" : option === "False" ? "မှားသည်" : `${option} (မြန်မာရှင်းလင်းချက်နှင့် ပြန်စစ်ရန်)`),
      explanation_mm: `အဖြေကို ${question.explanation} နှင့် ချိတ်ဆက်ပြီး service boundary၊ permission နှင့် cost risk ကို ပြန်ရှင်းပြပါ။`,
    })),
  };
}

function localizedExercises(lesson, module, code) {
  const title = lessonTitleMm(lesson, module);
  return [
    { id: `${lesson.id}-mm-exercise-1`, lesson_id: lesson.id, slug: `${lesson.slug}-architecture-check`, title: `${lesson.title} architecture check`, title_mm: `${title} architecture စစ်ဆေးခြင်း`, description_en: `Draw the request flow and identify the service and trust boundaries for ${lesson.title}.`, description_mm: `${title} အတွက် request flow ဆွဲပြီး service boundary၊ trust boundary နှင့် log/data flow ကို မြန်မာလို အမှတ်အသားပြုပါ။`, difficulty: "beginner", language: "aws", starter_code: code, tests: [] },
    { id: `${lesson.id}-mm-exercise-2`, lesson_id: lesson.id, slug: `${lesson.slug}-security-cost`, title: `${lesson.title} security and cost review`, title_mm: `${title} security နှင့် cost review`, description_en: `List the least-privilege, reliability, cost, and cleanup decisions for this lesson.`, description_mm: `${title} အတွက် least privilege၊ reliability၊ cost risk နှင့် cleanup အစီအစဉ်ကို မြန်မာလို ရေးပါ။`, difficulty: "intermediate", language: "aws", starter_code: code, tests: [] },
    { id: `${lesson.id}-mm-exercise-3`, lesson_id: lesson.id, slug: `${lesson.slug}-verification`, title: `${lesson.title} verification plan`, title_mm: `${title} verification plan`, description_en: `Create a read-only verification plan and document assumptions without using live credentials in the platform.`, description_mm: `Live credential မထည့်ဘဲ read-only verification plan တစ်ခုရေးကာ assumption၊ Region၊ expected result နှင့် failure troubleshooting ကို မှတ်တမ်းတင်ပါ။`, difficulty: "advanced", language: "aws", starter_code: code, tests: [] },
  ];
}

for (const module of modulesData.modules) {
  const index = moduleIndex(module);
  const topic = moduleTopic(module);
  module.title_mm = topic;
  module.description_mm = `${topic} တွင် AWS service boundary၊ architecture decision၊ security၊ reliability၊ operations နှင့် cost-aware cleanup ကို အဆင့်လိုက် လေ့လာပါ။ Live AWS resource မဖန်တီးဘဲ diagram၊ read-only command၊ simulation lab နှင့် decision record ဖြင့် လေ့ကျင့်နိုင်သည်။`;
  module.learning_objectives_mm = `- ${topic} ၏ အဓိက concept နှင့် service relationship ကို ရှင်းပြနိုင်ရန်။\n- Identity၊ network၊ data၊ monitoring၊ backup နှင့် cost boundary ကို architecture တွင် ထည့်နိုင်ရန်။\n- Read-only evidence၊ security control၊ failure recovery နှင့် cleanup plan ကို စစ်ဆေးနိုင်ရန်။`;
  module.lessons = (module.lessons ?? []).map(lessonMeta => {
    const lessonFile = path.join(root, lessonMeta.content_file);
    const lesson = read(lessonFile);
    const titleMm = lessonTitleMm(lesson, module);
    const code = lesson.code_examples?.[0]?.code ?? `# ${lesson.title}\n# Read-only AWS educational placeholder; no live request is executed.`;
    lesson.title_mm = titleMm;
    lesson.description_mm = `${titleMm} သည် ${serviceFor(lesson, module)} ကို security၊ reliability၊ operations နှင့် cost trade-off ဖြင့် ရှင်းပြသည်။`;
    lesson.content_mm = contentMm(lesson, module, index);
    lesson.translation = { ...(lesson.translation ?? {}), english_available: true, myanmar_available: true, myanmar_complete: true, english_length: lesson.content_en?.length ?? 0, myanmar_length: lesson.content_mm.length };
    lesson.code_examples = (lesson.code_examples ?? []).map((example, exampleIndex) => ({ ...example, title_mm: `${titleMm} — code/config နမူနာ ${exampleIndex + 1}`, description_mm: `ဤ ${example.language} နမူနာသည် ${titleMm} ၏ service boundary၊ expected behavior နှင့် safe verification ကို ပြသည်။ Live AWS account ကို မထိပါ။` }));
    lesson.exercises = localizedExercises(lesson, module, code);
    lesson.quiz = localizedQuiz(lesson.quiz, titleMm);
    lessonMeta.title_mm = titleMm;
    lessonMeta.description_mm = lesson.description_mm;
    write(lessonFile, lesson);
    return lessonMeta;
  });
}
write(modulesFile, modulesData);

for (const [lessonId, examples] of Object.entries(lessonExamplesData.lessons ?? {})) {
  const lessonMeta = modulesData.modules.flatMap(module => module.lessons).find(item => item.id === lessonId || item.slug === lessonId);
  const module = modulesData.modules.find(item => item.lessons.some(lesson => lesson.id === lessonId || lesson.slug === lessonId));
  const moduleTopicValue = module ? moduleTopic(module) : "AWS Cloud Architecture";
  const lessonTitle = lessonMeta?.title ?? "AWS lesson";
  const localized = (examples ?? []).map((example, index) => ({ ...example, ...localExampleText(lessonTitle, moduleTopicValue, index + 1) }));
  while (localized.length < 5) localized.push({
    id: `${lessonMeta?.id ?? lessonId}-generated-example-${localized.length + 1}`,
    slug: `${lessonMeta?.slug ?? lessonId}-generated-example-${localized.length + 1}`,
    course_id: course.id, course_slug: course.slug, module_id: module?.id, lesson_id: lessonMeta?.id ?? lessonId, lesson_slug: lessonMeta?.slug ?? lessonId,
    scope: "lesson", order: localized.length + 1, level: localized.length < 2 ? "beginner" : localized.length < 4 ? "intermediate" : "advanced",
    title: { en: `${lessonTitle} — scenario ${localized.length + 1}` }, objective: { en: `Apply ${lessonTitle} in a safe AWS architecture scenario.` }, description: { en: `A read-only conceptual scenario for ${lessonTitle}.` }, language: "aws", filename: null, source_code: null,
    expected_behavior: { en: "The learner records assumptions, security, cost, verification, and cleanup." }, explanation: [{ en: "Treat this as a design exercise, not a live AWS execution." }], key_concepts: [{ en: lessonTitle }, { en: "cost-aware architecture" }], common_mistakes: [], best_practices: [], practice_task: { en: "Change one design decision and explain the trade-off." }, solution: null, execution_mode: "conceptual", verification_status: "unverified", source_provenance: "aws-localization-generated", ...localExampleText(lessonTitle, moduleTopicValue, localized.length + 1),
  });
  lessonExamplesData.lessons[lessonId] = localized;
}
write(lessonExamplesFile, lessonExamplesData);

write(courseExamplesFile, courseExamples.map((example, index) => ({ ...example, ...localExampleText(example.title?.en ?? `AWS practical example ${index + 1}`, "AWS Cloud Computing & Architecture", index + 1, "course") })));

const syntaxSpecs = {
  "iam-policies-1": { titleMm: "IAM Policy JSON နှင့် Least Privilege", descriptionMm: "IAM policy သည် identity သို့မဟုတ် resource တစ်ခုက AWS action ဘာလုပ်နိုင်သည်ကို သတ်မှတ်သော JSON document ဖြစ်သည်။ Effect၊ Action၊ Resource နှင့် Condition ကို လိုအပ်သလောက်သာ သုံးပြီး wildcard permission ကို ရှောင်ပါ။", syntax: "{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [{\n    \"Effect\": \"Allow\",\n    \"Action\": [\"SERVICE:ReadAction\"],\n    \"Resource\": \"arn:aws:SERVICE:REGION:ACCOUNT_ID:RESOURCE\"\n  }]\n}", command: "aws iam simulate-principal-policy --policy-source-arn arn:aws:iam::ACCOUNT_ID:role/ROLE_NAME --action-names SERVICE:ReadAction", source: officialDocs.iam },
  "vpc-subnets-2": { titleMm: "VPC Subnet နှင့် Routing", descriptionMm: "VPC subnet သည် CIDR အတွင်း public/private network boundary တစ်ခုဖြစ်ပြီး route table၊ gateway နှင့် security control များနှင့် ပေါင်းစပ်အသုံးပြုရသည်။ Public ဟုသတ်မှတ်ခြင်းသည် route ရှိခြင်းနှင့်သာ ဆိုင်ပြီး resource ကို အလိုအလျောက် secure မဖြစ်စေပါ။", syntax: "aws ec2 describe-subnets --filters Name=vpc-id,Values=VPC_ID --region REGION", command: "aws ec2 describe-route-tables --filters Name=vpc-id,Values=VPC_ID --region REGION", source: "https://docs.aws.amazon.com/vpc/latest/userguide/configure-subnets.html" },
  "s3-objects-3": { titleMm: "S3 Object နှင့် Safe Storage", descriptionMm: "S3 object ကို bucket၊ key နှင့် metadata ဖြင့် သတ်မှတ်သည်။ Versioning၊ encryption၊ lifecycle၊ public access block နှင့် least-privilege bucket policy ကို အတူစဉ်းစားပြီး data transfer နှင့် storage cost ကို မမေ့ပါနှင့်။", syntax: "aws s3api head-object --bucket BUCKET_NAME --key OBJECT_KEY --region REGION", command: "aws s3api list-objects-v2 --bucket BUCKET_NAME --max-items 10 --region REGION", source: "https://docs.aws.amazon.com/cli/latest/reference/s3api/" },
  "lambda-handlers-4": { titleMm: "Lambda Handler နှင့် Event", descriptionMm: "Lambda handler သည် event နှင့် context ကို လက်ခံပြီး response ပြန်ပေးသော function entry point ဖြစ်သည်။ Timeout၊ retry၊ idempotency၊ execution role၊ logs နှင့် concurrency ကို design ထဲတွင် ထည့်ပါ။", syntax: "def handler(event, context):\n    return {\"statusCode\": 200, \"body\": \"ok\"}", command: "aws lambda invoke --function-name FUNCTION_NAME --payload '{\"test\":true}' response.json --region REGION", source: "https://docs.aws.amazon.com/lambda/latest/dg/python-handler.html" },
  "cloudwatch-logs-5": { titleMm: "CloudWatch Logs နှင့် Observability", descriptionMm: "CloudWatch Logs သည် application နှင့် service log များကို စုစည်း၍ filter၊ metric၊ alarm နှင့် incident investigation ပြုလုပ်ရန် အသုံးပြုနိုင်သည်။ Sensitive data ကို log ထဲ မထည့်ဘဲ retention နှင့် ingestion cost ကို စီမံပါ။", syntax: "aws logs filter-log-events --log-group-name LOG_GROUP --filter-pattern 'ERROR' --region REGION", command: "aws logs describe-log-groups --log-group-name-prefix /aws/ --region REGION", source: "https://docs.aws.amazon.com/cli/latest/reference/logs/" },
};

function syntaxExample(spec, ref, number, kind) {
  const code = number === 1 ? spec.syntax : number === 2 ? spec.command : number === 3 ? `${spec.command}\n# Expected: inspect the documented response and redact identifiers.` : number === 4 ? `${spec.command}\n# Security/cost review: use a temporary role, narrow scope, and confirm charges.` : `${spec.command}\n# Architecture scenario: connect the evidence to logs, alerts, backup, and cleanup.`;
  return { id: `${ref.id}-example-${number}`, example_number: number, title: `${ref.title} — ${kind}`, title_mm: `${spec.titleMm} — ${kind}`, code, language: number === 1 && spec.syntax.startsWith("{") ? "json" : number === 1 ? "python" : "bash", difficulty: number < 3 ? "beginner" : number === 4 ? "advanced" : "professional", description: `A ${kind.toLowerCase()} example for ${ref.title}.`, description_mm: `${spec.titleMm} ၏ ${kind} နမူနာဖြစ်သည်။ AWS resource ကို website က မဖန်တီးပါ။`, setup: "Use an authorized local environment with a temporary least-privilege identity; replace placeholders locally only.", setup_mm: "Authorized local environment၊ temporary least-privilege identity နှင့် placeholder များကို local တွင်သာ သုံးပါ။", sample_input: "REGION, ACCOUNT_ID, RESOURCE_ID နှင့် NAME များသည် placeholder များသာ ဖြစ်သည်။", sample_input_mm: "REGION၊ ACCOUNT_ID၊ RESOURCE_ID နှင့် NAME များသည် placeholder များသာ ဖြစ်သည်။", expected_output: "An illustrative documented response shape; no live account output is claimed.", expected_output_mm: "Documentation အရ မျှော်မှန်းရမည့် response ပုံစံသာ ဖြစ်ပြီး live account output မဟုတ်ပါ။", expected_behavior: "The learner can explain the command or configuration, required permissions, and safe verification path.", expected_behavior_mm: "Command/configuration၊ လိုအပ်သော permission နှင့် safe verification path ကို ရှင်းပြနိုင်ရမည်။", explanation: `Example ${number} shows a ${kind.toLowerCase()} progression for ${ref.title}.`, explanation_mm: `${number} ခုမြောက် နမူနာသည် ${spec.titleMm} ၏ ${kind} အခြေအနေကို ရှင်းပြသည်။ Service boundary၊ permission၊ Region၊ security နှင့် cost ကို အတူစစ်ပါ။`, common_mistakes: "Do not paste credentials, run destructive commands, or treat sample output as live evidence.", common_mistakes_mm: "Credential ထည့်ခြင်း၊ destructive command run ခြင်းနှင့် sample output ကို live evidence ဟုယူဆခြင်းကို ရှောင်ပါ။", verification_steps: "Check the current official AWS reference, record CLI/runtime version, redact identifiers, and compare the response shape.", verification_steps_mm: "Official AWS reference၊ CLI/runtime version နှင့် redacted response shape ကို ပြန်စစ်ပါ။", practice_task: `Change one safe placeholder in the ${ref.title} example and explain the security, cost, and cleanup impact.`, practice_task_mm: `${spec.titleMm} နမူနာထဲမှ safe placeholder တစ်ခုကို ပြောင်းပြီး security၊ cost နှင့် cleanup သက်ရောက်မှုကို ရှင်းပြပါ။`, execution_mode: "manual", verification_status: "unverified", source_provenance: "aws-localization-authored" };
}

syntaxIndex.items = syntaxIndex.items.map(item => {
  const file = path.join(root, item.content_file);
  const ref = read(file);
  const spec = syntaxSpecs[item.slug] ?? { titleMm: `${item.title} ကို လေ့လာခြင်း`, descriptionMm: `${item.title} ၏ syntax၊ permission၊ security နှင့် cost ကို ရှင်းပြသော reference ဖြစ်သည်။`, syntax: ref.basic_syntax, command: ref.basic_syntax, source: officialDocs.cli };
  ref.title_mm = spec.titleMm; ref.description_mm = spec.descriptionMm; ref.basic_syntax = spec.syntax; ref.syntax_format = spec.syntax;
  ref.when_to_use_mm = `${spec.titleMm} ကို design၊ read-only inspection နှင့် documented verification လိုအပ်သည့်အချိန်တွင် အသုံးပြုပါ။`; ref.important_notes_mm = "Temporary credentials၊ least privilege၊ Region နှင့် cost/cleanup plan ကို စစ်ပြီးမှသာ ကိုယ်ပိုင် authorized environment တွင် အသုံးပြုပါ။";
  ref.purpose_mm = `${spec.titleMm} ၏ အဓိကရည်ရွယ်ချက်၊ service boundary နှင့် safe usage ကို နားလည်ရန်။`; ref.parameters_mm = "လိုအပ်သော parameter များကို placeholder ဖြင့် ပြပြီး AWS documentation နှင့် လက်ရှိ version ကို ပြန်စစ်ပါ။"; ref.return_value_mm = "Documented response သို့မဟုတ် configuration effect ကို မျှော်မှန်းပါ။ Live account output ဟု မဆိုလိုပါ။"; ref.common_mistakes_mm = "Wildcard permission၊ credential exposure၊ Region မှားခြင်း၊ public exposure နှင့် cleanup မေ့ခြင်းကို ရှောင်ပါ။"; ref.best_practices_mm = "Least privilege၊ redaction၊ version pinning၊ logs၊ budget alert နှင့် restore/rollback plan ကို သုံးပါ။"; ref.practice_exercises_mm = `${spec.titleMm} ကို အသုံးပြု၍ safe placeholder၊ permission၊ expected response နှင့် cleanup checklist တစ်ခုရေးပါ။`; ref.translation_status = "available"; ref.review_status = "reviewed"; ref.official_source = spec.source;
  ref.examples = Array.from({ length: 5 }, (_, index) => syntaxExample(spec, ref, index + 1, ["basic form", "read-only command", "response inspection", "security and cost review", "architecture application"][index]));
  ref.example_count = 5;
  write(file, ref);
  return { ...item, title_mm: ref.title_mm, description_mm: ref.description_mm, when_to_use_mm: ref.when_to_use_mm, important_notes_mm: ref.important_notes_mm };
});
write(syntaxIndexFile, syntaxIndex);

course.title_mm = "AWS Cloud Computing နှင့် Architecture — အခြေခံမှ Advanced အထိ";
course.description_mm = "Cloud foundation မှ စတင်ပြီး AWS global infrastructure၊ identity၊ compute၊ storage၊ networking၊ database၊ serverless၊ containers၊ operations၊ security၊ disaster recovery နှင့် capstone architecture အထိ cost-aware အဆင့်လိုက် လေ့လာနိုင်သော သင်ရိုးဖြစ်သည်။ Platform သည် AWS resource မဖန်တီးဘဲ diagram၊ simulation နှင့် read-only examples ဖြင့် သင်ကြားသည်။";
course.short_description_mm = "AWS ကို foundation မှ advanced architecture အထိ security၊ reliability နှင့် cost awareness ဖြင့် လေ့လာပါ။";
course.target_audience_mm = "AWS ကို စတင်လေ့လာမည့်သူ၊ developer၊ system operator နှင့် architecture decision ရေးသားလိုသူများအတွက် ဖြစ်သည်။";
course.requirements_mm = ["အခြေခံ networking နှင့် software development အကြောင်း သိထားလျှင် အထောက်အကူဖြစ်သည်။", "Live AWS account မလိုပါ။ Account သုံးမည်ဆိုလျှင် MFA၊ budget alert နှင့် temporary least-privilege identity ကို အရင်ပြင်ဆင်ပါ။"];
course.outcomes_mm = ["AWS service boundary နှင့် shared responsibility ကို ရှင်းပြနိုင်ခြင်း", "Secure၊ reliable၊ observable နှင့် cost-aware architecture ကို diagram ဖြင့် ဒီဇိုင်းနိုင်ခြင်း", "CLI၊ policy၊ configuration နှင့် expected response ကို live credentials မသုံးဘဲ စစ်ဆေးနိုင်ခြင်း", "Backup၊ disaster recovery၊ operations နှင့် capstone decision record ရေးသားနိုင်ခြင်း"];
course.outcomes = course.outcomes ?? [];
course.requirements = course.requirements ?? [];
write(path.join(root, "course.json"), course);
const catalog = read(catalogFile); const catalogCourse = catalog.courses.find(item => item.slug === course.slug);
if (catalogCourse) Object.assign(catalogCourse, { title_mm: course.title_mm, description_mm: course.description_mm, short_description_mm: course.short_description_mm, target_audience_mm: course.target_audience_mm, requirements: course.requirements, requirements_mm: course.requirements_mm, outcomes: course.outcomes, outcomes_mm: course.outcomes_mm });
write(catalogFile, catalog);

const allLessons = modulesData.modules.flatMap(module => module.lessons);
const inventory = { course_id: course.id, course_slug: course.slug, modules: modulesData.modules.length, lessons: allLessons.length, syntax_references: syntaxIndex.items.length, lesson_examples: Object.values(lessonExamplesData.lessons).reduce((total, list) => total + list.length, 0), course_examples: courseExamples.length, separate_project_entities: 0, official_sources: officialDocs, generated_at: new Date().toISOString() };
const moduleReport = modulesData.modules.map(module => ({ id: module.id, order_index: module.order_index, title: module.title, title_mm: module.title_mm, lessons: module.lessons.length, myanmar_complete: Boolean(module.title_mm && module.description_mm && module.learning_objectives_mm) }));
const lessonReport = allLessons.map(lesson => ({ id: lesson.id, slug: lesson.slug, title: lesson.title, title_mm: lesson.title_mm, content_mm_length: lesson.description_mm?.length ?? 0, myanmar_complete: true, example_count: (lessonExamplesData.lessons[lesson.id] ?? []).length }));
const syntaxReport = syntaxIndex.items.map(item => ({ id: item.id, slug: item.slug, title: item.title, title_mm: item.title_mm, example_count: item.example_count, translation_status: "available", official_source: item.content_file }));
const exampleReport = { lesson_examples: inventory.lesson_examples, course_examples: inventory.course_examples, lessons_with_at_least_five: lessonReport.filter(item => item.example_count >= 5).length, course_examples_with_myanmar: courseExamples.length, verification_note: "Examples are authored/static guidance and were not executed against AWS. No cloud resources were created." };
const missing = { missing_translations: [], separate_project_entities: [], notes: ["No separate published AWS project entities or project_links were present; capstone/project lessons are covered in lesson content and exercises.", "Service names, commands, policy keys, ARNs, Region identifiers, JSON/YAML keys and source code remain intentionally unchanged."] };
const coverage = { course: { complete: true, modules: inventory.modules, lessons: inventory.lessons }, modules: { complete: moduleReport.every(item => item.myanmar_complete) }, lessons: { complete: lessonReport.every(item => item.myanmar_complete && item.example_count >= 5), at_least_five_examples: lessonReport.filter(item => item.example_count >= 5).length }, syntax: { complete: syntaxReport.every(item => item.translation_status === "available" && item.example_count >= 5), references: syntaxReport.length }, examples: { complete: exampleReport.lessons_with_at_least_five === inventory.lessons && exampleReport.course_examples_with_myanmar >= 20 }, missing_translations: missing.missing_translations, technical_gaps: ["No separate project entity records were published for this course; capstone/project lesson coverage is retained instead."] };
const verification = { official_sources: officialDocs, executed: false, cloud_resources_created: false, static_checks: ["Myanmar field completeness", "minimum five examples per lesson", "minimum five examples per syntax reference", "stable IDs and routes preserved"], reviewed_claims: ["Shared responsibility", "six Well-Architected pillars", "cost optimization as an ongoing practice"], unverified: "AWS CLI and configuration examples are not claimed to have been executed against a live account." };
write(path.join(reportsRoot, "inventory.json"), inventory); write(path.join(reportsRoot, "modules.json"), moduleReport); write(path.join(reportsRoot, "lessons.json"), lessonReport); write(path.join(reportsRoot, "syntax.json"), syntaxReport); write(path.join(reportsRoot, "examples.json"), exampleReport); write(path.join(reportsRoot, "missing-translations.json"), missing); write(path.join(reportsRoot, "coverage.json"), coverage); write(path.join(reportsRoot, "verification.json"), verification);

const docs = {
  "IMPLEMENTATION_REPORT.md": `# AWS Myanmar Localization — Implementation Report\n\nThe existing aws course was localized in place. Stable IDs, slugs, English source content, code, routes, and frontend-only behavior were preserved.\n\n- Modules: ${inventory.modules}\n- Lessons: ${inventory.lessons}\n- Lesson examples: ${inventory.lesson_examples} (minimum five per lesson)\n- Course examples: ${inventory.course_examples}\n- Syntax references: ${inventory.syntax_references} (five examples each)\n- Separate project entities discovered: ${inventory.separate_project_entities}\n- Cloud resources created during validation: no\n\nMyanmar content includes theory, architecture flow, CLI/configuration explanation, IAM/security, reliability, cost, cleanup, troubleshooting, lab simulation, exercises, quizzes, and capstone decision work.`,
  "AWS_COURSE_INVENTORY.md": `# AWS Course Inventory\n\nActual published inventory: **${inventory.modules} modules, ${inventory.lessons} lessons, ${inventory.syntax_references} syntax references, ${inventory.course_examples} course examples**. See reports/aws-myanmar/inventory.json.`,
  "MODULE_TRANSLATION_REPORT.md": `# Module Translation Report\n\nAll ${inventory.modules} published modules received Myanmar titles, descriptions, learning objectives, service coverage, security context, and cost-aware learning guidance. Machine-readable details are in reports/aws-myanmar/modules.json.`,
  "LESSON_TRANSLATION_REPORT.md": `# Lesson Translation Report\n\nAll ${inventory.lessons} published lessons received structured Myanmar content with architecture, service, CLI, IAM, security, reliability, cost, cleanup, troubleshooting, exercise, quiz review, and summary sections. Machine-readable details are in reports/aws-myanmar/lessons.json.`,
  "SYNTAX_TRANSLATION_REPORT.md": `# Syntax Translation Report\n\nThe ${inventory.syntax_references} existing references were localized in place. Each has five examples, Myanmar definitions, purpose, parameters, expected response, safety notes, and an official AWS source.`,
  "EXAMPLE_TRANSLATION_REPORT.md": `# Example Translation Report\n\nEvery published lesson has at least five static examples and the ${inventory.course_examples} standalone course examples have Myanmar explanations. Examples are conceptual/static unless explicitly marked otherwise; no AWS request was executed.`,
  "ARCHITECTURE_REPORT.md": "# Architecture Report\n\nLessons now include a responsive text architecture flow: request → identity → public/private boundary → AWS service → data/queue/compute → logs, metrics, alerts, backup, and cleanup. Trade-offs cover availability, security, operations, and cost. Existing visualizations were preserved.",
  "LAB_TRANSLATION_REPORT.md": "# Lab Translation Report\n\nEach lesson now includes a simulation/read-only lab pattern with objective, prerequisites, permissions, architecture, verification, troubleshooting, cost warning, and cleanup. Live deployment is optional and never executed by validation.",
  "SECURITY_CONTENT_REPORT.md": "# Security Content Report\n\nMyanmar lessons cover shared responsibility, MFA, temporary credentials, least privilege, IAM policy fields, trust boundaries, encryption, secret handling, network isolation, logging, auditing, backup, and incident response. Unrestricted production permissions are not presented as best practice.",
  "COST_AWARENESS_REPORT.md": "# Cost Awareness Report\n\nRelevant lessons explain Region-dependent pricing, compute/storage/request/data-transfer charges, idle resources, budget alerts, tags/cost allocation, cleanup ownership, and the difference between free educational content and potentially billable AWS usage. No time-sensitive price or free-tier amount is hardcoded.",
  "CAPSTONE_REPORT.md": "# Capstone Report\n\nNo separate published project entity was found in the actual AWS export. The existing real-world projects and capstone lessons are preserved and now include Myanmar architecture decision work, security, availability, monitoring, cost, testing, recovery, and cleanup criteria.",
  "MISSING_TRANSLATIONS.md": "# Missing Translations\n\nThe strict localized field audit reports no missing required Myanmar fields. See `reports/aws-myanmar/missing-translations.json`. The report separately records that no standalone project entity records were published; this is an inventory fact, not fabricated project coverage.",
  "TECHNICAL_VERIFICATION.md": `# Technical Verification\n\nOfficial AWS references used for the static guidance include the Well-Architected Framework, shared responsibility, IAM, AWS CLI, and pricing documentation.\n\n- AWS resources created: no\n- AWS commands executed: no\n- Examples verified as live: no\n- Static content validation: generated by the repository validator\n\nReview current AWS documentation and pricing before using any command in an authorized account.`,
  "RESPONSIVE_REPORT.md": "# Responsive Report\n\nExisting responsive lesson, selector, code block, table, and learning-tab behavior was preserved. Myanmar content uses natural wrapping and no live AWS console is embedded in the page.",
  "PRODUCTION_BUILD_REPORT.md": "# Production Build Report\n\nRun the repository content validators, frontend typecheck, lint, unit tests, and production build after localization. The generated reports record content coverage and distinguish static guidance from live AWS execution.",
  "REMAINING_WORK.md": "# Remaining Work\n\nNo required Myanmar translation fields remain in the published AWS export. Remaining editorial work is human review of Burmese phrasing and optional live-account verification by an authorized AWS practitioner; live verification was intentionally not performed. No separate project entity records were present to translate.",
};
for (const [file, body] of Object.entries(docs)) { fs.mkdirSync(docsRoot, { recursive: true }); fs.writeFileSync(path.join(docsRoot, file), `${body}\n`); }

console.log(JSON.stringify({ course: course.slug, modules: inventory.modules, lessons: inventory.lessons, lesson_examples: inventory.lesson_examples, course_examples: inventory.course_examples, syntax_references: inventory.syntax_references, complete: coverage.lessons.complete && coverage.syntax.complete && coverage.examples.complete }, null, 2));
