"use client";

import { useEffect, useRef } from "react";
import { parseCustomScriptInput } from "@/lib/custom-code";

interface CustomScriptsProps {
  headJs?: string | null;
  bodyJs?: string | null;
  idPrefix?: string;
}

/**
 * Client Component that safely executes and manages Custom JavaScript on the frontend.
 * - Supports pure JavaScript functions & event listeners.
 * - Supports external scripts (<script src="...">) & analytics tags (GTM, Meta Pixel).
 * - Wraps inline execution in try/catch to protect the React application.
 * - Automatically cleans up injected elements on route change or unmount.
 */
export function CustomScripts({
  headJs,
  bodyJs,
  idPrefix = "global",
}: CustomScriptsProps) {
  const injectedNodesRef = useRef<HTMLElement[]>([]);

  useEffect(() => {
    // 1. Cleanup previously injected elements
    injectedNodesRef.current.forEach((node) => {
      if (node && node.parentNode) {
        node.parentNode.removeChild(node);
      }
    });
    injectedNodesRef.current = [];

    const injectContent = (
      input: string | null | undefined,
      target: HTMLElement,
      typeKey: "head" | "body"
    ) => {
      if (!input || !target) return;
      const { scripts, otherNodes } = parseCustomScriptInput(input);

      // Inject any non-script HTML elements first (e.g. widget containers)
      otherNodes.forEach((other, idx) => {
        const wrapper = document.createElement("div");
        wrapper.setAttribute(
          "data-custom-container",
          `${idPrefix}-${typeKey}-${idx}`
        );
        wrapper.style.display = "contents";
        wrapper.innerHTML = other.html;
        try {
          target.appendChild(wrapper);
          injectedNodesRef.current.push(wrapper);
        } catch (err) {
          console.error(`[CustomScripts] Failed to inject HTML container:`, err);
        }
      });

      // Inject script elements
      scripts.forEach((scriptDef, idx) => {
        const scriptEl = document.createElement("script");
        scriptEl.setAttribute(
          "data-custom-script",
          `${idPrefix}-${typeKey}-${idx}`
        );

        // Copy attributes
        Object.entries(scriptDef.attributes).forEach(([k, v]) => {
          if (k.toLowerCase() !== "src") {
            try {
              scriptEl.setAttribute(k, v);
            } catch {
              // Ignore invalid attribute names
            }
          }
        });

        if (scriptDef.src) {
          scriptEl.src = scriptDef.src;
          if (scriptDef.async) scriptEl.async = true;
          if (scriptDef.defer) scriptEl.defer = true;
        } else if (scriptDef.content) {
          // Wrap inline JavaScript execution in try/catch to safeguard the app
          scriptEl.textContent = `try {\n${scriptDef.content}\n} catch (err) {\n  console.error('[Custom Script Error (${idPrefix}-${typeKey})]:', err);\n}`;
        }

        try {
          target.appendChild(scriptEl);
          injectedNodesRef.current.push(scriptEl);
        } catch (err) {
          console.error("[CustomScripts] Failed to inject script element:", err);
        }
      });
    };

    if (headJs && typeof document !== "undefined" && document.head) {
      injectContent(headJs, document.head, "head");
    }

    if (bodyJs && typeof document !== "undefined" && document.body) {
      injectContent(bodyJs, document.body, "body");
    }

    return () => {
      injectedNodesRef.current.forEach((node) => {
        if (node && node.parentNode) {
          node.parentNode.removeChild(node);
        }
      });
      injectedNodesRef.current = [];
    };
  }, [headJs, bodyJs, idPrefix]);

  return null;
}

export default CustomScripts;
