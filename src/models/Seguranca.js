const {
    randomBytes,
    scryptSync,
    timingSafeEqual
} = require('crypto');

const algoritmo = 'scrypt';
const tamanhoHash = 64;

function hashSenha(senha) {
    if (typeof senha !== 'string' || senha.length < 8) {
        throw new Error('A senha deve ter pelo menos 8 caracteres');
    }

    const salt = randomBytes(16);
    const hash = scryptSync(senha, salt, tamanhoHash);

    return `${algoritmo}$${salt.toString('hex')}$${hash.toString('hex')}`;
}

function verificarSenha(senha, senhaArmazenada) {
    if (typeof senha !== 'string' || typeof senhaArmazenada !== 'string') {
        return false;
    }

    const [algoritmoArmazenado, saltHex, hashHex] = senhaArmazenada.split('$');

    if (
        algoritmoArmazenado !== algoritmo ||
        !/^[0-9a-f]{32}$/i.test(saltHex || '') ||
        !/^[0-9a-f]{128}$/i.test(hashHex || '')
    ) {
        return false;
    }

    const hashEsperado = Buffer.from(hashHex, 'hex');
    const hashRecebido = scryptSync(senha, Buffer.from(saltHex, 'hex'), tamanhoHash);

    return timingSafeEqual(hashEsperado, hashRecebido);
}

module.exports = {
    hashSenha,
    verificarSenha
};
