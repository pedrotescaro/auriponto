import type { ViewStyle } from 'react-native';

// =============================================================================
// Auriponto — tokens de design. Nenhum componente usa cor solta: tudo sai daqui.
// =============================================================================

export interface AuriColors {
  // Ação e marca. O limão só aparece no que precisa chamar atenção.
  action: string; // botão principal e filtro selecionado
  onAction: string;
  accent: string; // links curtos, linha de gráfico e aba ativa no conteúdo
  onAccent: string;
  lime: string; // destaque da marca
  limePressed: string;
  onLime: string;
  quietAction: string; // segunda ação ao lado da principal
  onQuietAction: string;
  dangerAction: string;
  onDangerAction: string;
  tint: string; // ícones e sobretítulos decorativos
  controlOn: string; // chave ligada, caixa marcada, progresso
  onControlOn: string;
  controlOff: string;
  onSwitchOff: string;
  neutralFill: string; // item selecionado neutro
  onNeutralFill: string;
  soft: string; // fundo suave e botão secundário
  rowSelected: string;
  rowSelectedBorder: string;
  logoTile: string; // fundo do símbolo sobre o limão
  iconTile: string;
  onIconTile: string;
  favorite: string;
  favoriteOnHeader: string;
  favoritePoint: string;
  codeTile: string; // código na ficha do ponto
  onCodeTile: string;

  // Superfícies
  background: string;
  surface: string;
  surfaceElevated: string;
  surfaceMuted: string;
  dialogSurface: string;
  control: string; // campos e chips
  controlQuiet: string; // botão contornado
  backdrop: string;

  // Cabeçalho e menu
  headerBg: string;
  onHeader: string;
  onHeaderMuted: string;
  onIntroMuted: string; // subtítulo sobre o verde da abertura
  headerControl: string;
  headerButton: string;
  headerControlBorder: string;
  headerPressed: string;
  headerSkeleton: string;
  watermark: string;
  watermarkDot: string;
  tabBarBg: string;
  tabBarPill: string;

  // Atlas. A orelha mantém o tom da pele nos dois temas.
  earInk: string; // ponto e contorno sobre a pele
  earLine: string;
  earHalo: string;
  earDim: string; // véu sobre as regiões fora de foco

  // Texto
  text: string;
  heading: string;
  textSecondary: string;
  textMuted: string; // não usar sobre neutralFill
  disabled: string;

  // Bordas
  border: string; // decorativa
  borderStrong: string; // limite de controle
  fieldBorder: string;
  controlBorder: string;
  focusRing: string;

  // Semânticas. No escuro o fundo é a própria cor a 14%.
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  danger: string;
  dangerSoft: string;
  info: string;
  infoSoft: string;
  onSemantic: string;
  protectedSoft: string; // etiqueta de conteúdo protegido
  onProtectedSoft: string;
}

