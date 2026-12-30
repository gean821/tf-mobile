import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { RelatorioMotoristaQueryDto } from "../Dtos/Motorista/relatorioMotoristaDto";
import AgendamentoService from "../services/AgendamentoService";
import { CheckInQrCache } from "../services/CheckInQrCache";

export const agendamentoQueryKey = "agendamentos";

export function useVagasDisponiveisQuery(
    params: {
        chaveAcesso: string;
        data: string
    }) {
    return useQuery({
        queryKey: [agendamentoQueryKey, "disponiveis", params],
        queryFn: async () => await AgendamentoService.GetAvailableAppointments(params.chaveAcesso, params.data),
        enabled: !!params.chaveAcesso && !!params.data,
        placeholderData: keepPreviousData,
        refetchInterval: 15_000,
        refetchOnWindowFocus: true,
        staleTime: 0,
    });
}

export function useRelatorioMotoristaQuery(params: RelatorioMotoristaQueryDto) {
    return useQuery({
        queryKey: [agendamentoQueryKey, "relatorio", params],
        queryFn: async () => await AgendamentoService.getRelatorio(params),
        placeholderData: keepPreviousData,
        staleTime: 60_000,
        refetchOnWindowFocus: true,
    });
}

export function useMeusAgendamentosQuery(enabled: boolean = true) {
    return useQuery({
        queryKey: [agendamentoQueryKey, "meus"],
        queryFn: async () => await AgendamentoService.getDriverAppointments(),
        enabled,
        refetchInterval: 30_000,
        refetchOnWindowFocus: true,
    });
}

export function useCheckInQrQuery(agendamentoId: string, enabled: boolean = true) {
    return useQuery({
        queryKey: [agendamentoQueryKey, "check-in-qr", agendamentoId],
        queryFn: async () => await AgendamentoService.getCheckInQr(agendamentoId),
        enabled: !!agendamentoId && enabled,
        retry: false,
        refetchOnWindowFocus: true,
    });
}

export function useCheckInQrGuardadoQuery(agendamentoId: string) {
    return useQuery({
        queryKey: [agendamentoQueryKey, "check-in-qr-guardado", agendamentoId],
        queryFn: async () => await CheckInQrCache.obter(agendamentoId),
        enabled: !!agendamentoId,
        networkMode: "always",
    });
}
