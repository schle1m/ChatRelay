import type { Text } from "../../proto/types/packets";
import { Minecraft } from "./client";

let last: string[] = []

function createMessage(params: Text, Minecraft: Minecraft): string {
    let final = "";
    if (params.Body === "AuthorAndMessage") {
        if (params.SenderSXUID === Minecraft.info.selfXuid) return "";
        const author = params.PlayerName || "Unknown"
        const message = params.Message
        final = `**<${author.replace("§r", "")}>** ${message}`
    } else if (params.Body === "MessageOnly") {
        if (params.MessageType === "textObject") {
            const text = JSON.parse(params.Message).rawtext[0].text;
            const [author, message] = text.replaceAll("§r", "").split(": ")
            if (message && author) {
                final = `**<${author.replace("§r", "")}>** ${message}`
            } else if (author) {
                final = `**${author.replace(/§[a-z0-9]/gi, "")}**`;
            }
        }
    } else if (params.Body === "MessageAndParams") {
        if (params.MessageType === "translate") {
            switch (params.Message) {
                case "§e%multiplayer.player.joined.realms":
                    final = `**${params.ParameterList[0]} Joined the Realm**`
                    break;
                case "§e%multiplayer.player.left.realms": 
                    final = `**${params.ParameterList[0]} Left the Realm**`
                    break;
                case "chat.type.sleeping":
                    final = `**${params.ParameterList[0]} is sleeping in a bed. To skip to dawn, ${params.ParameterList[1]} Players need to sleep in Beds at the same time.**`
                    break;
                case "§e%multiplayer.player.changeToSkin§r":
                    final = `**${params.ParameterList[0]} has changed their Skin.**`
                    break;
                default: 
                    console.warn(`Unhandled translate Message`, params)
                }
        }
    } else {
        console.log(params)
    }
    if (last.includes(final)) {
        console.warn(`Blocked Spam`, final)
        return "";
    }

    last.push(final);
    if (last.length > 10) {
        last.shift();
    }
    return final;
}

export = createMessage;