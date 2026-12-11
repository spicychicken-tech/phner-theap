import { ServiceUnavailableException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { FontCacheService } from "./font-cache.service";
import { GoogleFontsService } from "./google-fonts.service";

const font = {
  family: "Roboto",
  category: "sans-serif",
  variants: ["regular", "700"],
  subsets: ["latin"],
  version: "v1",
  lastModified: "2026-01-01",
  files: {},
};

describe(GoogleFontsService.name, () => {
  let service: GoogleFontsService;
  let fetchMock: jest.SpiedFunction<typeof fetch>;

  beforeEach(() => {
    fetchMock = jest.spyOn(globalThis, "fetch");
    service = new GoogleFontsService(
      new ConfigService({
        googleFonts: {
          apiKey: "test-key",
          apiUrl: "https://www.googleapis.com/webfonts/v1/webfonts",
          cacheTtl: 1,
        },
      }),
      new FontCacheService()
    );
  });

  afterEach(() => jest.restoreAllMocks());

  it("shares catalog loads, supports sort, and looks up a family case-insensitively", async () => {
    fetchMock.mockImplementation(() =>
      Promise.resolve(new Response(JSON.stringify({ items: [font] })))
    );
    await expect(
      Promise.all([service.getCatalog(), service.findByFamily(" roboto ")])
    ).resolves.toEqual([[font], font]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await expect(service.getCatalog("popularity")).resolves.toEqual([font]);
    expect(fetchMock.mock.calls[1][0]).toHaveProperty(
      "search",
      expect.stringContaining("sort=popularity")
    );
    await expect(service.findByFamily("Missing")).rejects.toThrow(
      "Google Font family was not found"
    );
  });

  it("returns expired data while a refresh fails and backs off", async () => {
    const clock = jest.spyOn(Date, "now").mockReturnValue(1_000);
    fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({ items: [font] })));
    await service.getCatalog();
    clock.mockReturnValue(2_001);
    fetchMock.mockRejectedValueOnce(new DOMException("timeout", "TimeoutError"));
    await expect(service.getCatalog()).resolves.toEqual([font]);
    await expect(service.getCatalog("alpha", true)).rejects.toBeInstanceOf(
      ServiceUnavailableException
    );
    await expect(service.getCatalog()).resolves.toEqual([font]);
    expect(fetchMock).toHaveBeenCalledTimes(2);

    clock.mockReturnValue(32_002);
    const replacement = { ...font, family: "Noto Sans Khmer" };
    fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({ items: [replacement] })));
    await expect(service.getCatalog("alpha", true)).resolves.toEqual([replacement]);
    await expect(service.getCatalog()).resolves.toEqual([replacement]);
  });

  it("returns 503 for a cold-cache failure or malformed catalog", async () => {
    fetchMock.mockRejectedValueOnce(new DOMException("timeout", "TimeoutError"));
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ items: [{ family: "invalid" }] }))
    );
    await expect(service.getCatalog()).rejects.toBeInstanceOf(ServiceUnavailableException);
    await expect(service.getCatalog("trending")).rejects.toBeInstanceOf(
      ServiceUnavailableException
    );
  });
});
