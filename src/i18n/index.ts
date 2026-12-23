import { useUiStore } from '@/store/uiStore';
import { AppLanguage } from '@/types/domain';
import { enUS } from './enUS';
import { ptBR } from './ptBR';

const dictionaries = {
  'pt-BR': ptBR,
  'en-US': enUS,
} as const;

export function getDictionary(language: AppLanguage) {
  return dictionaries[language] ?? ptBR;
}

export function useTranslation() {
  const language = useUiStore((s) => s.language);
  const setLanguage = useUiStore((s) => s.setLanguage);
  return {
    t: getDictionary(language),
    language,
    setLanguage,
  };
}
