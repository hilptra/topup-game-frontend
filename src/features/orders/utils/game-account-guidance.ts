export interface GameAccountFieldGuidance {
  accountLabel: string;
  accountPlaceholder: string;
  serverLabel: string;
  serverPlaceholder: string;
  helperText: string;
}

type GuidanceDefinition = Partial<GameAccountFieldGuidance>;

const GAME_ACCOUNT_GUIDANCE_BY_SLUG: Record<string, GuidanceDefinition> = {
  'mobile-legends': {
    accountLabel: 'User ID',
    accountPlaceholder: 'Contoh: 123456789',
    serverLabel: 'Zone ID / Server ID',
    serverPlaceholder: 'Contoh: 2001',
    helperText:
      'Masukkan User ID dan Zone ID (Server ID) akun Mobile Legends tujuan Anda tanpa tanda kurung.',
  },
  'free-fire': {
    accountLabel: 'Player ID',
    accountPlaceholder: 'Contoh: 1234567890',
    helperText: 'Masukkan Player ID yang tertera pada halaman profil Free Fire Anda.',
  },
  'pubg-mobile': {
    accountLabel: 'Character ID',
    accountPlaceholder: 'Contoh: 5123456789',
    helperText: 'Masukkan Character ID PUBG Mobile dari profil akun Anda.',
  },
  'call-of-duty-mobile': {
    accountLabel: 'UID',
    accountPlaceholder: 'Contoh: 678901234567890',
    helperText: 'Masukkan UID akun Call of Duty Mobile tujuan Anda.',
  },
  'honor-of-kings': {
    accountLabel: 'Player ID',
    accountPlaceholder: 'Contoh: 123456789',
    helperText: 'Masukkan Player ID (UID) dari profil akun Honor of Kings Anda.',
  },
  'arena-of-valor': {
    accountLabel: 'Player ID',
    accountPlaceholder: 'Contoh: 1234567890',
    helperText: 'Masukkan Player ID akun Arena of Valor tujuan Anda.',
  },
  'wild-rift': {
    accountLabel: 'Riot ID',
    accountPlaceholder: 'Contoh: PlayerName#TAG',
    helperText:
      'Masukkan Riot ID beserta tagline (mis. Nama#TAG) sesuai akun League of Legends: Wild Rift.',
  },
  valorant: {
    accountLabel: 'Riot ID',
    accountPlaceholder: 'Contoh: PlayerName#TAG',
    helperText: 'Masukkan Riot ID beserta tagline (mis. Nama#TAG) sesuai akun Valorant Anda.',
  },
  'genshin-impact': {
    accountLabel: 'UID',
    accountPlaceholder: 'Contoh: 800012345',
    serverLabel: 'Server Region',
    serverPlaceholder: 'Contoh: Asia',
    helperText: 'Masukkan UID dan server region akun Genshin Impact (mis. Asia, America, Europe).',
  },
  'honkai-star-rail': {
    accountLabel: 'UID',
    accountPlaceholder: 'Contoh: 800012345',
    serverLabel: 'Server Region',
    serverPlaceholder: 'Contoh: Asia',
    helperText: 'Masukkan UID dan server region akun Honkai: Star Rail Anda.',
  },
  'zenless-zone-zero': {
    accountLabel: 'UID',
    accountPlaceholder: 'Contoh: 1300012345',
    serverLabel: 'Server Region',
    serverPlaceholder: 'Contoh: Asia',
    helperText: 'Masukkan UID dan server region akun Zenless Zone Zero Anda.',
  },
  'wuthering-waves': {
    accountLabel: 'UID',
    accountPlaceholder: 'Contoh: 900012345',
    serverLabel: 'Server Region',
    serverPlaceholder: 'Contoh: SEA',
    helperText: 'Masukkan UID dan server region akun Wuthering Waves (mis. SEA atau Asia).',
  },
  'ragnarok-m': {
    accountLabel: 'Character ID',
    accountPlaceholder: 'Contoh: 4300123456',
    serverLabel: 'Server',
    serverPlaceholder: 'Contoh: Eternal Love',
    helperText: 'Masukkan Character ID dan server karakter Ragnarok M tujuan Anda.',
  },
  roblox: {
    accountLabel: 'Username / User ID',
    accountPlaceholder: 'Contoh: username_roblox',
    helperText: 'Masukkan username atau User ID akun Roblox yang digunakan untuk menerima top-up.',
  },
  'steam-wallet': {
    accountLabel: 'Steam Account ID',
    accountPlaceholder: 'Contoh: steam_account_id',
    helperText: 'Masukkan ID akun Steam yang digunakan untuk menerima top-up atau referensi akun.',
  },
  minecraft: {
    accountLabel: 'Player ID / Username',
    accountPlaceholder: 'Contoh: Gamertag',
    helperText: 'Masukkan Player ID atau username yang digunakan untuk menerima top-up Minecraft.',
  },
  'clash-of-clans': {
    accountLabel: 'Player Tag',
    accountPlaceholder: 'Contoh: #2PP',
    helperText: 'Masukkan Player Tag akun Clash of Clans Anda (termasuk tanda # bila ada).',
  },
  'clash-royale': {
    accountLabel: 'Player Tag',
    accountPlaceholder: 'Contoh: #9ABC',
    helperText: 'Masukkan Player Tag akun Clash Royale Anda (termasuk tanda # bila ada).',
  },
  'brawl-stars': {
    accountLabel: 'Player Tag',
    accountPlaceholder: 'Contoh: #8XYZ',
    helperText: 'Masukkan Player Tag akun Brawl Stars Anda (termasuk tanda # bila ada).',
  },
  'sausage-man': {
    accountLabel: 'Player ID',
    accountPlaceholder: 'Contoh: abc1234',
    helperText: 'Masukkan ID akun yang digunakan untuk menerima top-up Sausage Man.',
  },
};

export function getGameAccountFieldGuidance(
  gameSlug: string,
  requiresServerId: boolean
): GameAccountFieldGuidance {
  const normalizedSlug = gameSlug.trim().toLowerCase();
  const specific = Object.hasOwn(GAME_ACCOUNT_GUIDANCE_BY_SLUG, normalizedSlug)
    ? GAME_ACCOUNT_GUIDANCE_BY_SLUG[normalizedSlug]
    : undefined;

  return {
    accountLabel: specific?.accountLabel ?? 'User ID Game',
    accountPlaceholder: specific?.accountPlaceholder ?? 'Contoh: 123456789',
    serverLabel: specific?.serverLabel ?? 'Server ID',
    serverPlaceholder: specific?.serverPlaceholder ?? 'Contoh: 2001',
    helperText:
      specific?.helperText ??
      (requiresServerId
        ? 'Masukkan ID akun dan Server ID yang digunakan untuk menerima top-up.'
        : 'Masukkan ID akun yang digunakan untuk menerima top-up.'),
  };
}
