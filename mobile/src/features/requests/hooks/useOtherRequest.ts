import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { ClientScreenProps } from '../../../navigation/types';
import { useRequestDraftStore } from '../../../store/requestDraftStore';
import { otherDetailsSchema } from '../schemas/requestSchemas';
import type { OtherRequestDetails } from '../types/request';

export function useOtherRequest(navigation: ClientScreenProps<'OtherRequestDetails'>['navigation']) {
  const category = useRequestDraftStore(state => state.category);
  const other = useRequestDraftStore(state => state.other);
  const updateOther = useRequestDraftStore(state => state.updateOther);
  const form = useForm<OtherRequestDetails>({
    defaultValues: other, resolver: zodResolver(otherDetailsSchema), mode: 'onTouched',
  });

  useEffect(() => {
    if (category !== 'OTHER' && navigation.isFocused()) navigation.replace('RequestTypeScreen');
  }, [category, navigation]);
  useEffect(() => {
    const subscription = form.watch(() => {
      if (useRequestDraftStore.getState().category === 'OTHER') updateOther(form.getValues());
    });
    return () => subscription.unsubscribe();
  }, [form, updateOther]);

  const continueRequest = form.handleSubmit(details => {
    updateOther(details);
    navigation.navigate('ResidentialSchedulePreferences');
  });
  return { ready: category === 'OTHER', form, continueRequest };
}
