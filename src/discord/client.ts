import {  Client, EmbedBuilder, TextChannel } from "discord.js";
import { config } from "../types";

export interface Discord {
    client: Client;
    config: config;
}

export class Discord {
    client: Client;
    config: config;
    relayChannel!: TextChannel;

    constructor(config: config) {
        this.client = new Client({ intents: ["Guilds", "GuildMessages", "MessageContent"] });
        this.config = config;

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
