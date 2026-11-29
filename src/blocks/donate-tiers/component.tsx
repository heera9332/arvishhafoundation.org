import React from "react";
import type { DonateTiersBlock } from "@/payload-types";
import { DonationSection } from "@/components/donate/DonationSection";

export interface DonateTiersComponentProps {
  data?: DonateTiersBlock | Record<string, unknown>;
}

export function DonateTiersComponent(
  props?: DonateTiersComponentProps | Partial<DonateTiersBlock>
) {
  const block = (("data" in (props || {}) &&
  (props as DonateTiersComponentProps)?.data
    ? (props as DonateTiersComponentProps).data
    : props) || {}) as Partial<DonateTiersBlock>;

  return <DonationSection data={block} />;
}

export default DonateTiersComponent;
