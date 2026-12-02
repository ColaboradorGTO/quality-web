import * as yup from "yup";
import { validaEmail } from "../../../../../../utils/validaEmail";


export const schema = yup.object().shape({

    idClienteEmpresa: yup.string(),
    tipoCliente: yup.string(),
    dataCadastroCliente: yup.date(),

    IECliente: yup.string(),
    IMCliente: yup.string(),
    cnaeCliente: yup.string(),

    cnpjCliente: yup.string()
        .required('CNPJ Obrigatório')
        .test('cnpj-valido', function (value) {
            if (!value) return true;
            const digitos = String(value).replace(/\D/g, '');
            if (digitos.length !== 14) {
                return this.createError({
                    message: `CNPJ incompleto (${digitos.length} dígitos). Deve conter exatamente 14 dígitos.`
                });
            }
            if (/^(\d)\1+$/.test(digitos)) {
                return this.createError({
                    message: 'CNPJ inválido: todos os números são repetidos.'
                });
            }
            if (!validarCNPJ(value)) {
                return this.createError({
                    message: 'CNPJ inválido. Verifique os números digitados.'
                });
            }
            return true;
        }),

    nomeClienteRazaoCliente: yup.string()
        .required('Razão Social Obrigatória')
        .test('razao-social-valida', function (value) {
            if (!value) return false;
            const invalidos = value.match(/[^A-Za-z0-9À-ÿ\s\.\,\-\&\/]/g);
            if (invalidos) {
                const lista = [...new Set(invalidos)].map(c => `'${c}'`).join(', ');
                return this.createError({
                    message: `Razão Social contém caracteres não permitidos: ${lista}`
                });
            }
            return true;
        }),

    sobrenomeCliente: yup.string()
        .required('Nome Fantasia Obrigatório')
        .test('nome-fantasia-valido', function (value) {
            if (!value) return false;
            const invalidos = value.match(/[^A-Za-z0-9À-ÿ\s\.\,\-\&\/]/g);
            if (invalidos) {
                const lista = [...new Set(invalidos)].map(c => `'${c}'`).join(', ');
                return this.createError({
                    message: `Nome Fantasia contém caracteres não permitidos: ${lista}`
                });
            }
            return true;
        }),

    emailCliente: yup.string()
        .nullable()
        .test('validacao-email', function (value) {
            if (!value || value.trim().length === 0) return true;
            const email = value.trim();
            if (/\s/.test(email)) return this.createError({ message: 'O e-mail não pode conter espaços.' });
            if (!email.includes('@')) return this.createError({ message: 'E-mail deve conter "@" (ex: empresa@dominio.com).' });
            if (email.split('@').length > 2) return this.createError({ message: 'E-mail não pode ter mais de um "@".' });

            const [user, domain] = email.split('@');
            if (!user) return this.createError({ message: 'Informe o usuário antes do "@".' });
            if (!domain || !domain.includes('.') || domain.endsWith('.')) {
                return this.createError({ message: 'Domínio do e-mail inválido (ex: @empresa.com.br).' });
            }
            if (/[À-ÿ]/.test(email)) return this.createError({ message: 'E-mail não pode conter acentos.' });
            return true;
        }),

    telefone: yup.string()
        .required('Telefone Obrigatório')
        .test('validacao-telefone', function (value) {
            if (!value) return true;
            const digitos = String(value).replace(/\D/g, '');
            if ((digitos.length === 12 || digitos.length === 13) && digitos.startsWith('55')) {
                return this.createError({ message: 'Não inclua o código do país (+55). Digite apenas DDD e telefone.' });
            }
            if (digitos.length < 10) return this.createError({ message: `Telefone incompleto (${digitos.length} dígitos). Informe com DDD.` });
            if (digitos.length > 11) return this.createError({ message: `Telefone muito longo (${digitos.length} dígitos). Limite são 11 dígitos.` });
            if (/^(\d)\1+$/.test(digitos)) return this.createError({ message: 'Telefone inválido: dígitos repetidos.' });
            if (digitos.startsWith('0')) return this.createError({ message: 'DDD inválido: não pode começar com 0.' });
            return true;
        }),

    telefoneComercial: yup.string()
        .nullable()
        .test('validacao-tel-comercial', function (value) {
            if (!value || value.trim().length === 0) return true;
            const digitos = String(value).replace(/\D/g, '');
            if (digitos.length < 10) return this.createError({ message: `Telefone comercial incompleto (${digitos.length} dígitos).` });
            if (digitos.length > 11) return this.createError({ message: `Telefone comercial com excesso de dígitos (${digitos.length} dígitos).` });
            if (/^(\d)\1+$/.test(digitos)) return this.createError({ message: 'Telefone comercial inválido: dígitos repetidos.' });
            if (digitos.startsWith('0')) return this.createError({ message: 'DDD do telefone comercial não pode começar com 0.' });
            return true;
        }),

    cepCliente: yup.string()
        .required('CEP Obrigatório')
        .test('validacao-cep', function (value) {
            if (!value) return true;
            if (/[^0-9\-]/.test(value)) return this.createError({ message: 'O CEP deve conter apenas números e hífen.' });
            const digitos = String(value).replace(/\D/g, '');
            if (digitos.length < 8) return this.createError({ message: `CEP incompleto (${digitos.length} de 8 números).` });
            if (digitos.length > 8) return this.createError({ message: `CEP com excesso de números (${digitos.length} de 8 números).` });
            if (/^(\d)\1+$/.test(digitos)) return this.createError({ message: 'CEP inválido: números repetidos.' });
            return true;
        }),

    enderecoCliente: yup.string()
        .required('Endereço Obrigatório')
        .test('endereco-valido', function (value) {
            if (!value || value === 'NI') return true;
            const invalidos = value.match(/[^A-Za-z0-9\s\-\/.,ºªÇçÁáÉéÍíÓóÚúÂâÊêÎîÔôÛûÀàÈèÌìÒòÙùÃãÕõÜü]/g);
            if (invalidos) {
                const lista = [...new Set(invalidos)].map(c => `'${c}'`).join(', ');
                return this.createError({ message: `Endereço contém caracteres não permitidos: ${lista}` });
            }
            if (!isNaN(Number(value))) {
                return this.createError({ message: 'Endereço não pode conter apenas números.' });
            }
            return true;
        }),

    numeroEnderecoCliente: yup.string()
        .required('Número Obrigatório')
        .test('numero-valido', function (value) {
            if (!value) return false;
            if (value.trim().toUpperCase() === 'SN') return true;

            if (!/^\d+[A-Za-z0-9\-\/]*$/.test(value.trim())) {
                return this.createError({
                    message: 'Número deve começar com dígitos (ex: 120, 10-A) ou "SN".'
                });
            }
            return true;
        }),

    complementoCliente: yup.string()
        .nullable()
        .default('')
        .test('complemento-valido', function (value) {
            if (!value || value.trim().length === 0) return true;
            const invalidos = value.match(/[^A-Za-z0-9\s\-\/.,ºªÇçÁáÉéÍíÓóÚúÂâÊêÎîÔôÛûÀàÈèÌìÒòÙùÃãÕõÜü]/g);
            if (invalidos) {
                const lista = [...new Set(invalidos)].map(c => `'${c}'`).join(', ');
                return this.createError({ message: `Complemento contém caracteres não permitidos: ${lista}` });
            }
            return true;
        }),
    bairroCliente: yup.string().required('Bairro Obrigatório'),
    cidadeCliente: yup.string()
        .required('Cidade Obrigatória')
        .matches(/^[A-Za-z0-9\s\-\/.,ºªÇçÁáÉéÍíÓóÚúÂâÊêÎîÔôÛûÀàÈèÌìÒòÙùÃãÕõÜü]*$/, 'Cidade inválida'),
    estadoCliente: yup.string().required('Estado Obrigatório'),
    dataCriacaoCliente: yup.string()
        .required('Data de Criação Obrigatória')
});