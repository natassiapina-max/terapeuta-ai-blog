// Contagens agregadas de agendamentos originais e reaproveitamento do mesmo horário.
export function indicadoresAgenda(realizados, faltas, recuperados) {
  if (![realizados, faltas, recuperados].every(n => Number.isSafeInteger(n) && n >= 0 && n <= 10000000)) throw new Error('Informe contagens inteiras de 0 a 10 milhões.');
  if (recuperados > faltas) throw new Error('Os horários recuperados não podem superar as faltas.');
  const total = realizados + faltas;
  const ociosos = faltas - recuperados;
  return {
    total, ociosos,
    taxaFaltas: total === 0 ? null : faltas / total * 100,
    taxaRecuperacao: faltas === 0 ? null : recuperados / faltas * 100,
    aproveitamento: total === 0 ? null : (realizados + recuperados) / total * 100
  };
}
