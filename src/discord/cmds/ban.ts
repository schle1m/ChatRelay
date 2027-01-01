import { Command } from "../commands";
import { getXuid } from "../../util/getIgn";


const ban: Command = {
    cmd: { name: "ban", desc: "ban someone evil from the realm", restrict: true },
    build: cmd => cmd.addStringOption(o => o.setName("target").setDescription("Who to ban (xuid / ign)").setRequired(true)),
    async run(client, interaction, realmApi, config, base) {
        const target = interaction.options.getString("target")?.trim()
        if (!target) {
            await interaction.reply("Please provide a target")
            return
        }

        await interaction.deferReply()

        let xuid: string | null | number
        if (/^\d+$/.test(target)) {
            xuid = target
        } else {
            xuid = await getXuid(config.RAPIauthDir, target)
        }

        if (typeof xuid === "number" || xuid === null) {
            const status = typeof xuid === "number" ? ` (HTTP ${xuid})` : ""
            const errorEmbed = base.setTitle("Player not found")
                .setDescription(`No Xbox profile was found for \`${target}\`${status}`).setColor("DarkOrange")
            await interaction.editReply({ embeds: [errorEmbed] })
            return
        }

        const res = await realmApi.ban(config.realmId, xuid)
        if (res.status !== 204) {
            const errorEmbed = base.setTitle("Something went wrong")
                .setDescription(JSON.stringify(res.json ?? { status: res.status })).setColor("DarkOrange")

            await interaction.editReply({ embeds: [errorEmbed] })
            return
        }

        const successEmbed = base.setTitle("Player banned").setDescription(`Banned \`${target}\` (Xuid: \`${xuid}\`)`)
        await interaction.editReply({ embeds: [successEmbed] })
    },
}

export default ban;