const PESOS = [2, 3, 4, 5, 6, 7, 8, 9];

export function chaveNfeValida(chave: string): boolean {
  if (!/^\d{44}$/.test(chave)) return false;

  let soma = 0;
  for (let i = 42, p = 0; i >= 0; i--, p++) {
    soma += Number(chave[i]) * PESOS[p % PESOS.length];
  }

  const resto = soma % 11;
  const digito = resto < 2 ? 0 : 11 - resto;
  return digito === Number(chave[43]);
}

export function extrairChaveNfe(lido: string): string | null {
  return lido.split(/\D+/).find(chaveNfeValida) ?? null;
}
