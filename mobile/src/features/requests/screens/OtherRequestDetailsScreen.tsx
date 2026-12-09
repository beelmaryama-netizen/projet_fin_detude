import { StyleSheet } from 'react-native';
import { Button } from '../../../components/Button';
import { ControlledField } from '../../../components/ControlledField';
import type { ClientScreenProps } from '../../../navigation/types';
import { AuthLayout } from '../../auth/components/AuthLayout';
import { RequestDocumentPicker } from '../components/RequestDocumentPicker';
import { RequestPhotoPicker } from '../components/RequestPhotoPicker';
import { RequestProgress } from '../components/RequestProgress';
import { useOtherRequest } from '../hooks/useOtherRequest';
import { MAX_DESCRIPTION_LENGTH } from '../types/request';

export function OtherRequestDetailsScreen({ navigation }: ClientScreenProps<'OtherRequestDetails'>) {
  const { ready, form, continueRequest } = useOtherRequest(navigation);
  if (!ready) return null;

  return <AuthLayout
    showFormLogo
    title="Décrivez votre besoin"
    subtitle="Parlez-nous de l’espace à nettoyer et du résultat attendu."
    progress={<RequestProgress variant="other" activeStep={2} />}
    onBack={() => navigation.goBack()}
  >
    <ControlledField
      control={form.control}
      name="description"
      label="Description du service souhaité"
      placeholder="Ex. : nettoyer le sous-sol après des travaux de rénovation."
      hint="De 10 à 500 caractères."
      multiline
      textAlignVertical="top"
      maxLength={MAX_DESCRIPTION_LENGTH}
      style={styles.description}
    />
    <RequestPhotoPicker />
    <RequestDocumentPicker />
    <Button title="Continuer" icon="arrow-forward" onPress={() => void continueRequest()} />
  </AuthLayout>;
}

const styles = StyleSheet.create({ description: { minHeight: 120 } });
