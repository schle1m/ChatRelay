import { createClient } from "../../proto";
import type { Client, Transport } from "../../proto";
import { getDestination } from "../../proto/common/util";
import version from "../../proto/src/protocol/version.json";
import { Titles, Authflow } from "prismarine-auth";
import type { Discord as DiscordClient } from "../discord/client";
import type {Destination} from "../types"
import createMessage from "./createMsg"

type GetDestination = (input: any) => Promise<Destination>;

const getDes = getDestination as GetDestination;

export class Minecraft {
    client: Client;
    discord: DiscordClient;
    info: {selfEId: string, selfXuid: string};

    private constructor(destinationData: Destination, authDir: string, discord: DiscordClient) {
        this.discord = discord;
        this.client = createClient({
            host: destinationData.host,
            port: destinationData.port,
            scheme: destinationData.scheme,
            profilesFolder: authDir, authTitle: Titles.MinecraftIOS, deviceType: "iOS", flow: "sisu",
            protocolVersion: destinationData.protocolVersion ?? version.protocolVersion,
            version: destinationData.version ?? version.gameVersion,
            authflow: new Authflow(undefined, authDir, { flow: "sisu", authTitle: Titles.MinecraftIOS,
                deviceType: "iOS", }, (d) => { console.log(d.message)}),
            transport: destinationData.transport,
            networkId: destinationData.networkId,
            remoteIds: destinationData.remoteIds,
            nonce: destinationData.nonce,
            verifyServerIdentity: true,
            skinData: {}
        })
        this.info = {selfEId: "", selfXuid: ""};
        this.client.on("Kick", ({ Params }) => {
            const message = Params.Messages === "DisconnectPacketMessages" ? Params.Message || Params.Reason : Params.Reason;
            console.error(`Kicked by server: ${message}`);
        })
        this.client.on("PlayStatus", async ({Params}) => {
            switch (Params.Status) {
                case "LoginSuccess":
                    console.log("Connected");
                    break;
                case "PlayerSpawn":
                    this.client.write("ServerboundLoadingScreen", {
                        LoadingScreenId: 1,
                        LoadingScreenPacketType: "StartLoadingScreen"
                    });
                    this.client.write("ServerboundLoadingScreen", {
                        LoadingScreenId: 2,
                        LoadingScreenPacketType: "EndLoadingScreen"
                    });
                    break;
            }
        })
        this.client.on("Text", async ({Params}) => {
            const message = createMessage(Params, this)
            await this.discord.sendRelayChat(message)
        })
        this.client.on("StartGame",({Params}) => {
            this.info.selfEId = String(Params.EntityID)
        })
        this.client.on("PlayerList", ({Params}) => {
            for (const record of Params.Entries) {
                if (record.EntriesType  === "AddEntry") {
                    if (String(record.ActorUniqueID) === this.info.selfEId) {
                        console.log(record.XBLXUID)
                        this.info.selfXuid = String(record.XBLXUID)
                    }
                }
            }
        })

        this.discord.client.on("messageCreate", async (message) => {
            if (message.channelId !== this.discord.config.discordRelayChannel) return;
            if (message.author && message.content) {
                await this.sendMc(message.author.username, message.content)
            }
        })
    }
    static async create(destinationInput: any, authDir: string, discord: DiscordClient): Promise<Minecraft> {
        const destinationData = await getDes(destinationInput);

        return new Minecraft(destinationData, authDir, discord);
    }

    async sendMc(author: string, content: string) {
        const message = `§2${author}: §f${content}`
        this.client.write("Text", {
            Localize: false,
            Body: "AuthorAndMessage",
            MessageType: "chat",
            PlayerName: "",
            Message: message,
            SenderSXUID: "",
            PlatformId: "",
            FilteredMessage: undefined,
        })
    }
}
