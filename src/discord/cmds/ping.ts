import { EmbedBuilder } from "discord.js";
import type { Command } from "../commands";

const ping: Command = {
    cmd: { name: "ping", desc: "ping the bot" },

    async run(_client, interaction, realmApi, config) {
        const start = Date.now()
        await interaction.deferReply({flags: 1 << 6});
        const ping = Date.now() - start;

        let succes = false;
        const start2 = Date.now();
        const ipRes = await realmApi.getIp(config.realmId)
        const realmPing = Date.now() - start2
        if (ipRes.status === 200) {
            succes = true;
        }
        const embed = new EmbedBuilder().setTitle("Pong!")
            .setDescription(`**Response Time:** \`${ping}ms\`\n` +
                `**Realm Status:** \`${succes ? "Online" : "Offline"}\`\n\n` +
                (succes ? `**Realm Response Time:** \`${realmPing}ms\`` : ""))
        interaction.editReply({embeds: [embed]})
        return;
    },
};

export default ping;
