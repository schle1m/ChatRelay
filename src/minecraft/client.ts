import { createClient } from "../../proto";
import type { Client, Transport } from "../../proto";
import { getDestination } from "../../proto/common/util";
import version from "../../proto/src/protocol/version.json";
import prismarineAuth = require("prismarine-auth");
import type { Discord as DiscordClient } from "../discord/client";
import type {config, Destination} from "../types"
import createMessage from "./createMsg"
import { setAntiAfkPosition, startAntiAfk } from "./util/antiAfk";
type GetDestination = (input: any) => Promise<Destination>;

const getDes = getDestination as GetDestination;

export class Minecraft {
    client: Client;
    discord: DiscordClient;
    config: config
    info: {selfEId: string, selfXuid: string};

    private constructor(destinationData: Destination, authDir: string, discord: DiscordClient) {
        this.discord = discord;
        this.config = discord.config
        this.client = createClient({
            host: destinationData.host,
            port: destinationData.port,
            scheme: destinationData.scheme,
            profilesFolder: authDir, authTitle: prismarineAuth.Titles.MinecraftIOS, deviceType: "iOS", flow: "sisu",
            protocolVersion: destinationData.protocolVersion ?? version.protocolVersion,
            version: destinationData.version ?? version.gameVersion,
            authflow: new prismarineAuth.Authflow(undefined, authDir, { flow: "sisu", authTitle: prismarineAuth.Titles.MinecraftIOS,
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
            console.error(`Kicked by server: ${JSON.stringify(Params, null , 2)}`);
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
            this.sendMc(`§2\nRelay Bot Connected!\n§uThis Bot relays chat between MC and DC\n§2`)
            setAntiAfkPosition(this.client, {
                X: Params.Position.X,
                Y: Params.Position.Y,
                Z: Params.Position.Z
            });
            startAntiAfk(this.client);
        })
        this.client.on("PlayerList", ({Params}) => {
            for (const record of Params.Entries) {
                if (record.EntriesType  === "AddEntry") {
                    if (String(record.ActorUniqueID) === this.info.selfEId) {
                        this.info.selfXuid = String(record.XBLXUID)
                    }
                }
            }
        })

    this.discord.client.on("messageCreate", async (message) => {
        if (message.channelId !== this.config.discordRelayChannel) return;
        if (message.author && (message.content || message.attachments.size)) {
            let content = message.content
            if (content.startsWith("https://")) {
                await this.sendMc("[link / gif]", message.author.username)
                return;
            }
            await this.sendMc(content, message.author.username)
        }
    })
    }
    static async create(destinationInput: any, authDir: string, discord: DiscordClient): Promise<Minecraft> {
        const destinationData = await getDes(destinationInput);

        return new Minecraft(destinationData, authDir, discord);
    }

    async sendMc(content: string, author?: string) {
        let message = "";
        if (author) {
            message = `§2${author}: §f${content}`
        } else {
            message = content;
        }

        this.client.write("CommandRequest", {
            Command: `/me ${message}`,
            Origin: {
                Type: "Player",
                UUID: "",
                RequestId: "",
                PlayerId: BigInt(this.info.selfEId)
            },
            IsInternal: false,
            Version: "Latest"
        })
    }
}
