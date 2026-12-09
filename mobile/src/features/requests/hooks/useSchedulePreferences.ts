import { apiMode } from '../../../services/api/config';
import { businessSchemaFor } from '../schemas/businessSchema';
import { isBusinessCategory } from '../types/business';
import { useEffect } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRequestDraftStore } from '../../../store/requestDraftStore';
import { scheduleSchema } from '../schemas/scheduleSchema';
import type { SchedulePreferences } from '../types/request';
import type { ClientScreenProps } from '../../../navigation/types';
import { otherDetailsSchema, residentialDetailsSchema } from '../schemas/requestSchemas';
export function useSchedulePreferences(navigation: ClientScreenProps<'ResidentialSchedulePreferences'>['navigation']) {
  const draft = useRequestDraftStore();
  const { category } = draft;
  const professional = isBusinessCategory(category);
  const other = category === 'OTHER';
  const requiresAddress = apiMode || other;
  const variant: 'residential' | 'business' | 'other' = professional ? 'business' : other ? 'other' : 'residential';
  const form = useForm<SchedulePreferences>({ resolver: zodResolver(scheduleSchema), defaultValues: draft.schedule, mode: 'onTouched' });
  const availabilityFields = useFieldArray({ control: form.control, name: 'availabilities' });
  const validDetails = category === 'RESIDENTIAL'
    ? residentialDetailsSchema.safeParse(draft.residential).success
    : other
      ? otherDetailsSchema.safeParse(draft.other).success
      : professional && businessSchemaFor(category).safeParse(draft.business).success;
  useEffect(() => {
    if (validDetails || !navigation.isFocused()) return;
    if (isBusinessCategory(category)) navigation.replace('BusinessRequest', { step: 0 });
    else if (category === 'OTHER') navigation.replace('OtherRequestDetails');
    else if (category === 'RESIDENTIAL') navigation.replace('ResidentialPropertyDetailsScreen');
    else navigation.replace('RequestTypeScreen');
  }, [validDetails, navigation, category]);
  useEffect(() => { const subscription = form.watch(() => useRequestDraftStore.getState().updateSchedule(form.getValues())); return () => subscription.unsubscribe(); }, [form]);
  const continueRequest = form.handleSubmit(value => {
    if (requiresAddress && !value.addressId) {
      form.setError('addressId', { message: 'Choisissez une adresse pour le service.' });
      return;
    }
    draft.updateSchedule(value);
    navigation.navigate('RequestReview');
  });
  return { professional, variant, requiresAddress, siteAddress: draft.business.siteAddress, form, availabilityFields, validDetails, continueRequest };
}
