import React from "react";
import { cleanCss } from "@/lib/custom-code";

export { cleanCss };

interface CustomCssProps {
  css?: string | null;
  id?: string;
}

/**
 * Server Component that injects sanitized custom CSS inside a <style> tag.
 * Emitted as part of the initial HTML stream (inside <head> or hoisted)
 * ensuring instant styling with zero Flash of Unstyled Content (FOUC).
 */
export function CustomCss({ css, id = "custom-css" }: CustomCssProps) {
  const content = cleanCss(css);
  if (!content) return null;

  return (
    <style
      id={id}
      dangerouslySetInnerHTML={{ __html: content }}
    />
  );
}

export default CustomCss;
