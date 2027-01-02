/**
 * @jest-environment jsdom
 */

import Config from "../src/config";
import { SponsorHideType, VideoID } from "../src/types";
import Utils from "../src/utils";

jest.mock("../src/config", () => ({
    __esModule: true,
    default: {
        config: { trackDownvotes: true, trackDownvotesInPrivate: false },
        local: { downvotedSegments: {} },
        forceLocalUpdate: jest.fn()
    }
}));

jest.mock("../maze-utils/src/hash", () => ({
    // The video ID is already a 4 character bucket name in this test
    getHash: jest.fn(async (value: string) => value)
}));

describe("addHiddenSegment", () => {
    beforeAll(() => {
        Object.assign(globalThis, { chrome: { extension: { inIncognitoContext: false } } });
    });

    it("evicts the least recently written bucket once there are more than 10000", async () => {
        const downvotes = Config.local.downvotedSegments;
        const keys: string[] = [];
        for (let i = 0; i < 10000; i++) {
            const key = `a${i.toString(36).padStart(3, "0")}`;
            keys.push(key);
            downvotes[key as keyof typeof downvotes] = {
                segments: [{ uuid: "x" as never, hidden: SponsorHideType.Downvoted }],
                lastAccess: 1000 + i
            };
        }

        // Neither of the first two buckets is the oldest one
        const stale = keys[5000];
        downvotes[stale as keyof typeof downvotes].lastAccess = 1;

        await new Utils().addHiddenSegment("zzzz" as VideoID, "u".repeat(64), SponsorHideType.Downvoted);

        expect(Object.keys(downvotes)).toHaveLength(10000);
        expect(downvotes[stale as keyof typeof downvotes]).toBeUndefined();
        expect(downvotes[keys[0] as keyof typeof downvotes]).toBeDefined();
        expect(downvotes["zzzz" as keyof typeof downvotes]).toBeDefined();
    });
});
