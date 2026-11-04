/**
 * Custom Code Utilities
 * Helper functions to clean and parse custom CSS & JavaScript
 * entered via Payload CMS admin.
 */

export interface ScriptToInject {
  src?: string;
  type?: string;
  async?: boolean;
  defer?: boolean;
  content?: string;
  attributes: Record<string, string>;
}

export interface NonScriptNode {
  html: string;
}

export interface ParsedCustomScripts {
  scripts: ScriptToInject[];
  otherNodes: NonScriptNode[];
}

/**
 * Strips accidental wrapping <style> and </style> tags and trims whitespace.
 */
export function cleanCss(css?: string | null): string {
  if (!css || typeof css !== "string") return "";
  let trimmed = css.trim();
  if (!trimmed) return "";
  // Strip opening and closing <style> tags if user accidentally included them
  trimmed = trimmed
    .replace(/^<style[^>]*>/i, "")
    .replace(/<\/style>$/i, "")
    .trim();
  return trimmed;
}

/**
 * Parses raw code/markup input into structured script descriptors
 * and optional companion HTML nodes.
 */
export function parseCustomScriptInput(rawInput?: string | null): ParsedCustomScripts {
  if (!rawInput || typeof rawInput !== "string") {
    return { scripts: [], otherNodes: [] };
  }
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { scripts: [], otherNodes: [] };
  }

  // If in browser environment and input contains HTML tags
  if (typeof DOMParser !== "undefined" && /<\s*([a-zA-Z0-9]+)\b/i.test(trimmed)) {
    const scripts: ScriptToInject[] = [];
    const otherNodes: NonScriptNode[] = [];

    try {
      const parser = new DOMParser();
      const parsedDoc = parser.parseFromString(trimmed, "text/html");

      const scriptElements = parsedDoc.querySelectorAll("script");
      scriptElements.forEach((el) => {
        const attributes: Record<string, string> = {};
        for (let i = 0; i < el.attributes.length; i++) {
          const attr = el.attributes[i];
          attributes[attr.name] = attr.value;
        }

        scripts.push({
          src: el.getAttribute("src") || undefined,
          type: el.getAttribute("type") || "text/javascript",
          async: el.hasAttribute("async"),
          defer: el.hasAttribute("defer"),
          content: el.textContent || "",
          attributes,
        });

        el.parentNode?.removeChild(el);
      });

      const remainingBody = parsedDoc.body.innerHTML.trim();
      if (remainingBody) {
        otherNodes.push({ html: remainingBody });
      }
    } catch (err) {
      console.error("[CustomScripts] Failed to parse custom scripts markup:", err);
    }

    return { scripts, otherNodes };
  }

  // Fallback regex parsing (works in Node.js & browser if DOMParser is absent)
  if (/<\s*([a-zA-Z0-9]+)\b/i.test(trimmed)) {
    const scriptRegex = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
    const scripts: ScriptToInject[] = [];
    let match: RegExpExecArray | null;

    while ((match = scriptRegex.exec(trimmed)) !== null) {
      const rawAttrs = match[1];
      const content = match[2].trim();
      const attributes: Record<string, string> = {};
      const attrRegex = /([a-zA-Z0-9_-]+)(?:=(?:["']([^"']*)["']|([^\s>]+)))?/g;
      let attrMatch: RegExpExecArray | null;

      while ((attrMatch = attrRegex.exec(rawAttrs)) !== null) {
        attributes[attrMatch[1].toLowerCase()] =
          attrMatch[2] !== undefined
            ? attrMatch[2]
            : attrMatch[3] !== undefined
              ? attrMatch[3]
              : "true";
      }

      scripts.push({
        src: attributes["src"],
        type: attributes["type"] || "text/javascript",
        async: "async" in attributes,
        defer: "defer" in attributes,
        content,
        attributes,
      });
    }

    const withoutScripts = trimmed
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
      .trim();

    return {
      scripts,
      otherNodes: withoutScripts ? [{ html: withoutScripts }] : [],
    };
  }

  // Pure JavaScript code (no HTML tags)
  return {
    scripts: [
      {
        type: "text/javascript",
        content: trimmed,
        attributes: {},
      },
    ],
    otherNodes: [],
  };
}
