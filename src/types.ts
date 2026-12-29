import type { Transport } from "../proto";

export interface config {
    realmCode: string;

    discordToken: string;
    discordClientId: string
    discordRelayChannel: string

    authDir: string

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
