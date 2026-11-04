import type { GlobalConfig } from "payload";
import { revalidateGlobal } from "@/hooks/revalidateGlobal";

export const SiteSettings: GlobalConfig = {
  slug: "site-settings",
  label: "Site Settings",
  admin: {
    group: "Website",
    description: "Manage global website branding, logos, contact info, social links, maintenance mode, and custom CSS & JS.",
  },
  access: {
    read: () => true,
    update: () => true,
  },
  hooks: {
    afterChange: [revalidateGlobal],
  },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "General",
          description: "Global website branding, identity, homepage, and maintenance mode.",
          fields: [
            {
              name: "siteName",
              type: "text",
              required: true,
              defaultValue: "My Website",
            },
            {
              name: "tagline",
              type: "text",
            },
            {
              name: "homePage",
              label: "Home Page",
              type: "relationship",
              relationTo: "pages",
              admin: {
                description:
                  "Select which page should be displayed dynamically as the website homepage (/). If left empty, defaults to the page with slug 'home'.",
              },
            },
            {
              name: "logo",
              type: "upload",
              relationTo: "media",
            },
            {
              name: "favicon",
              type: "upload",
              relationTo: "media",
            },
            {
              name: "maintenanceMode",
              type: "checkbox",
              defaultValue: false,
            },
          ],
        },
        {
          label: "Contact & Social",
          description: "Organization contact details and social media profile links.",
          fields: [
            {
              name: "contactEmail",
              type: "email",
            },
            {
              name: "phone",
              type: "text",
            },
            {
              name: "address",
              type: "textarea",
            },
            {
              name: "socialLinks",
              type: "array",
              fields: [
                {
                  name: "platform",
                  type: "select",
                  required: true,
                  options: [
                    { label: "Facebook", value: "facebook" },
                    { label: "Instagram", value: "instagram" },
                    { label: "LinkedIn", value: "linkedin" },
                    { label: "YouTube", value: "youtube" },
                    { label: "X", value: "x" },
                  ],
                },
                {
                  name: "url",
                  type: "text",
                  required: true,
                },
              ],
            },
            {
              name: "footerCopyright",
              type: "text",
            },
          ],
        },
        {
          label: "Custom Code (CSS & JS)",
          description: "Add custom CSS styling and JavaScript code to be injected and executed on the frontend.",
          fields: [
            {
              name: "customCss",
              label: "Custom CSS",
              type: "code",
              admin: {
                language: "css",
                description:
                  "Custom CSS rules to apply globally across the website. Injected inside a <style> tag in the document <head>. (Do not include <style> tags).",
              },
            },
            {
              name: "customHeadJs",
              label: "Custom Header JavaScript (<head>)",
              type: "code",
              admin: {
                language: "javascript",
                description:
                  "Custom JavaScript code or external script tags (<script src='...'>) injected into the document <head> (e.g. Google Analytics, Meta Pixel, Tag Manager).",
              },
            },
            {
              name: "customJs",
              label: "Custom Footer / Body JavaScript (before </body>)",
              type: "code",
              admin: {
                language: "javascript",
                description:
                  "Custom JavaScript code executed on the frontend after page load (e.g. interactive scripts, chat widgets, DOM behaviors).",
              },
            },
          ],
        },
      ],
    },
  ],
};
