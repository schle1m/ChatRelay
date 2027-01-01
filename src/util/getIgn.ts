import prismarineAuth = require("prismarine-auth")

type Authflow = InstanceType<typeof prismarineAuth.Authflow>

interface XboxProfileResponse {
    profileUsers?: {
        id: string
        settings?: { id: string; value: string }[]
    }[]
}

export async function getXuid(auth: Authflow | string, ign: string): Promise<string | null | number> {
    const flow = typeof auth === "string" ? new prismarineAuth.Authflow(undefined, auth, {
            flow: "sisu",
            authTitle: prismarineAuth.Titles.MinecraftIOS,
            deviceType: "iOS",
        }) : auth
    const token = await flow.getXboxToken("http://xboxlive.com");
    const response = await fetch(`https://profile.xboxlive.com/users/gt(${encodeURIComponent(ign)})/profile/settings?settings=Gamertag`, {
            headers: {
                authorization: `XBL3.0 x=${token.userHash};${token.XSTSToken}`,
                "x-xbl-contract-version": "2",
                Accept: "application/json",
            },
        }
    )

    if (response.status !== 200) {
        console.log(`Response not 200: ${response.status} ${response.statusText}, getXuid()`)
        return response.status;
    }

    const data = await response.json() as XboxProfileResponse
    return data.profileUsers?.[0]?.id ?? null
}