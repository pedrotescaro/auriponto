import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { PatientRecord } from '@/components/patients/PatientRecord';
import { Screen } from '@/components/ui/Screen';
import { goBack } from '@/utils/goBack';

export default function PatientDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const back = () => goBack('/patients');
  return (
    <Screen back="Voltar" onBack={back} reading>
      <PatientRecord id={id} onBack={back} />
    </Screen>
  );
}
