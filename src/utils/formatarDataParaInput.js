// Converte "DD-MM-YYYY", "DD/MM/YYYY" ou "YYYY-MM-DD hh:mm:ss" em "YYYY-MM-DD" (valor de <input type="date" />)
export const formatarDataParaInput = (data) => {
  if (!data) return '';

  const somenteData = String(data).split(' ')[0];
  if (/^\d{4}-\d{2}-\d{2}/.test(somenteData)) return somenteData.substring(0, 10);

  const [dia, mes, ano] = somenteData.split(/[-/]/);
  if (ano?.length === 4) return `${ano}-${mes.padStart(2, '0')}-${dia.padStart(2, '0')}`;

  return somenteData;
};
