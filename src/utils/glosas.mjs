export function calcularGlosas(faturado, glosado, recuperado) {
  const cents = [faturado, glosado, recuperado].map(n => {
    if (typeof n !== 'number' || !Number.isFinite(n) || n < 0 || n > 100000000 || Math.abs(n * 100 - Math.round(n * 100)) > 0.00001) throw new Error('Informe valores monetários válidos, com até duas casas decimais.');
    return Math.round(n * 100);
  });
  const [f,g,r] = cents;
  if (g > f || r > g) throw new Error('A glosa não pode superar o valor apresentado, nem a reversão superar a glosa.');
  return {taxaInicial:f ? g/f*100 : null, taxaResidual:f ? (g-r)/f*100 : null, residual:(g-r)/100, liquido:(f-g+r)/100};
}
