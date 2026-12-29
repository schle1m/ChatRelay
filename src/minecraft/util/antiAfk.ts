import { Client } from "../../../proto";

type Position = { X: number; Y: number; Z: number };
const positions = new WeakMap<Client, Position>();

export function setAntiAfkPosition(client: Client, position: Position) {
    positions.set(client, position);
}

function antiAfk(client: Client) {
    const position = positions.get(client)
    if (!position) return;
    const rotation = {X: Math.random() * 360 - 180, Y: Math.random() * 180 - 90 }
    client.write("PlayerAuthInput", {
        PlayerRotation: rotation,
        Position: { ...position },

        MoveVector: { X: 0, Y: 0 },
        PlayerHeadRotation: rotation.X,
        InputData: [], InputMode: "Touch", PlayMode: "Normal", NewInteractionModel: "Touch",

        InteractRotation: rotation, 
        ClientTick: BigInt(Date.now()),
        PosDelta: { X: 0, Y: 0, Z: 0 },
        ItemUseTransaction: undefined, ItemStackRequest: undefined, PlayerBlockActions: undefined,
        VehicleRotation: undefined, ClientPredictedVehicle: undefined,
        AnalogMoveVector: { X: 0, Y: 0 }, CameraOrientation: { X: 0, Y: 0, Z: 0 }, RawMoveVector: { X: 0, Y: 0 }
    });
}

export function startAntiAfk(client: Client) {
    setInterval(() => antiAfk(client), 50000);
}
