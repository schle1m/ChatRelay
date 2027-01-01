import { Client, EmbedBuilder, TextChannel } from "discord.js";
import { config } from "../types";
import RealmApi from "realmapi.js";
import ping from "./cmds/ping";
import stats from "./cmds/stats";
import open from "./cmds/open";
import close from "./cmds/close";
import { registerCommands } from "./commands";

export interface Discord {
    client: Client;
    config: config;
}

export class Discord {
    client: Client;
    config: config;
    relayChannel!: TextChannel;
    realmApi: RealmApi
    realmId: number
    base: EmbedBuilder

    constructor(config: config, realmApi: RealmApi) {
        this.client = new Client({ intents: ["Guilds", "GuildMessages", "MessageContent"] });
        this.config = config;
        this.realmApi = realmApi
        this.realmId = config.realmId
        this.base = new EmbedBuilder().setColor("Purple").setAuthor({iconURL: "https://cdn.discordapp.com/icons/1411701112066670682/b9e1b0c0d0e5b1d4e00a672c12ae18af.webp?size=1024", name: "Nebula Bot" })

        const commands = [ping, stats, open, close];
        this.client.on("interactionCreate", async (interaction) => {
            if (!interaction.isChatInputCommand()) return;
            if (!interaction.inGuild()) return;
            const command = commands.find((entry) => entry.cmd.name === interaction.commandName);
            if (!command) return;

            if (command.cmd.restrict) {
                const member = interaction.inGuild() ? interaction.member : null;
                const hasRole = Boolean(this.config.discordRole && member && (
                    Array.isArray(member.roles) ? member.roles.includes(this.config.discordRole) : member.roles.cache.has(this.config.discordRole)
                ));
                if (!hasRole) {
                    const emd = this.base.setTitle("Missing Permissions").setColor("DarkRed")
                    return interaction.reply({embeds: [emd]})
                    return;
                }
            }

            await command.run(this.client, interaction, this.realmApi, this.config, this.base);
        })

        this.client.on("clientReady", async () => {
            if (!this.client.user) return

            console.log(`\nDiscord Client Ready as ${this.client.user.tag}`)
            const channel = await this.client.channels.fetch(config.discordRelayChannel);

            if (!channel || !channel.isTextBased()) return

            this.relayChannel = channel as TextChannel;

            this.relayChannel.send({embeds: [new EmbedBuilder().setTitle("Relay Started").setDescription("Discord <-> Minecraft Chat goes in this Channel")]})
        })
    }

    async start() {
        await this.client.login(this.config.discordToken);
        await registerCommands(
            this.config.discordToken,
            this.config.discordClientId,
            [ping, stats, open, close],
        );
    }

    async sendRelayChat(message?: string) {
        if (!message || !this.relayChannel) return;
        if (this.config.ignoredMessages.includes(message)) return;
        const embed = new EmbedBuilder()
            .setDescription(message)
            .setColor("Random");

        await this.relayChannel.send({ embeds: [embed] });
    }
}
