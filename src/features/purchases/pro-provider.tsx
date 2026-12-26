import { createContext, use, useEffect, useState, type ReactNode } from 'react';
import Purchases, { type CustomerInfo } from 'react-native-purchases';

import { configurePurchases, hasPro } from './client';

/** ready=false iken Pro durumu bilinmiyor demektir; Pro kullanıcıya reklam gösterme. */
type ProState = { isPro: boolean; ready: boolean };

const ProContext = createContext<ProState>({ isPro: false, ready: false });
export const usePro = () => use(ProContext);

export function ProProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ProState>({ isPro: false, ready: false });

  useEffect(() => {
    let active = true;
    const apply = (info: CustomerInfo) => {
      if (active) setState({ isPro: hasPro(info), ready: true });
    };
    const giveUp = () => {
      if (active) setState((prev) => ({ ...prev, ready: true }));
    };

    if (!configurePurchases()) {
      giveUp();
      return;
    }
    Purchases.addCustomerInfoUpdateListener(apply);
    Purchases.getCustomerInfo().then(apply).catch(giveUp);
    return () => {
      active = false;
      Purchases.removeCustomerInfoUpdateListener(apply);
    };
  }, []);

  return <ProContext value={state}>{children}</ProContext>;
}
