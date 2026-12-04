import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { publicRequest } from '../../services/api/transport';
import { apiMode } from '../../services/api/config';
export function useDeletionRequest() {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const start = useMutation({ mutationFn: async () => {
    if (!apiMode) throw new Error('La suppression réelle nécessite le mode API. Aucune demande ne sera simulée.');
    return publicRequest<{ id: string }>('POST', '/legal/deletion/code', { email: email.trim().toLowerCase() });
  } });
  const submit = useMutation({ mutationFn: async () => {
    if (!start.data || !confirmed) throw new Error('Confirmez votre demande de suppression.');
    return publicRequest<{ id: string; status: string; reply: string | null }>('POST', '/legal/deletion/confirm', { challengeId: start.data.id, code });
  } });
  return { email, setEmail, code, setCode, confirmed, setConfirmed, start, submit, busy: start.isPending || submit.isPending };
}
