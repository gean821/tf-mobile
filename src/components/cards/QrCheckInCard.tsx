import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import {
  useCheckInQrGuardadoQuery,
  useCheckInQrQuery,
} from "@/src/queries/agendamento.queries";
import { CheckInQrCache } from "@/src/services/CheckInQrCache";
import { format, parseISO } from "date-fns";
import { CheckCircle2, QrCode, WifiOff } from "lucide-react-native";
import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import QRCode from "react-native-qrcode-svg";
import { Moldura } from "./CheckIn/Moldura";

type QrCheckInCardProps = {
  agendamentoId: string;
  status: string;
};

export function QrCheckInCard({ agendamentoId, status }: QrCheckInCardProps) {
  const agendado = status?.toLowerCase() === "agendado";
  const { data: qrApi, isLoading, error } = useCheckInQrQuery(agendamentoId, agendado);
  const { data: qrGuardado } = useCheckInQrGuardadoQuery(agendamentoId);

  const recusado: string | undefined = (error as any)?.response?.data?.message;

  useEffect(() => {
    if (qrApi) CheckInQrCache.salvar(qrApi);
  }, [qrApi]);

  useEffect(() => {
    if (recusado) CheckInQrCache.remover(agendamentoId);
  }, [recusado, agendamentoId]);

  const qr = qrApi ?? (recusado ? null : qrGuardado);
  const offline = !!qr && !recusado && (!!error || (!qrApi && !isLoading));

  if (!agendado) {
    const feito = ["emandamento", "finalizado"].includes(status?.toLowerCase());
    return (
      <Moldura>
        <Icon
          as={feito ? CheckCircle2 : QrCode}
          size="xl"
          className={feito ? "text-success-600" : "text-gray-300"}
        />
        <Text className="text-xs text-gray-500 mt-3 text-center font-semibold">
          {feito
            ? "Check-in já realizado"
            : "QR indisponível para este agendamento"}
        </Text>
      </Moldura>
    );
  }

  if (isLoading && !qr) {
    return (
      <Moldura>
        <ActivityIndicator color="#1e3a8a" />
        <Text className="text-xs text-gray-500 mt-3">Gerando QR...</Text>
      </Moldura>
    );
  }

  if (!qr) {
    const msg =
      recusado ??
      "Sem conexão. Abra o ticket com internet uma vez para guardar o QR.";
    return (
      <Moldura>
        <Icon as={WifiOff} size="xl" className="text-gray-400" />
        <Text className="text-xs text-gray-500 mt-3 text-center">{msg}</Text>
      </Moldura>
    );
  }

  return (
    <Moldura>
      <View className="bg-white p-3 rounded-xl" testID="qr-checkin">
        <QRCode value={qr.token} size={190} ecl="M" />
      </View>
      <Text className="text-xs text-gray-500 mt-3 text-center font-semibold">
        Apresente este código na portaria
      </Text>
      <Text className="text-2xl font-mono font-black tracking-widest text-gray-800 mt-2">
        {qr.codigoCurto}
      </Text>
      <Text className="text-[11px] text-gray-400 mt-1">
        Válido até {format(parseISO(qr.expiraEm), "dd/MM HH:mm")}
      </Text>
      {offline && (
        <View className="flex-row items-center mt-2 bg-amber-50 px-3 py-1 rounded-full">
          <Icon as={WifiOff} size="xs" className="text-amber-700 mr-1" />
          <Text className="text-[11px] text-amber-700">
            Sem sinal: mostrando o QR guardado
          </Text>
        </View>
      )}
    </Moldura>
  );
}