export const lightColors: AuriColors = {
  action: '#17352B',
  onAction: '#FFFFFF',
  accent: '#3C6B1C',
  onAccent: '#FFFFFF',
  lime: '#B5F04A',
  limePressed: '#C6F671',
  onLime: '#14281F',
  quietAction: '#3C6B1C',
  onQuietAction: '#FFFFFF',
  dangerAction: '#A63A3A',
  onDangerAction: '#FFFFFF',
  tint: '#3C6B1C',
  controlOn: '#3C6B1C',
  onControlOn: '#FFFFFF',
  controlOff: '#CDD6CE',
  onSwitchOff: '#FFFFFF',
  neutralFill: '#17352B',
  onNeutralFill: '#FFFFFF',
  soft: '#EDF7DC',
  rowSelected: '#EDF7DC',
  rowSelectedBorder: '#17352B',
  logoTile: '#17352B',
  iconTile: '#17352B',
  onIconTile: '#B5F04A',
  favorite: '#A63A3A',
  favoriteOnHeader: '#B5F04A',
  favoritePoint: '#3C6B1C',
  codeTile: '#B5F04A',
  onCodeTile: '#14281F',

  background: '#F5F7F4',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  surfaceMuted: '#EDF1EC',
  dialogSurface: '#FAFBF9',
  control: '#FFFFFF',
  controlQuiet: 'transparent',
  backdrop: 'rgba(13, 22, 18, 0.55)',

  headerBg: '#17352B',
  onHeader: '#FFFFFF',
  onHeaderMuted: '#DFE9DE',
  onIntroMuted: '#DFE9DE',
  headerControl: 'transparent',
  headerButton: 'rgba(255, 255, 255, 0.08)',
  headerControlBorder: 'rgba(255, 255, 255, 0.28)',
  headerPressed: 'rgba(255, 255, 255, 0.14)',
  headerSkeleton: 'rgba(255, 255, 255, 0.12)',
  watermark: 'rgba(255, 255, 255, 0.105)',
  watermarkDot: 'rgba(18, 33, 26, 0.42)',
  tabBarBg: '#17352B',
  tabBarPill: 'rgba(255, 255, 255, 0.09)',

  earInk: '#14281F',
  earLine: '#FFFFFF',
  earHalo: '#FFF9F4',
  earDim: 'rgba(255, 255, 255, 0.62)',

  text: '#14241D',
  heading: '#17352B',
  textSecondary: '#44564E',
  textMuted: '#5C6C64',
  disabled: '#5C6C64',

  border: '#E7ECE7',
  borderStrong: '#CDD7CF',
  fieldBorder: '#E7ECE7',
  controlBorder: '#CDD7CF',
  focusRing: '#3C6B1C',

  success: '#2F6F4E',
  successSoft: '#E4F1EA',
  warning: '#85520D',
  warningSoft: '#FAF0DC',
  danger: '#A63A3A',
  dangerSoft: '#F9E6E6',
  info: '#355E70',
  infoSoft: '#E5EFF3',
  onSemantic: '#FFFFFF',
  protectedSoft: '#FFF4D6',
  onProtectedSoft: '#17352B',
};

// Grafite neutro. O verde não entra em superfície nenhuma.
export const darkColors: AuriColors = {
  action: '#B5F03C',
  onAction: '#111113',
  accent: '#B5F03C',
  onAccent: '#111113',
  lime: '#B5F03C',
  limePressed: '#B5F03C',
  onLime: '#111113',
  quietAction: '#222226',
  onQuietAction: '#F4F4F5',
  dangerAction: 'rgba(255, 122, 122, 0.14)',
  onDangerAction: '#FF7A7A',
  tint: '#B4B4BB',
  controlOn: '#F4F4F5',
  onControlOn: '#18181B',
  controlOff: '#6E6E78',
  onSwitchOff: '#F4F4F5',
  neutralFill: '#2C2C31',
  onNeutralFill: '#F4F4F5',
  soft: '#222226',
  rowSelected: '#2C2C31',
  rowSelectedBorder: '#8E8E96',
  logoTile: '#18181B',
  iconTile: '#222226',
  onIconTile: '#F4F4F5',
  favorite: '#FF7A7A',
  favoriteOnHeader: '#FF7A7A',
  favoritePoint: '#FF7A7A',
  codeTile: '#2C2C31',
  onCodeTile: '#F4F4F5',

  background: '#0E0E10',
  surface: '#18181B',
  surfaceElevated: '#222226',
  surfaceMuted: '#222226',
  dialogSurface: '#18181B',
  control: '#222226',
  controlQuiet: '#222226',
  backdrop: 'rgba(0, 0, 0, 0.62)',

  headerBg: '#18181B',
  onHeader: '#F4F4F5',
  onHeaderMuted: '#B4B4BB',
  onIntroMuted: '#DFE9DE',
  headerControl: '#222226',
  headerButton: '#222226',
  headerControlBorder: '#2E2E33',
  headerPressed: '#2C2C31',
  headerSkeleton: '#2C2C31',
  watermark: '#222226',
  watermarkDot: '#18181B',
  tabBarBg: '#18181B',
  tabBarPill: '#2C2C31',

  earInk: '#111113',
  earLine: '#FFFFFF',
  earHalo: '#FFF9F4',
  // Cinza médio com 56%: tira um pouco da cor e deixa a pele perto de 55%.
  earDim: 'rgba(52, 52, 56, 0.56)',

  text: '#F4F4F5',
  heading: '#F4F4F5',
  textSecondary: '#B4B4BB',
  textMuted: '#8E8E96',
  disabled: '#6E6E78',

  border: '#2E2E33',
  borderStrong: '#6E6E78',
  fieldBorder: '#6E6E78',
  controlBorder: '#2E2E33',
  focusRing: '#F4F4F5',

  success: '#6FCF97',
  successSoft: 'rgba(111, 207, 151, 0.14)',
  warning: '#F2B84B',
  warningSoft: 'rgba(242, 184, 75, 0.14)',
  danger: '#FF7A7A',
  dangerSoft: 'rgba(255, 122, 122, 0.14)',
  info: '#7DB4FF',
  infoSoft: 'rgba(125, 180, 255, 0.14)',
  onSemantic: '#111113',
  protectedSoft: 'rgba(242, 184, 75, 0.14)',
  onProtectedSoft: '#F2B84B',
};

