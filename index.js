require('dotenv').config();
const { Client, EmbedBuilder, Events, GatewayIntentBits, MessageFlags, REST, Routes, SlashCommandBuilder } = require('discord.js');

const EPHEMERAL = { flags: MessageFlags.Ephemeral };
const MAX_RESULTS = 5;

const PROVERBS = [
  'الصبر مفتاح الفرج',
  'من جدّ وجد، ومن زرع حصد',
  'ما حكّ جلدك مثل ظفرك',
  'العلم في الصغر كالنقش على الحجر',
  'درهم وقاية خير من قنطار علاج',
  'الصديق وقت الضيق',
  'رب أخ لك لم تلده أمك',
  'إذا كان الكلام من فضة فالسكوت من ذهب',
  'على قد لحافك مدّ رجليك',
  'الجار قبل الدار',
  'الوقت من ذهب',
  'من طلب العُلا سهر الليالي',
  'ليس الخبر كالمعاينة',
  'العقل السليم في الجسم السليم',
  'أعطِ الخبز لخبازه ولو أكل نصفه',
  'الحاجة أم الاختراع',
  'عصفور في اليد خير من عشرة على الشجرة',
  'كل ممنوع مرغوب',
  'المكتوب ما منه مهروب',
  'القناعة كنز لا يفنى',
  'التأني من الرحمن والعجلة من الشيطان',
  'لا تؤجّل عمل اليوم إلى الغد',
  'الكلمة الطيبة صدقة',
  'حسن الظن من حسن العبادة',
  'إذا عُرف السبب بطل العجب',
];

const normalize = (text) => text
  .replace(/[\u064B-\u0652]/g, '')
  .replace(/[إأآ]/g, 'ا')
  .replace(/ى/g, 'ي')
  .replace(/ة/g, 'ه')
  .trim();

const commands = [
  new SlashCommandBuilder()
    .setName('proverb')
    .setDescription('مثل عربي عشوائي'),
  new SlashCommandBuilder()
    .setName('proverb-search')
    .setDescription('ابحث في الأمثال عن كلمة')
    .addStringOption((o) => o.setName('keyword').setDescription('الكلمة المطلوبة').setMinLength(2).setMaxLength(40).setRequired(true)),
].map((c) => c.toJSON());

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.once(Events.ClientReady, async (c) => {
  console.log(`Logged in as ${c.user.tag}`);
  const rest = new REST().setToken(process.env.DISCORD_TOKEN);
  const route = process.env.GUILD_ID
    ? Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID)
    : Routes.applicationCommands(process.env.CLIENT_ID);
  await rest.put(route, { body: commands });
  console.log('Slash commands registered');
});

client.on(Events.InteractionCreate, async (i) => {
  if (!i.isChatInputCommand()) return;

  if (i.commandName === 'proverb') {
    const proverb = PROVERBS[Math.floor(Math.random() * PROVERBS.length)];
    const embed = new EmbedBuilder().setTitle('مثل عربي').setDescription(proverb).setColor(0x5865f2);
    return i.reply({ embeds: [embed] });
  }

  if (i.commandName === 'proverb-search') {
    const keyword = normalize(i.options.getString('keyword', true));
    const matches = PROVERBS.filter((p) => normalize(p).includes(keyword)).slice(0, MAX_RESULTS);
    if (!matches.length) return i.reply({ content: 'ما لقيت أمثال فيها هذي الكلمة.', ...EPHEMERAL });
    return i.reply({ content: matches.map((p) => `- ${p}`).join('\n') });
  }
});

if (!process.env.DISCORD_TOKEN) throw new Error('ضع DISCORD_TOKEN في ملف .env');
client.login(process.env.DISCORD_TOKEN);
