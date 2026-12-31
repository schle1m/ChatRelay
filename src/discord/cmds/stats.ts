import { Command } from "../commands";
import type { baseRealm, RealmFull } from "realmapi.js";

const stats: Command = {
    cmd: {name: "stats", desc: "get realm stats"},

    async run(client, interaction, realmApi, config, base) {
        await interaction.deferReply();

        const info = await realmApi.getInfo(config.realmId)

        const realm = info.json as baseRealm | RealmFull;
        console.log(realm)
        const members = realm.players?.length

        const embed = base.setTitle(`Stats ${realm.name}`).setDescription(
            `**Realm Members:** \`${members}\`\n` +
            `**Tier:** \`${realm.tier}\`\n `
        )

        await interaction.editReply({ embeds: [embed]});
    },
}

export default stats;
