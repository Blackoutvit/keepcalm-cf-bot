const {
    Client,
    GatewayIntentBits
} = require('discord.js');

const fs = require('fs');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMessageReactions
    ]
});

// ID do canal da fila
const CANAL_ID = '1503390253686456441';

// Token do bot
const TOKEN = process.env.TOKEN;

let fila = [];

// Carregar fila salva
if (fs.existsSync('fila.json')) {

    try {

        fila = JSON.parse(
            fs.readFileSync('fila.json')
        );

    } catch {

        fila = [];

    }

}

// Salvar fila
function salvarFila() {

    fs.writeFileSync(
        'fila.json',
        JSON.stringify(fila, null, 2)
    );

}

// Atualizar mensagem da fila
async function atualizarFila() {

    const canal = await client.channels.fetch(CANAL_ID);

    const mensagens = await canal.messages.fetch({
        limit: 10
    });

    let mensagemBot = mensagens.find(
        m => m.author.id === client.user.id
    );

    let texto =
`🎯 FILA CF

Vaga 1 → ${fila[0] ? `<@${fila[0]}>` : 'vazio'}
Vaga 2 → ${fila[1] ? `<@${fila[1]}>` : 'vazio'}
Vaga 3 → ${fila[2] ? `<@${fila[2]}>` : 'vazio'}
Vaga 4 → ${fila[3] ? `<@${fila[3]}>` : 'vazio'}
`;

    // Se já existe mensagem do bot
    if (mensagemBot) {

        await mensagemBot.edit(texto);

    } else {

        // Criar nova mensagem
        mensagemBot = await canal.send(texto);

        await mensagemBot.react('🎮');
        await mensagemBot.react('❌');

    }

    salvarFila();

}

// Bot online
client.on('ready', async () => {

    console.log(`ONLINE: ${client.user.tag}`);

    atualizarFila();

});

// Detectar reações
client.on('messageReactionAdd', async (reaction, user) => {

    // Ignorar bots
    if (user.bot) return;

    // Garantir que é mensagem do bot
    if (reaction.message.author.id !== client.user.id) return;

    // Entrar na fila
    if (reaction.emoji.name === '🎮') {

        // Evitar duplicado
        if (fila.includes(user.id)) {

            await reaction.users.remove(user.id);

            return;

        }

        // Limite máximo
        if (fila.length >= 4) {

            await reaction.users.remove(user.id);

            return;

        }

        fila.push(user.id);

        // Remover reação após adicionar
        await reaction.users.remove(user.id);

        atualizarFila();

    }

    // Sair da fila
    if (reaction.emoji.name === '❌') {

        const index = fila.indexOf(user.id);

        if (index > -1) {

            fila.splice(index, 1);

        }

        // Remover reação após sair
        await reaction.users.remove(user.id);

        atualizarFila();

    }

});

client.login(TOKEN);