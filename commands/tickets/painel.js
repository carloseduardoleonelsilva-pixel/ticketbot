const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder
} = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("painel")
    .setDescription("Enviar painel de tickets"),

  async execute(interaction) {

    const embed = new EmbedBuilder()
      .setTitle("🎫 Central SubZero")
      .setDescription(
        "Selecione abaixo o tipo do atendimento."
      )
      .setColor("#00b0f4")
      .setImage("https://i.imgur.com/AfFp7pu.png")
      .setFooter({
        text: "SubZero Tickets"
      });

    const menu = new StringSelectMenuBuilder()
      .setCustomId("select_ticket")
      .setPlaceholder("Selecione uma categoria")
      .addOptions([
        {
          label: "Suporte",
          description: "Abrir ticket de suporte",
          emoji: "🆘",
          value: "suporte"
        },

        {
          label: "Compras",
          description: "Abrir ticket de compras",
          emoji: "🛒",
          value: "compras"
        },

        {
          label: "Parceria",
          description: "Abrir ticket de parceria",
          emoji: "🤝",
          value: "parceria"
        },

        {
          label: "Recrutamento",
          description: "Abrir ticket de recrutamento",
          emoji: "👑",
          value: "recrutamento"
        }
      ]);

    const row = new ActionRowBuilder()
      .addComponents(menu);

    await interaction.reply({
      embeds: [embed],
      components: [row]
    });

  }
};
