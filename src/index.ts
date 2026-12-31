import { Minecraft } from "./minecraft/client"
import { Discord } from "./discord/client"
import fs from "node:fs";
import RealmApi from "realmapi.js"
import { config } from "./types";

const config: config= JSON.parse(fs.readFileSync("./config.json", "utf-8"))

async function Init() {
    const rApi = new RealmApi(config.authDir || "/auth")
    
    const realm = await rApi.getInfoByCode(config.realmCode)
    if (realm.status !== 200 || !realm.json) {
        throw new Error(`Failed to req Join: ${realm.status}`)
    }
    const DiscordBot = new Discord(config, rApi)
    await DiscordBot.start()
    const infoResponse = await realm.realm?.getIp()
    const info = infoResponse?.json

    await Minecraft.create(info, config.authDir || "/auth", DiscordBot)
}

Init().catch((error: unknown) => {
    console.error("Error", error)
    process.exitCode = 1;
})
