import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import ICheckInQrDto from "../Dtos/Agendamento/ICheckInQrDto";

const chave = (agendamentoId: string) => `tf_qr_${agendamentoId}`;

async function ler(key: string): Promise<string | null> {
  if (Platform.OS === "web") {
    return globalThis.localStorage?.getItem(key) ?? null;
  }
  return SecureStore.getItemAsync(key);
}

async function gravar(key: string, valor: string): Promise<void> {
  if (Platform.OS === "web") {
    globalThis.localStorage?.setItem(key, valor);
    return;
  }
  await SecureStore.setItemAsync(key, valor);
}

async function apagar(key: string): Promise<void> {
  if (Platform.OS === "web") {
    globalThis.localStorage?.removeItem(key);
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

export const CheckInQrCache = {
  async obter(agendamentoId: string): Promise<ICheckInQrDto | null> {
    try {
      const bruto = await ler(chave(agendamentoId));
      if (!bruto) return null;

      const qr = JSON.parse(bruto) as ICheckInQrDto;
      if (new Date(qr.expiraEm).getTime() <= Date.now()) {
        await apagar(chave(agendamentoId));
        return null;
      }
      return qr;
    } catch {
      return null;
    }
  },

  async salvar(qr: ICheckInQrDto): Promise<void> {
    try {
      await gravar(chave(qr.agendamentoId), JSON.stringify(qr));
    } catch {
    }
  },

  async remover(agendamentoId: string): Promise<void> {
    try {
      await apagar(chave(agendamentoId));
    } catch {
    }
  },
};
