import { defineArrayMember, defineField, defineType } from "sanity";

export const PART_CATEGORIES = [
  "Engine",
  "Drivetrain",
  "Suspension",
  "Brakes",
  "Wheels",
  "Exhaust",
  "Intake",
  "Cooling",
  "Interior",
  "Exterior",
  "Electronics",
];

export const part = defineType({
  name: "part",
  title: "Part",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "slug", type: "slug", options: { source: "title" }, validation: (r) => r.required() }),
    defineField({
      name: "category", type: "string", options: { list: PART_CATEGORIES, layout: "radio" },
      validation: (r) => r.required(),
    }),
    defineField({ name: "brand", title: "Brand / maker", type: "string", description: "e.g. HKS, Nismo, Tomei, Spoon" }),
    defineField({ name: "partNumber", title: "Part number", type: "string", description: "Manufacturer part or model number" }),
    defineField({
      name: "condition", type: "string", initialValue: "new",
      options: { list: ["new", "used", "refurbished"], layout: "radio" },
    }),
    defineField({
      name: "status", type: "string", initialValue: "available",
      options: { list: ["available", "incoming", "sold"], layout: "radio" },
    }),
    defineField({ name: "year", type: "number", description: "Model year this part is for, when known" }),
    defineField({
      name: "fits", title: "Fits chassis", type: "array", of: [defineArrayMember({ type: "string" })],
      description: "Chassis codes this part is known to fit, e.g. S13, S14, S15",
    }),
    defineField({ name: "origin", title: "Origin", type: "string", initialValue: "Japan", description: "Where the part was made or sourced" }),
    defineField({ name: "price", type: "number", description: "Leave empty to show “Inquire”" }),
    defineField({
      name: "paymentUrl", title: "Payment link", type: "url",
      description: "Checkout link for this part. Shows a “Buy now” button on the part page. Leave empty to hide it.",
      validation: (r) => r.uri({ scheme: ["https"] }),
    }),
    defineField({ name: "featured", type: "boolean", initialValue: false, description: "Feature this part on the shelf" }),
    defineField({ name: "gallery", type: "array", of: [defineArrayMember({ type: "image", options: { hotspot: true } })] }),
    defineField({
      name: "description", title: "What it is", type: "array",
      description: "Explain what the part does, its condition and why it is special.",
      of: [defineArrayMember({ type: "block" })],
    }),
    defineField({
      name: "specs", type: "array",
      of: [defineArrayMember({
        type: "object",
        fields: [defineField({ name: "label", type: "string" }), defineField({ name: "value", type: "string" })],
      })],
    }),
  ],
  preview: { select: { title: "title", subtitle: "category", media: "gallery.0" } },
});
