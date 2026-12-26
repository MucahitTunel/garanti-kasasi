import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

import { listWarranties } from '../data/warranty-repository';
import type { Warranty } from '../domain/warranty';

type State = { items: Warranty[]; status: 'loading' | 'ready' | 'error' };

/** Ekran her odaklandığında listeyi yeniler (ekleme veya silmeden dönüşte). */
export function useWarranties() {
  const db = useSQLiteContext();
  const [state, setState] = useState<State>({ items: [], status: 'loading' });

  useFocusEffect(
    useCallback(() => {
      let active = true;
      listWarranties(db)
        .then((items) => active && setState({ items, status: 'ready' }))
        .catch((error) => {
          console.warn('Garantiler okunamadı', error);
          if (active) setState((prev) => ({ ...prev, status: 'error' }));
        });
      return () => {
        active = false;
      };
    }, [db]),
  );

  return state;
}
