import { getStartTimeFromUrl } from '../src/utils/urlParser';

describe("getStartTimeFromUrl", () => {
    it("parses with a number", () => {
        expect(getStartTimeFromUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=123")).toBe(123);
    });

    it("parses with seconds", () => {
        expect(getStartTimeFromUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=123s")).toBe(123);
    });

    it("parses with minutes", () => {
        expect(getStartTimeFromUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=23m3s")).toBe(23 * 60 + 3);
    });

    it("parses with hours", () => {
        expect(getStartTimeFromUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=1h2m3s")).toBe(1 * 60 * 60 + 2 * 60 + 3);
    });

    it("parses minutes without trailing seconds", () => {
        expect(getStartTimeFromUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=5m")).toBe(5 * 60);
    });

    it("parses hours without trailing minutes or seconds", () => {
        expect(getStartTimeFromUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=2h")).toBe(2 * 60 * 60);
    });

    it("parses hours and minutes without trailing seconds", () => {
        expect(getStartTimeFromUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=1h30m")).toBe(1 * 60 * 60 + 30 * 60);
    });

    it("works with time_continue", () => {
        expect(getStartTimeFromUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ&time_continue=123")).toBe(123);
    });

    it("parses t as the first query parameter", () => {
        expect(getStartTimeFromUrl("https://www.youtube.com/watch?t=123&v=dQw4w9WgXcQ")).toBe(123);
    });

    it("parses time_continue as the first query parameter", () => {
        expect(getStartTimeFromUrl("https://www.youtube.com/watch?time_continue=123&v=dQw4w9WgXcQ")).toBe(123);
    });

    it("parses t on a short link", () => {
        expect(getStartTimeFromUrl("https://youtu.be/dQw4w9WgXcQ?t=1m3s")).toBe(63);
    });

    it("works with no time", () => {
        expect(getStartTimeFromUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe(0);
    });
});