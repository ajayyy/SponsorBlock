import { ActionType, SponsorHideType, SponsorTime } from "../src/types";
import Utils from "../src/utils";

describe("getPreviewTime", () => {
    const utils = new Utils();
    const opening = { segment: [0, 30.106], actionType: ActionType.Skip } as SponsorTime;
    const next = { segment: [29.939, 35.439], actionType: ActionType.Skip } as SponsorTime;

    it("previews either skip in the opening chain at its end", () => {
        const later = { segment: [50.836, 104.915], actionType: ActionType.Skip } as SponsorTime;
        const segments = [next, later, opening];
        expect(utils.getPreviewTime(segments, 0, 2, () => true)).toBe(35.439);
        expect(utils.getPreviewTime(segments, 2, 2, () => true)).toBe(35.439);
        expect(utils.getPreviewTime(segments, 1, 2, () => true)).toBe(48.836);
    });

    it("follows a chain in any order, stopping at a gap without changing the edits", () => {
        const tail = { ...next, segment: [35, 40] } as SponsorTime;
        const afterGap = { ...next, segment: [40.001, 50] } as SponsorTime;
        const segments = [tail, opening, afterGap, next];
        const original = segments.map(s => [...s.segment]);
        expect(utils.getPreviewTime(segments, 0, 2, () => true)).toBe(40);
        expect(utils.getPreviewTime(segments, 1, 2, () => true)).toBe(40);
        expect(segments.map(s => s.segment)).toEqual(original);
    });

    it.each([
        ["hidden", { ...next, hidden: SponsorHideType.Hidden }],
        ["muted", { ...next, actionType: ActionType.Mute }],
        ["unfinished", { ...next, segment: [29] }]
    ] as [string, SponsorTime][])("ignores an overlapping %s segment", (_, segment) => {
        expect(utils.getPreviewTime([opening, segment], 0, 2, () => true)).toBe(30.106);
    });

    it("respects the auto-skip setting for the next segment", () => {
        expect(utils.getPreviewTime([opening, next], 0, 2, s => s !== next)).toBe(30.106);
    });
});
