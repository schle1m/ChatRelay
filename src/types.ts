import type { Transport } from "../proto";

export interface config {
    realmCode: string;
    realmId: number

    discordToken: string;
    discordClientId: string
    discordRelayChannel: string
    discordRole?: string

    authDir: string
    RAPIauthDir: string

    ignoredMessages: string[]
}

export interface Destination {
    host: string;
    port: number;
    scheme: "http" | "https";
    transport: Transport;
    networkId?: string;
    protocolVersion?: number;
    version?: string;
    remoteIds?: string[];
    nonce?: string;
    release?: () => void;
    [key: string]: any;
}
