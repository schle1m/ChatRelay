import { Command } from "../commands";

const open: Command = {
    cmd: { name: "open", desc: "Open the realm", restrict: true },
    async run(_client, interaction, realmApi, config, base) { 
        await interaction.deferReply()
        const res = await realmApi.open(config.realmId)
        if (res.status !== 200) {
            const errorEmbed = base.setTitle("Something went wrong")
                .setDescription(JSON.stringify(res.json)).setColor("DarkOrange")
            await interaction.editReply({embeds: [errorEmbed]})
            return;
        } else {
            const succesEmbed = base.setTitle("Realm Opened")
                .setDescription("The realm is now Opened")
            await interaction.editReply({embeds: [succesEmbed]})
            return;
        }
    }
} 

export default open;
