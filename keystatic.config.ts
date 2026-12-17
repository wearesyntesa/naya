import { config, fields, collection } from "@keystatic/core";

export default config({
  storage: {
    kind: "github",
    repo: { owner: "wearesyntesa", name: "naya-storage" },
  },
  ui: {
    brand: {
      name: "Naya",
    },
  },
  collections: {
    docs: collection({
      label: "Documentations",
      slugField: "title",
      path: "src/content/docs/*",
      format: { contentField: "content" },
      schema: {
        title: fields.slug({ name: { label: "Title" } }),
        content: fields.mdx({
          label: "Content",
        }),
        visibility: fields.select({
          label: "Visibility",
          options: [
            { label: "Internal (Syntesa members)", value: "internal" },
            { label: "External (anyone with link)", value: "external" },
          ],
          defaultValue: "internal",
        }),
        description: fields.text({
          label: "Description",
          multiline: true,
          validation: { length: { max: 200 } },
        }),
        tags: fields.array(fields.text({ label: "Tag" }), {
          label: "Tags",
          itemLabel: (props) => props.value,
        }),
        publishedAt: fields.date({
          label: "Date posted",
          defaultValue: { kind: "today" },
        }),
      },
      columns: ["title", "visibility", "publishedAt"],
    }),
  },
});
