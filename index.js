require("dotenv").config();

const fs = require("fs");
const discordTranscripts = require("discord-html-transcripts");
const config = require("./config/config.json");
const {
  Client,
  GatewayIntentBits,
  Collection,
  Events
} = require("discord.js");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds
  ]
});

client.commands = new Collection();

const commandFolders = fs.readdirSync("./commands");

for (const folder of commandFolders) {

  const commandFiles = fs
    .readdirSync(`./commands/${folder}`)
    .filter(file => file.endsWith(".js"));

  for (const file of commandFiles) {

    const command = require(`./commands/${folder}/${file}`);

    client.commands.set(command.data.name, command);

  }
}

client.once(Events.ClientReady, () => {
  console.log(`🔥 ${client.user.tag} online!`);
});

client.on(Events.InteractionCreate, async interaction => {

  // COMANDOS
  if (interaction.isChatInputCommand()) {

    const command = client.commands.get(interaction.commandName);

    if (!command) return;

    try {

      await command.execute(interaction);

    } catch (error) {

      console.log(error);

    }

  }
// SELECT MENU
if (interaction.isStringSelectMenu()) {

  if (interaction.customId === "select_ticket") {

    const tipo =
      interaction.values[0];

    const canalExiste =
      interaction.guild.channels.cache.find(
        c =>
          c.name ===
          `${tipo}-${interaction.user.id}`
      );

    if (canalExiste) {

      return interaction.reply({
        content:
          "❌ Você já possui um ticket aberto.",
        ephemeral: true
      });

    }

    const canal =
      await interaction.guild.channels.create({
        name:
          `${tipo}-${interaction.user.id}`,

        type: 0,

        permissionOverwrites: [

  {
    id: interaction.guild.id,
    deny: ["ViewChannel"]
  },

  {
    id: interaction.user.id,
    allow: [
      "ViewChannel",
      "SendMessages",
      "ReadMessageHistory"
    ]
  },

  {
    id: config.supportRole,
    allow: [
      "ViewChannel",
      "SendMessages",
      "ReadMessageHistory"
    ]
  }

]
      });

    const {
      EmbedBuilder,
      ActionRowBuilder,
      ButtonBuilder,
      ButtonStyle
    } = require("discord.js");

    const embed =
      new EmbedBuilder()
        .setTitle(
          `🎫 Ticket ${tipo}`
        )
        .setDescription(
          `Olá ${interaction.user}, descreva seu problema.`
        )
        .setColor("#00b0f4");

    const row =
  new ActionRowBuilder()
    .addComponents(
      new ButtonBuilder()
        .setCustomId("claim_ticket")
        .setLabel("Assumir Ticket")
        .setEmoji("👮")
        .setStyle(ButtonStyle.Primary),

      new ButtonBuilder()
        .setCustomId("fechar_ticket")
        .setLabel("Fechar Ticket")
        .setEmoji("🔒")
        .setStyle(ButtonStyle.Danger)
    );

    await canal.send({
      content: `${interaction.user} <@&${config.supportRole}>`,
      embeds: [embed],
      components: [row]
    });

    await interaction.reply({
      content:
        `✅ Ticket criado: ${canal}`,
      ephemeral: true
    });

  }

}
  // BOTÕES
  if (interaction.isButton()) {

    // ABRIR TICKET
    if (interaction.customId === "abrir_ticket") {

      const canalExiste = interaction.guild.channels.cache.find(
        c => c.name === `ticket-${interaction.user.id}`
      );

      if (canalExiste) {

        return interaction.reply({
          content: "❌ Você já possui um ticket aberto.",
          ephemeral: true
        });

      }

      const canal = await interaction.guild.channels.create({
        name: `ticket-${interaction.user.id}`,
        type: 0,

        permissionOverwrites: [
          {
            id: interaction.guild.id,
            deny: ["ViewChannel"]
          },

          {
            id: interaction.user.id,
            allow: [
              "ViewChannel",
              "SendMessages",
              "ReadMessageHistory"
            ]
          }
        ]
      });

      const {
        EmbedBuilder,
        ActionRowBuilder,
        ButtonBuilder,
        ButtonStyle
      } = require("discord.js");

      const embed = new EmbedBuilder()
        .setTitle("🎫 Ticket Criado")
        .setDescription(
          `Olá ${interaction.user}, suporte responderá em breve.`
        )
        .setColor("#00b0f4");

      const row = new ActionRowBuilder()
        .addComponents(
          new ButtonBuilder()
            .setCustomId("fechar_ticket")
            .setLabel("Fechar Ticket")
            .setEmoji("🔒")
            .setStyle(ButtonStyle.Danger)
        );

      await canal.send({
  content:
    `${interaction.user} <@&${config.supportRole}>`,
  embeds: [embed],
  components: [row]
});

      await interaction.reply({
        content: `✅ Ticket criado: ${canal}`,
        ephemeral: true
      });

    }

    // CLAIM TICKET

const {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle
} = require("discord.js");

if (interaction.customId === "claim_ticket") {

  const claimed =
    interaction.message.components[0]
      .components[0]
      .data.label;

  if (claimed !== "Assumir Ticket") {

    return interaction.reply({
      content:
        "❌ Este ticket já foi assumido.",
      ephemeral: true
    });

  }

  const row =
    new ActionRowBuilder()
      .addComponents(

        new ButtonBuilder()
          .setCustomId("claim_ticket")
          .setLabel(
            `Assumido por ${interaction.user.username}`
          )
          .setEmoji("✅")
          .setStyle(ButtonStyle.Success)
          .setDisabled(true),

        new ButtonBuilder()
          .setCustomId("fechar_ticket")
          .setLabel("Fechar Ticket")
          .setEmoji("🔒")
          .setStyle(ButtonStyle.Danger)
      );

  await interaction.update({
    components: [row]
  });

  await interaction.channel.send({
    content:
      `👮 ${interaction.user} assumiu este ticket!`
  });

}

// FECHAR TICKET
if (interaction.customId === "fechar_ticket") {

  await interaction.reply({
    content: "📁 Salvando transcript..."
  });

  const attachment =
    await discordTranscripts.createTranscript(
      interaction.channel
    );

  const logChannel =
    interaction.guild.channels.cache.get(
      config.logChannel
    );

  if (logChannel) {

    await logChannel.send({
      content:
        `📁 Transcript do ticket ${interaction.channel.name}`,
      files: [attachment]
    });

  }

  setTimeout(async () => {

    await interaction.channel.delete();

  }, 3000);

}

  }

});

client.login(process.env.TOKEN);