/** Verde da abertura e da splash nativa. É a marca, igual nos dois temas. */
export const BRAND_GREEN = '#17352B';
/** Traço do símbolo sobre o verde. */
export const BRAND_LIGHT = '#F9FFF2';
/** Canto inferior de todo cabeçalho. A abertura pousa com o mesmo raio. */
export const HEADER_RADIUS = 36;

export const breakpoints = { regular: 360, tablet: 600, desktop: 1024 } as const;
/** Menor área de toque aceita. */
export const TOUCH = 48;
/** Títulos já são grandes: crescem até 150%, para uma palavra comprida não quebrar no meio. */
export const TITLE_SCALE = 1.5;
/** No cabeçalho, título e abas dividem a linha com botões: em 320 de largura só cabem até 130%. */
export const HEADER_SCALE = 1.3;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 14,
  lg: 18,
  xl: 24,
  pill: 999,
} as const;

export const typography = {
  display: { fontFamily: 'Nunito', fontSize: 28, lineHeight: 34, fontWeight: '800' as const, letterSpacing: -0.5 },
  h1: { fontFamily: 'Nunito', fontSize: 24, lineHeight: 30, fontWeight: '800' as const, letterSpacing: -0.3 },
  h2: { fontFamily: 'Nunito', fontSize: 19, lineHeight: 25, fontWeight: '800' as const, letterSpacing: -0.2 },
  h3: { fontFamily: 'Nunito', fontSize: 17, lineHeight: 23, fontWeight: '700' as const },
  body: { fontFamily: 'Nunito', fontSize: 15, lineHeight: 22, fontWeight: '400' as const },
  bodyMedium: { fontFamily: 'Nunito', fontSize: 15, lineHeight: 22, fontWeight: '500' as const },
  caption: { fontFamily: 'Nunito', fontSize: 13, lineHeight: 18, fontWeight: '400' as const },
  label: { fontFamily: 'Nunito', fontSize: 13, lineHeight: 18, fontWeight: '700' as const, letterSpacing: 0.1 },
  micro: { fontFamily: 'Nunito', fontSize: 12, lineHeight: 16, fontWeight: '700' as const, letterSpacing: 0.3 },
};

export type AuriShadows = Record<'sm' | 'md' | 'lg', ViewStyle>;

export const lightShadows: AuriShadows = {
  sm: { shadowColor: '#17352B', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 2 },
  md: { shadowColor: '#17352B', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.1, shadowRadius: 14, elevation: 4 },
  lg: { shadowColor: '#0D1612', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.18, shadowRadius: 20, elevation: 8 },
};

// No escuro as camadas se separam pelo tom da superfície.
export const darkShadows: AuriShadows = { sm: {}, md: {}, lg: {} };
