import { plainToInstance } from "class-transformer";
import { validate } from "class-validator";
import { UpdateHostProfileDto } from "./update-host-profile.dto";

describe("UpdateHostProfileDto", () => {
  it("accepts valid host profile, phone, language, and notification prefs", async () => {
    const dto = plainToInstance(UpdateHostProfileDto, {
      name: "  Sokha Chan  ",
      phone: "012 345 678",
      language: "km",
      notificationPrefs: { rsvpReply: true, reminders: false },
    });

    const errors = await validate(dto);
    expect(errors).toHaveLength(0);
    expect(dto.name).toBe("Sokha Chan");
    expect(dto.phone).toBe("012345678");
  });

  it("allows empty string phone to clear phone number", async () => {
    const dto = plainToInstance(UpdateHostProfileDto, {
      phone: "",
    });

    const errors = await validate(dto);
    expect(errors).toHaveLength(0);
  });

  it("rejects invalid phone numbers, short names, and unsupported languages", async () => {
    const dto = plainToInstance(UpdateHostProfileDto, {
      name: "A",
      phone: "abc123",
      language: "fr",
    });

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThanOrEqual(3);
  });
});
