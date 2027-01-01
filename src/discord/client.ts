import { Client, EmbedBuilder, TextChannel } from "discord.js";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { config } from "../types";
import RealmApi from "realmapi.js";
import { registerCommands, type Command } from "./commands";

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
    commands: Command[] = []

    constructor(config: config, realmApi: RealmApi) {
        this.client = new Client({ intents: ["Guilds", "GuildMessages", "MessageContent"] });
        this.config = config;
        this.realmApi = realmApi
        this.realmId = config.realmId
        this.base = new EmbedBuilder().setColor("Purple").setAuthor({iconURL: "https://cdn.discordapp.com/icons/1411701112066670682/b9e1b0c0d0e5b1d4e00a672c12ae18af.webp?size=1024", name: "Nebula Bot" })

        this.client.on("interactionCreate", async (interaction) => {
            if (!interaction.isChatInputCommand()) return;
            if (!interaction.inGuild()) return;
            const command = this.commands.find((entry) => entry.cmd.name === interaction.commandName);
            if (!command) return;

            if (command.cmd.restrict) {
                const member = interaction.inGuild() ? interaction.member : null;
                const hasRole = Boolean(this.config.discordRole && member && (
                    Array.isArray(member.roles) ? member.roles.includes(this.config.discordRole) : member.roles.cache.has(this.config.discordRole)
                ));
                if (!hasRole) {
                    const emd = new EmbedBuilder(this.base.toJSON())
                        .setTitle("Missing Permissions")
                        .setColor("DarkRed")
                    return interaction.reply({embeds: [emd]})
                }
            }

            const base = new EmbedBuilder(this.base.toJSON())
            await command.run(this.client, interaction, this.realmApi, this.config, base);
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
        this.commands = this.loadCommands()
        await this.client.login(this.config.discordToken);
        await registerCommands(
            this.config.discordToken,
            this.config.discordClientId,
            this.commands,
        );
    }

    private loadCommands(): Command[] {
        const commandsDirectory = join(__dirname, "cmds")
        const commandFiles = readdirSync(commandsDirectory)
            .filter((file) => file.endsWith(".js"))

        const commands = commandFiles.map((file) => {
            const loaded = require(join(commandsDirectory, file)) as { default?: Command }
            if (!loaded.default) {
                throw new Error(`Command module "${file}" does not have a default export`)
            }
            return loaded.default
        })

        const names = new Set<string>();
        for (const command of commands) {
            names.add(command.cmd.name)
        }
        return commands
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
