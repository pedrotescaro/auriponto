import React, { useRef, useState } from 'react';
import {
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import {
  Activity,
  Brain,
  Calendar,
  ChevronDown,
  Heart,
  Moon,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQueryClient } from '@tanstack/react-query';
import { PROTOCOL_CATEGORIES } from '@/data/educationalSeed';
import { auriRepository } from '@/services/repositories/auriRepository';
import { useAuthStore } from '@/store/authStore';
import { useUiStore } from '@/store/uiStore';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, TOUCH, typography } from '@/theme/tokens';
import { Laterality } from '@/types/domain';

export interface CreateClinicalItemPayload {
  name: string;
  code: string;
  durationMinutes: number;
  categoryId: string;
  painEva: number;
  stressLevel: number;
  sleepQuality: number;
  wellbeingScore: number;
  description: string;
  laterality: Laterality;
  imageUri: string | null;
  imageName: string | null;
}

export interface CreateClinicalItemModalProps {
  triggerLabel?: string;
  title?: string;
  submitLabel?: string;
  scheduleLabel?: string;
  dismissLabel?: string;
  onSubmit?: (payload: CreateClinicalItemPayload) => void | Promise<void>;
  onSchedule?: (payload: CreateClinicalItemPayload) => void;
}

export const MODAL_DESIGN_RULES = {
  maxWidth: 672,
  breakpointPx: 640,
  buttonPadding: {
    paddingLeft: 16,
    paddingRight: 16,
    paddingTop: 10,
    paddingBottom: 10,
  },
  inputPadding: {
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  textareaPadding: 14,
  selectChevronEndPadding: 12,
  maxImageBytes: 5 * 1024 * 1024,
} as const;

const LATERALITY_OPTIONS: { value: Laterality; label: string }[] = [
  { value: 'right', label: 'Orelha Direita' },
  { value: 'left', label: 'Orelha Esquerda' },
  { value: 'bilateral', label: 'Bilateral' },
];

export const CreateClinicalItemModal: React.FC<CreateClinicalItemModalProps> = ({
  triggerLabel = 'Criar registro',
  title = 'Adicionar registro',
  submitLabel = 'Adicionar registro',
  scheduleLabel = 'Agendar',
  dismissLabel = 'Fechar',
  onSubmit,
  onSchedule,
}) => {
  const { colors, shadows } = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const router = useRouter();
  const queryClient = useQueryClient();
  const profile = useAuthStore((s) => s.profile);
  const showToast = useUiStore((s) => s.showToast);

  const isWide = width >= MODAL_DESIGN_RULES.breakpointPx;
  const [visible, setVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [selectOpen, setSelectOpen] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [duration, setDuration] = useState('45');
  const [categoryId, setCategoryId] = useState<string>(PROTOCOL_CATEGORIES[0].id);
  const [painEva, setPainEva] = useState('');
  const [stressLevel, setStressLevel] = useState('');
  const [sleepQuality, setSleepQuality] = useState('');
  const [wellbeingScore, setWellbeingScore] = useState('');
  const [description, setDescription] = useState('');
  const [laterality, setLaterality] = useState<Laterality>('bilateral');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [imageName, setImageName] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const selectedCategory =
    PROTOCOL_CATEGORIES.find((c) => c.id === categoryId) ?? PROTOCOL_CATEGORIES[0];

  const resetForm = () => {
    setName('');
    setCode('');
    setDuration('45');
    setCategoryId(PROTOCOL_CATEGORIES[0].id);
    setPainEva('');
    setStressLevel('');
    setSleepQuality('');
    setWellbeingScore('');
    setDescription('');
    setLaterality('bilateral');
    setImageUri(null);
    setImageName(null);
    setErrorMsg(null);
    setSelectOpen(false);
    setFocusedField(null);
  };

  const closeModal = () => {
    setSelectOpen(false);
    setFocusedField(null);
    setVisible(false);
  };

  const clampScale = (raw: string): number => {
    const n = Number(raw.replace(',', '.'));
    if (!Number.isFinite(n)) return 0;
    return Math.max(0, Math.min(10, Math.round(n)));
  };

  const buildPayload = (): CreateClinicalItemPayload => ({
    name: name.trim(),
    code: code.trim(),
    durationMinutes: Math.max(5, Math.min(240, Number(duration) || 45)),
    categoryId,
    painEva: clampScale(painEva),
    stressLevel: clampScale(stressLevel),
    sleepQuality: clampScale(sleepQuality),
    wellbeingScore: clampScale(wellbeingScore),
    description: description.trim(),
    laterality,
    imageUri,
    imageName,
  });

  const handleBrowseFile = async () => {
    if (Platform.OS === 'web') {
      fileInputRef.current?.click();
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });
    if (!res.canceled && res.assets[0]) {
      const asset = res.assets[0];
      if (asset.fileSize && asset.fileSize > MODAL_DESIGN_RULES.maxImageBytes) {
        setErrorMsg('A imagem excede o limite máximo de 5 MB.');
        return;
      }
      setErrorMsg(null);
      setImageUri(asset.uri);
      setImageName(asset.fileName ?? 'imagem-auricular.jpg');
    }
  };

  const handleWebFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > MODAL_DESIGN_RULES.maxImageBytes) {
      setErrorMsg('A imagem excede o limite máximo de 5 MB.');
      event.target.value = '';
      return;
    }
    setErrorMsg(null);
    setImageName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUri(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    if (name.trim().length < 3) {
      setErrorMsg('Informe o nome principal (mínimo de 3 caracteres).');
      return;
    }
    if (!categoryId) {
      setErrorMsg('Selecione uma categoria.');
      return;
    }
    setErrorMsg(null);
    setSubmitting(true);
    const payload = buildPayload();

    try {
      if (onSubmit) {
        await onSubmit(payload);
      } else if (profile) {
        await auriRepository.saveProtocol(
          {
            name: payload.name,
            description:
              payload.description ||
              `Registro criado pelo modal rápido (${payload.code || 'sem código'}).`,
            therapeutic_objective: `Apoio complementar em ${selectedCategory.name_pt} (${payload.durationMinutes} min).`,
            category_id: payload.categoryId,
            reference_system_code: 'chinese_gbt13734',
            materials: ['Sementes de vaccaria'],
            application_guidelines: `Lateralidade preferencial: ${payload.laterality}. Índices de base — Dor ${payload.painEva}/10, Estresse ${payload.stressLevel}/10, Sono ${payload.sleepQuality}/10, Bem-estar ${payload.wellbeingScore}/10.`,
            precautions: 'Aplicação sujeita à avaliação do profissional habilitado.',
            contraindications: 'Lesão ou infecção auricular local.',
            points: [
              {
                point_id: '50000000-0000-0000-0000-000000000001',
                laterality: payload.laterality,
                material_suggestion: 'seed',
                sort_order: 1,
              },
            ],
            change_summary: 'Versão inicial criada via modal autocontido.',
          },
          profile.id,
          profile.role
        );
        queryClient.invalidateQueries({ queryKey: ['protocols'] });
        showToast('Salvo na biblioteca.', 'success');
      } else {
        showToast('Registro validado localmente.', 'success');
      }
      resetForm();
      setVisible(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao salvar registro.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSchedule = () => {
    const payload = buildPayload();
    if (onSchedule) {
      onSchedule(payload);
      closeModal();
      return;
    }
    closeModal();
    router.push('/agenda');
  };

  const fieldStyle = (fieldKey: string) => [
    styles.fieldControl,
    {
      backgroundColor: colors.control,
      borderColor: focusedField === fieldKey ? colors.focusRing : colors.borderStrong,
      borderWidth: focusedField === fieldKey ? 2 : 1,
      color: colors.text,
    },
  ];

  const compactMetrics = [
    { key: 'pain', label: 'EVA Dor', value: painEva, setter: setPainEva, Icon: Activity },
    { key: 'stress', label: 'Estresse', value: stressLevel, setter: setStressLevel, Icon: Brain },
    { key: 'sleep', label: 'Sono', value: sleepQuality, setter: setSleepQuality, Icon: Moon },
    { key: 'wellbeing', label: 'Bem-estar', value: wellbeingScore, setter: setWellbeingScore, Icon: Heart },
  ];

  return (
    <>
      {/* Trigger único centralizado horizontalmente */}
      <Pressable
        onPress={() => setVisible(true)}
        accessibilityRole="button"
        accessibilityLabel={triggerLabel}
        style={({ pressed }) => [
          styles.labeledButton,
          styles.triggerButton,
          {
            backgroundColor: colors.quietAction,
            opacity: pressed ? 0.88 : 1,
          },
        ]}
      >
        <Plus size={16} color={colors.onQuietAction} />
        <Text style={[styles.buttonText, { color: colors.onQuietAction }]}>{triggerLabel}</Text>
      </Pressable>

      {/* Modal overlay autocontido */}
      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={closeModal}
      >
        <View style={[styles.overlay, { backgroundColor: colors.backdrop, paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16, paddingLeft: insets.left + 16, paddingRight: insets.right + 16 }]}>
          <View
            style={[
              styles.dialog,
              {
                backgroundColor: colors.dialogSurface,
                borderColor: colors.border,
                borderRadius: radius.xl,
                maxHeight: '100%',
                width: '100%',
              },
              shadows.lg,
            ]}
          >
            {/* Header */}
            <View style={[styles.header, { borderBottomColor: colors.border }]}>
              <Text style={[typography.h2, { color: colors.heading, flex: 1 }]}>{title}</Text>
              <Pressable
                onPress={closeModal}
                accessibilityRole="button"
                accessibilityLabel="Fechar diálogo"
                style={({ pressed }) => [
                  styles.closeIconBtn,
                  {
                    backgroundColor: pressed ? colors.surfaceMuted : 'transparent',
                  },
                ]}
              >
                <X size={20} color={colors.textSecondary} />
              </Pressable>
            </View>

            {/* Body (Scroll interno quando alto) */}
            <ScrollView
              style={styles.bodyScroll}
              contentContainerStyle={styles.bodyContent}
              keyboardShouldPersistTaps="handled"
            >
              {errorMsg ? (
                <View
                  style={[
                    styles.errorBanner,
                    { backgroundColor: colors.dangerSoft, borderColor: colors.danger },
                  ]}
                >
                  <Text style={[typography.caption, { color: colors.danger, fontWeight: '600' }]}>
                    {errorMsg}
                  </Text>
                </View>
              ) : null}

              {/* Linha 1: Nome (span 2) + Código/Ref (span 2) */}
              <View style={[styles.row, { flexDirection: isWide ? 'row' : 'column' }]}>
                <View style={isWide ? styles.span2 : styles.full}>
                  <FieldLabel text="Nome" required />
                  <TextInput
                    value={name}
                    onChangeText={setName}
                    placeholder="Ex.: Apoio relaxamento cervical"
                    placeholderTextColor={colors.textMuted}
                    onFocus={() => setFocusedField('name')}
                    onBlur={() => setFocusedField(null)}
                    style={fieldStyle('name')}
                  />
                </View>

                <View style={isWide ? styles.span2 : styles.full}>
                  <FieldLabel text="Código / Referência" />
                  <TextInput
                    value={code}
                    onChangeText={setCode}
                    placeholder="Ex.: PR-014"
                    placeholderTextColor={colors.textMuted}
                    onFocus={() => setFocusedField('code')}
                    onBlur={() => setFocusedField(null)}
                    style={fieldStyle('code')}
                  />
                </View>
              </View>

              {/* Linha 2: Duração numérica (span 2) + Categoria single-select (span 2) */}
              <View style={[styles.row, { flexDirection: isWide ? 'row' : 'column', zIndex: 20 }]}>
                <View style={isWide ? styles.span2 : styles.full}>
                  <FieldLabel text="Duração (min)" required />
                  <TextInput
                    value={duration}
                    onChangeText={(t) => setDuration(t.replace(/[^0-9]/g, ''))}
                    keyboardType="numeric"
                    placeholder="45"
                    placeholderTextColor={colors.textMuted}
                    onFocus={() => setFocusedField('duration')}
                    onBlur={() => setFocusedField(null)}
                    style={fieldStyle('duration')}
                  />
                </View>

                <View style={[isWide ? styles.span2 : styles.full, { position: 'relative' }]}>
                  <FieldLabel text="Categoria" required />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Categoria selecionada: ${selectedCategory.name_pt}`}
                    onPress={() => {
                      setSelectOpen((prev) => !prev);
                      setFocusedField('category');
                    }}
                    style={[
                      styles.selectTrigger,
                      {
                        backgroundColor: colors.control,
                        borderColor:
                          selectOpen || focusedField === 'category'
                            ? colors.focusRing
                            : colors.borderStrong,
                        borderWidth: selectOpen || focusedField === 'category' ? 2 : 1,
                      },
                    ]}
                  >
                    <Text
                      style={[styles.selectValue, { color: colors.text }]}
                    >
                      {selectedCategory.name_pt}
                    </Text>
                    <ChevronDown size={18} color={colors.textSecondary} />
                  </Pressable>

                  {selectOpen ? (
                    <View
                      style={[
                        styles.selectMenu,
                        {
                          backgroundColor: colors.control,
                          borderColor: colors.borderStrong,
                        },
                        shadows.md,
                      ]}
                    >
                      <ScrollView style={{ maxHeight: 196 }} nestedScrollEnabled>
                        {PROTOCOL_CATEGORIES.map((cat) => {
                          const active = cat.id === categoryId;
                          return (
                            <Pressable
                              key={cat.id}
                              onPress={() => {
                                setCategoryId(cat.id);
                                setSelectOpen(false);
                              }}
                              style={({ pressed }) => [
                                styles.selectOption,
                                {
                                  backgroundColor: active
                                    ? colors.rowSelected
                                    : pressed
                                    ? colors.surfaceMuted
                                    : 'transparent',
                                },
                              ]}
                            >
                              <Text
                                style={[
                                  typography.caption,
                                  {
                                    color: active ? colors.heading : colors.text,
                                    fontWeight: active ? '700' : '500',
                                  },
                                ]}
                              >
                                {cat.name_pt}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </ScrollView>
                    </View>
                  ) : null}
                </View>
              </View>

              {/* Linha 3: 4 campos numéricos compactos (1 coluna cada >= 640px, empilhados < 640px) */}
              <View style={[styles.row, { flexDirection: isWide ? 'row' : 'column' }]}>
                {compactMetrics.map(({ key, label, value, setter, Icon }) => {
                  const isFocused = focusedField === key;
                  return (
                    <View key={key} style={isWide ? styles.span1 : styles.full}>
                      <FieldLabel text={label} />
                      <View
                        style={[
                          styles.iconInputWrap,
                          {
                            backgroundColor: colors.control,
                            borderColor: isFocused ? colors.focusRing : colors.borderStrong,
                            borderWidth: isFocused ? 2 : 1,
                          },
                        ]}
                      >
                        <View style={styles.leadingIcon}>
                          <Icon size={15} color={colors.textMuted} />
                        </View>
                        <TextInput
                          value={value}
                          onChangeText={(t) => setter(t.replace(/[^0-9]/g, '').slice(0, 2))}
                          keyboardType="numeric"
                          placeholder="0–10"
                          placeholderTextColor={colors.textMuted}
                          onFocus={() => setFocusedField(key)}
                          onBlur={() => setFocusedField(null)}
                          style={[styles.iconInput, { color: colors.text }]}
                        />
                      </View>
                    </View>
                  );
                })}
              </View>

              {/* Linha 4: Textarea multilinha em largura total (padding 14px em todos os lados) */}
              <View style={styles.full}>
                <FieldLabel text="Descrição e observações" />
                <TextInput
                  value={description}
                  onChangeText={setDescription}
                  multiline
                  placeholder="Descreva objetivos, orientações complementares ou precauções..."
                  placeholderTextColor={colors.textMuted}
                  onFocus={() => setFocusedField('description')}
                  onBlur={() => setFocusedField(null)}
                  style={[
                    styles.textarea,
                    {
                      backgroundColor: colors.control,
                      borderColor:
                        focusedField === 'description' ? colors.focusRing : colors.borderStrong,
                      borderWidth: focusedField === 'description' ? 2 : 1,
                      color: colors.text,
                    },
                  ]}
                />
              </View>

              {/* Linha 5: Dropzone de upload de imagem (largura total, borda tracejada, mesmo fill fieldSurface) */}
              <View style={styles.full}>
                <FieldLabel text="Imagem de referência" />
                <View
                  style={[
                    styles.dropzone,
                    {
                      backgroundColor: colors.control,
                      borderColor:
                        focusedField === 'dropzone' ? colors.focusRing : colors.borderStrong,
                    },
                  ]}
                >
                  {Platform.OS === 'web'
                    ? React.createElement('input', {
                        ref: fileInputRef,
                        type: 'file',
                        accept: 'image/png,image/jpeg,image/webp',
                        onChange: handleWebFileChange,
                        style: {
                          position: 'absolute',
                          width: 1,
                          height: 1,
                          padding: 0,
                          margin: -1,
                          overflow: 'hidden',
                          clip: 'rect(0, 0, 0, 0)',
                          whiteSpace: 'nowrap',
                          border: 0,
                        },
                      })
                    : null}

                  {imageUri ? (
                    <View style={styles.previewWrap}>
                      <Image source={{ uri: imageUri }} style={styles.previewImg} />
                      <Text
                        style={[typography.caption, { color: colors.text, fontWeight: '600' }]}
                        numberOfLines={1}
                      >
                        {imageName ?? 'Imagem selecionada'}
                      </Text>
                      <View style={{ flexDirection: 'row', gap: 8 }}>
                        <Pressable
                          onPress={handleBrowseFile}
                          accessibilityRole="button"
                          style={[
                            styles.labeledButton,
                            { backgroundColor: colors.quietAction },
                          ]}
                        >
                          <Text style={[styles.buttonText, { color: colors.onQuietAction }]}>
                            Trocar arquivo
                          </Text>
                        </Pressable>
                        <Pressable
                          onPress={() => {
                            setImageUri(null);
                            setImageName(null);
                          }}
                          accessibilityRole="button"
                          accessibilityLabel="Remover imagem"
                          style={[
                            styles.labeledButton,
                            {
                              borderColor: colors.borderStrong,
                              borderWidth: 1,
                              backgroundColor: 'transparent',
                            },
                          ]}
                        >
                          <Trash2 size={14} color={colors.danger} />
                          <Text style={[styles.buttonText, { color: colors.danger }]}>Remover</Text>
                        </Pressable>
                      </View>
                    </View>
                  ) : (
                    <>
                      <View style={[styles.uploadIconCircle, { backgroundColor: colors.soft }]}>
                        <Upload size={20} color={colors.heading} />
                      </View>
                      <Text style={[typography.bodyMedium, { color: colors.text, textAlign: 'center' }]}>
                        Arraste uma imagem ou selecione do dispositivo
                      </Text>
                      <Text style={[typography.micro, { color: colors.textMuted, textAlign: 'center' }]}>
                        PNG, JPG ou WebP · Tamanho máximo: 5 MB
                      </Text>
                      <Pressable
                        onPress={handleBrowseFile}
                        accessibilityRole="button"
                        style={({ pressed }) => [
                          styles.labeledButton,
                          {
                            backgroundColor: colors.quietAction,
                            marginTop: 4,
                            opacity: pressed ? 0.88 : 1,
                          },
                        ]}
                      >
                        <Text style={[styles.buttonText, { color: colors.onQuietAction }]}>
                          Selecionar arquivo
                        </Text>
                      </Pressable>
                    </>
                  )}
                </View>
              </View>

              {/* Linha 6: Radio group inline com 3 opções na mesma linha base */}
              <View style={styles.full}>
                <FieldLabel text="Lateralidade" required />
                <View
                  style={[
                    styles.radioRow,
                    { flexWrap: isWide ? 'nowrap' : 'wrap' },
                  ]}
                  accessibilityRole="radiogroup"
                >
                  {LATERALITY_OPTIONS.map((opt) => {
                    const selected = laterality === opt.value;
                    return (
                      <Pressable
                        key={opt.value}
                        onPress={() => setLaterality(opt.value)}
                        accessibilityRole="radio"
                        accessibilityState={{ checked: selected }}
                        style={styles.radioOption}
                      >
                        <View
                          style={[
                            styles.radioOuter,
                            {
                              borderColor: selected ? colors.controlOn : colors.borderStrong,
                            },
                          ]}
                        >
                          {selected ? (
                            <View
                              style={[styles.radioInner, { backgroundColor: colors.controlOn }]}
                            />
                          ) : null}
                        </View>
                        <Text
                          style={[
                            typography.caption,
                            {
                              color: selected ? colors.heading : colors.textSecondary,
                              fontWeight: selected ? '700' : '500',
                            },
                          ]}
                        >
                          {opt.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            </ScrollView>

            {/* Footer */}
            <View
              style={[
                styles.footer,
                {
                  borderTopColor: colors.border,
                  flexDirection: isWide ? 'row' : 'column',
                  alignItems: isWide ? 'center' : 'stretch',
                },
              ]}
            >
              <Pressable
                onPress={handleSubmit}
                disabled={submitting}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.labeledButton,
                  {
                    backgroundColor: colors.accent,
                    width: isWide ? undefined : '100%',
                    opacity: submitting ? 0.6 : pressed ? 0.88 : 1,
                  },
                ]}
              >
                <Plus size={16} color={colors.onAccent} />
                <Text style={[styles.buttonText, { color: colors.onAccent }]}>
                  {submitting ? 'Salvando...' : submitLabel}
                </Text>
              </Pressable>

              <Pressable
                onPress={handleSchedule}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.labeledButton,
                  {
                    borderColor: colors.borderStrong,
                    borderWidth: 1,
                    backgroundColor: 'transparent',
                    width: isWide ? undefined : '100%',
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <Calendar size={15} color={colors.text} />
                <Text style={[styles.buttonText, { color: colors.text }]}>{scheduleLabel}</Text>
              </Pressable>

              <Pressable
                onPress={closeModal}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.labeledButton,
                  {
                    borderColor: colors.borderStrong,
                    borderWidth: 1,
                    backgroundColor: 'transparent',
                    marginLeft: isWide ? 'auto' : 0,
                    width: isWide ? undefined : '100%',
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <Text style={[styles.buttonText, { color: colors.textSecondary }]}>
                  {dismissLabel}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
};

const FieldLabel: React.FC<{ text: string; required?: boolean }> = ({ text, required }) => {
  const { colors } = useTheme();
  return (
    <Text style={[typography.label, { color: colors.textSecondary, marginBottom: 6 }]}>
      {text}
      {required ? <Text style={{ color: colors.danger }}> *</Text> : null}
    </Text>
  );
};

const styles = StyleSheet.create({
  labeledButton: {
    minHeight: TOUCH,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingLeft: 16,
    paddingRight: 16,
    paddingTop: 10,
    paddingBottom: 10,
    borderRadius: radius.md,
  },
  triggerButton: {
    alignSelf: 'center',
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dialog: {
    maxWidth: MODAL_DESIGN_RULES.maxWidth,
    borderWidth: 1,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 20,
    paddingRight: 6,
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  closeIconBtn: {
    width: TOUCH,
    height: TOUCH,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bodyScroll: {
    flexGrow: 0,
    flexShrink: 1,
  },
  bodyContent: {
    padding: 20,
    gap: 14,
  },
  errorBanner: {
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  row: {
    gap: 12,
    alignItems: 'stretch',
  },
  span2: {
    flex: 2,
    minWidth: 0,
  },
  span1: {
    flex: 1,
    minWidth: 0,
  },
  full: {
    width: '100%',
  },
  fieldControl: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: radius.md,
    fontSize: 14,
    minHeight: TOUCH,
  },
  selectTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingLeft: 12,
    paddingRight: 12, // mínimo 12px entre chevron e borda direita
    paddingVertical: 10,
    borderRadius: radius.md,
    minHeight: TOUCH,
  },
  selectValue: {
    flex: 1,
    fontSize: 14,
    paddingRight: 4,
  },
  selectMenu: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    marginTop: 4,
    borderWidth: 1,
    borderRadius: radius.md,
    zIndex: 100,
    overflow: 'hidden',
  },
  selectOption: {
    minHeight: TOUCH,
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  iconInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.md,
    minHeight: TOUCH,
    paddingRight: 12,
  },
  leadingIcon: {
    width: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 10,
    paddingLeft: 0,
    minWidth: 0,
  },
  textarea: {
    padding: 14,
    borderRadius: radius.md,
    fontSize: 14,
    minHeight: 92,
    textAlignVertical: 'top',
  },
  dropzone: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: radius.lg,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  uploadIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewWrap: {
    alignItems: 'center',
    gap: 8,
    width: '100%',
  },
  previewImg: {
    width: 96,
    height: 96,
    borderRadius: radius.md,
  },
  radioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 20,
  },
  radioOption: {
    minHeight: TOUCH,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  radioOuter: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
  },
  footer: {
    gap: 10,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: 1,
  },
});
