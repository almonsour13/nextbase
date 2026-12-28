import { z } from "zod";

import { nameSchema } from "@/shared/lib/validation";

export const profileSchema = z.object({ name: nameSchema });
