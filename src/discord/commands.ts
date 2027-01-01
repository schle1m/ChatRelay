import { EmbedBuilder, REST, Routes,
    SlashCommandBuilder, type SlashCommandOptionsOnlyBuilder, } from "discord.js";
import RealmApi from "realmapi.js";
import { config } from "../types";

export interface Command {
    cmd: { name: string; desc: string; restrict?: boolean | false };
    build?: (cmd: SlashCommandOptionsOnlyBuilder) => SlashCommandOptionsOnlyBuilder | void;
    run: (client: import("discord.js").Client, interaction: import("discord.js").ChatInputCommandInteraction, realmApi: RealmApi, config: config, base: EmbedBuilder) => Promise<void> | void;
}
export function createCommandBuilder(command: Command) {
    const builder = new SlashCommandBuilder().setName(command.cmd.name).setDescription(command.cmd.desc);
    command.build?.(builder)
    return builder;
}

export async function registerCommands(
    token: string,
    applicationId: string,
    commands: Command[],
) {
    const rest = new REST({ version: "10" }).setToken(token);
    await rest.put(Routes.applicationCommands(applicationId), { body: commands.map((command) => createCommandBuilder(command).toJSON()),});
    
}
