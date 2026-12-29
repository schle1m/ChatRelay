import type { Text } from "../../proto/types/packets";
import { Minecraft } from "./client";

function createMessage(params: Text, Minecraft: Minecraft): string {
    let final = "";
    if (params.Body === "AuthorAndMessage") {
        console.log(Minecraft.info)
        if (params.SenderSXUID === Minecraft.info.selfXuid) return "";
        const author = params.PlayerName || "Unknown"
        const message = params.Message
        final = `**<${author.replace("§r", "")}>** ${message}`
    }   
    return final;
}

export = createMessage;