import * as yup from "yup";
import { validarCPF } from "../../../../../../utils/formatCPF";
import { validaEmail } from "../../../../../../utils/validaEmail";

export const schema = yup.object({
  cpfCliente: yup.string()
    .required("CPF é obrigatório")
    .test("cpf-valido", "CPF inválido", value => validarCPF(value)),

  nomeCliente: yup.string()
    .required("Nome é obrigatório")
    .transform((value) => value?.trim())
    .min(3, "Nome muito curto")
    .test("nome-valido", "Nome deve conter apenas letras e espaços", (value) => {
      if (!value) return false;
      return /^[A-Za-zÀ-ÿ\s]+$/.test(value.trim());
    }),

  sobrenomeCliente: yup.string()
    .required("Sobrenome é obrigatório")
    .transform((value) => value?.trim())
    .min(2, "Sobrenome muito curto")
    .test("sobrenome-valido", "Sobrenome deve conter apenas letras e espaços", (value) => {
      if (!value) return false;
      return /^[A-Za-zÀ-ÿ\s]+$/.test(value.trim());
    }),

  // dataNascimentoCliente: yup.string()
  //   .required("Data de nascimento é obrigatória"),

  telefoneDoCliente: yup.string()
    .required('Telefone Obrigatório')
    .test('validacao-telefone', function (value) {
      if (!value) return true;

      const digitos = String(value).replace(/\D/g, '');

      if ((digitos.length === 12 || digitos.length === 13) && digitos.startsWith('55')) {
        return this.createError({
          message: 'Não inclua o código do país (+55). Digite apenas o DDD e o telefone.'
        });
      }

      if (digitos.length < 10) {
        return this.createError({
          message: `Telefone incompleto (${digitos.length} dígitos). Informe o DDD + número (mínimo 10 dígitos).`
        });
      }

      if (digitos.length > 11) {
        return this.createError({
          message: `Telefone com excesso de dígitos (${digitos.length} dígitos). O limite são 11 dígitos com DDD.`
        });
      }

      if (/^(\d)\1+$/.test(digitos)) {
        return this.createError({
          message: 'Telefone inválido: não são permitidos todos os dígitos repetidos.'
        });
      }

      if (digitos.startsWith('0')) {
        return this.createError({
          message: 'DDD inválido: o DDD não pode começar com 0.'
        });
      }

      return true;
    }),


  emailCliente: yup.string()
    .nullable()
    .test('validacao-email', function (value) {

      if (!value || value.trim().length === 0) return true;

      const email = value.trim();

      if (/\s/.test(email)) {
        return this.createError({
          message: 'O e-mail não pode conter espaços em branco.'
        });
      }

      if (!email.includes('@')) {
        return this.createError({
          message: 'O e-mail deve conter o símbolo "@" (ex: usuario@provedor.com).'
        });
      }


      const partes = email.split('@');
      if (partes.length > 2) {
        return this.createError({
          message: 'O e-mail não pode conter mais de um símbolo "@".'
        });
      }

      const [usuario, dominio] = partes;


      if (!usuario) {
        return this.createError({
          message: 'Informe o nome de usuário antes do "@" (ex: usuario@dominio.com).'
        });
      }


      if (!dominio) {
        return this.createError({
          message: 'Informe o provedor/domínio após o "@" (ex: @gmail.com, @hotmail.com).'
        });
      }

      if (!dominio.includes('.') || dominio.endsWith('.')) {
        return this.createError({
          message: 'O domínio do e-mail deve ter uma terminação válida (ex: .com ou .com.br).'
        });
      }

      if (email.includes('..')) {
        return this.createError({
          message: 'O e-mail não pode conter pontos seguidos ("..").'
        });
      }

      if (/[À-ÿ]/.test(email)) {
        return this.createError({
          message: 'O e-mail não pode conter letras com acento ou cedilha (á, é, ã, ç, etc.).'
        });
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return this.createError({
          message: 'Formato de e-mail inválido. Verifique o endereço digitado.'
        });
      }

      return true;
    }),

  /*  emailCliente: yup.string()
     .test('email-valido', 'E-mail Inválido, verifique o E-MAIL e tente novamente!', (value) => {
       if (!value || value.length === 0) return true; // Email opcional
       return validaEmail(value);
     }), */

  // .email('Email inválido')
  // .required('Email Obrigatório')

  /*   cepCliente: yup.string()
      .required('CEP Obrigatório')
      .matches(/^[0-9]{5}-?[0-9]{3}$/, 'CEP inválido, verifique o CEP e tente novamente!')
      .test("cep-valido", "CEP inválido", value => !value || value), */

  cepCliente: yup.string()
    .required('CEP Obrigatório')
    .test('validacao-cep', function (value) {
      if (!value) return true; // Deixa o .required() cuidar de campos vazios

      if (/[^0-9\-]/.test(value)) {
        return this.createError({
          message: 'O CEP deve conter apenas números (e hífen opcional).'
        });
      }

      const digitos = String(value).replace(/\D/g, '');

      if (digitos.length < 8) {
        return this.createError({
          message: `CEP incompleto (${digitos.length} dígitos). O CEP deve conter exatamente 8 números.`
        });
      }

      if (digitos.length > 8) {
        return this.createError({
          message: `CEP com excesso de dígitos (${digitos.length} dígitos). O CEP deve conter exatamente 8 números.`
        });
      }

      if (/^(\d)\1+$/.test(digitos)) {
        return this.createError({
          message: 'CEP inválido: não são permitidos todos os números repetidos.'
        });
      }

      if (value.includes('-') && !/^\d{5}-\d{3}$/.test(value)) {
        return this.createError({
          message: 'Formato de CEP incorreto. O hífen deve ficar após os 5 primeiros dígitos (Ex: 00000-000).'
        });
      }

      return true;
    }),


  enderecoCliente: yup.string()
    .required('Endereço Obrigatório')
    .test('not-ni', 'Campo pode ser vazio ou diferente de "NI"', (value) => {
      if (!value || value === 'NI') return true;
      return value.length > 0;
    })

    .test('valid-characters', 'Endereço contém caracteres inválidos', (value) => {
      if (!value || value === 'NI') return true;
      return /^[A-Za-z0-9\s\-\/.,ºªÇçÁáÉéÍíÓóÚúÂâÊêÎîÔôÛûÀàÈèÌìÒòÙùÃãÕõÜü]*$/.test(value);
    })
    .test('not-only-numbers', 'Endereço não pode conter apenas números', (value) => {
      if (!value || value === 'NI') return true;
      return isNaN(Number(value));
    }),

  numeroEnderecoCliente: yup.string()
    .required('Número Obrigatório')
    .test('not-ni-check', 'Campo deve ter conteúdo válido', (value) => {
      if (value === 'SN' || 'sn') return true;

      return value && value.length > 0;
    })
    .test('valid-format', 'Número deve começar com dígitos seguidos de letras ou símbolos', (value) => {
      if (!value || value === 'SN' || value == 'sn') return true;

      return /^\d+[A-Za-z\-\/]*$/.test(value);
    }),

  complementoCliente: yup.string()
    .nullable()
    .default('')
    .test('valid-complemento', function (value) {
      if (!value || value.trim().length === 0) return true;

      const caracteresInvalidos = value.match(/[^A-Za-z0-9\s\-\/.,ºªÇçÁáÉéÍíÓóÚúÂâÊêÎîÔôÛûÀàÈèÌìÒòÙùÃãÕõÜü]/g);

      if (caracteresInvalidos) {
        const listaSemRepetir = [...new Set(caracteresInvalidos)]
          .map(char => `'${char}'`)
          .join(', ');

        return this.createError({
          message: `Complemento contém caracteres não permitidos: ${listaSemRepetir}`
        });
      }

      if (!isNaN(Number(value))) {
        return this.createError({
          message: 'Complemento não pode conter apenas números (ex: informe "Apto 102" em vez de apenas "102").'
        });
      }

      return true;
    }),

  // bairroCliente: yup.string()
  //   .required("Bairro é obrigatório")
  //   .matches(/^[a-zA-ZÀ-ÿ\s]+$/, "Bairro inválido"),

  nuIBGECliente: yup.string()
    .required("Nº IBGE é obrigatório"),

  cidadeCliente: yup.string()
    .required("Cidade é obrigatória")
    .matches(/^[A-Za-z0-9\s\-\/.,ºªÇçÁáÉéÍíÓóÚúÂâÊêÎîÔôÛûÀàÈèÌìÒòÙùÃãÕõÜü]*$/, 'Cidade inválida'),

  estadoCliente: yup.string()
    .required("Estado é obrigatório"),
});