import { Command } from "../commands";

const close: Command = {
    cmd: { name: "close", desc: "Close the realm", restrict: true },
    async run(_client, interaction, realmApi, config, base) { 
        await interaction.deferReply()
        const res = await realmApi.close(config.realmId)
        if (res.status !== 200) {
            const errorEmbed = base.setTitle("Something went wrong")
                .setDescription(JSON.stringify(res.json)).setColor("DarkOrange")
            await interaction.editReply({embeds: [errorEmbed]})
            return;
        } else {
            const succesEmbed = base.setTitle("Realm Closed")
                .setDescription("The realm is now closed; YOu can reopen it uisng `/open`")
            await interaction.editReply({embeds: [succesEmbed]})
            return;
        }
    }
} 

export default close;
