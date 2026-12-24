// Devolve a opção ({ value, label }) da lista para alimentar um react-select.
// Se o código não estiver na lista, mantém o próprio código para o campo não ficar vazio.
export const encontrarOpcao = (opcoes, valor) => {
  if (valor === undefined || valor === null || valor === '') return null;

  return (opcoes || []).find((opcao) => String(opcao.value) === String(valor))
    ?? { value: valor, label: String(valor) };
};
