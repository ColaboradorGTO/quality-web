// "1.234,56" → 1234.56 | "10.00" → 10 | 10 → 10 | vazio/inválido → 0
export const numeroPtBr = (valor) => {
  if (typeof valor === 'number') return Number.isNaN(valor) ? 0 : valor;

  let texto = String(valor ?? '').trim();
  if (texto.includes(',')) texto = texto.replace(/\./g, '').replace(',', '.');

  const numero = parseFloat(texto);
  return Number.isNaN(numero) ? 0 : numero;
};
