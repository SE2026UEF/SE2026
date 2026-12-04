jest.mock("next/server", () => ({
  NextResponse: {
    json(body: unknown, init?: { status?: number }) {
      return {
        status: init?.status ?? 200,
        json: async () => body,
      };
    },
  },
}));

import { CocApiError } from "@/lib/coc";
import { cocErrorResponse } from "@/lib/api";

describe("cocErrorResponse", () => {
  test("uses not-found message for 404", async () => {
    const response = cocErrorResponse(new CocApiError(404, "missing"), "Player not found");
    expect(response.status).toBe(404);
    await expect(response.json()).resolves.toEqual({ error: "Player not found" });
  });

  test("adds API-key guidance for 403", async () => {
    const response = cocErrorResponse(new CocApiError(403, "bad key"), "Not found");
    expect(response.status).toBe(403);
    await expect(response.json()).resolves.toEqual({
      error: "Clash of Clans API hylkäsi avaimen (bad key). Tarkista avain ja sen sallittu IP-osoite.",
    });
  });

  test("preserves another CocApiError status and message", async () => {
    const response = cocErrorResponse(new CocApiError(429, "rate limited"), "Not found");
    expect(response.status).toBe(429);
    await expect(response.json()).resolves.toEqual({ error: "rate limited" });
  });

  test("maps unknown failures to 502", async () => {
    jest.spyOn(console, "error").mockImplementation(() => undefined);
    const response = cocErrorResponse(new Error("network down"), "Not found");
    expect(response.status).toBe(502);
    await expect(response.json()).resolves.toEqual({
      error: "Clash of Clans API:in ei saatu yhteyttä",
    });
  });
});
