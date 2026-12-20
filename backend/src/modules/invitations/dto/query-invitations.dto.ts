import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsIn, IsOptional } from "class-validator";

/** Optional query filters for listing a host's non-deleted invitations. */
export class QueryInvitationsDto {
  @ApiPropertyOptional({ enum: ["draft", "published"] })
  @IsOptional()
  @IsIn(["draft", "published"])
  status?: "draft" | "published";
}
