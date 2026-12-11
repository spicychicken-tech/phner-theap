import { plainToInstance } from "class-transformer";
import { validate } from "class-validator";
import { CreateCategoryDto } from "./create-category.dto";

describe("CreateCategoryDto bilingual script validation", () => {
  it("accepts valid English and Khmer text", async () => {
    const dto = plainToInstance(CreateCategoryDto, {
      slug: "wedding",
      name: { en: "Wedding", km: "ពិធីមង្គលការ" },
      description: {
        en: "Traditional wedding invitations.",
        km: "ធៀបអញ្ជើញសម្រាប់ពិធីមង្គលការ។",
      },
    });

    const errors = await validate(dto);
    expect(errors).toHaveLength(0);
  });

  it("allows empty optional descriptions", async () => {
    const dto = plainToInstance(CreateCategoryDto, {
      name: { en: "Birthday", km: "ពិធីខួបកំណើត" },
      description: { en: "", km: "" },
    });

    const errors = await validate(dto);
    expect(errors).toHaveLength(0);
  });

  it("rejects Khmer characters in English fields and English letters in Khmer fields", async () => {
    const dto = plainToInstance(CreateCategoryDto, {
      name: { en: "ហបូងចថ", km: "bhjhrdtesr" },
      description: { en: "ធៀប", km: "english summary" },
    });

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThanOrEqual(2);
  });
});
