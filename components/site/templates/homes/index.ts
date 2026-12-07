import type * as React from "react";
import type { TemplateId } from "@/lib/templates/ids";
import type { TemplateData } from "../data";
import { AtelierBeautyHome } from "./AtelierBeautyHome";
import { ClearCareClinicHome } from "./ClearCareClinicHome";
import { CurateStoreHome } from "./CurateStoreHome";
import { FixItProHome } from "./FixItProHome";
import { HeritageStayHome } from "./HeritageStayHome";
import { IronPulseHome } from "./IronPulseHome";
import { LocalProHome } from "./LocalProHome";
import { MeridianFirmHome } from "./MeridianFirmHome";
import { ModernCafeHome } from "./ModernCafeHome";

export const HOMES: Record<
  TemplateId,
  (props: { d: TemplateData }) => React.ReactNode
> = {
  "modern-cafe": ModernCafeHome,
  "heritage-stay": HeritageStayHome,
  "atelier-beauty": AtelierBeautyHome,
  "clearcare-clinic": ClearCareClinicHome,
  "iron-pulse": IronPulseHome,
  "fixit-pro": FixItProHome,
  "curate-store": CurateStoreHome,
  "meridian-firm": MeridianFirmHome,
  "local-pro": LocalProHome,
};
