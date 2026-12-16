const path = (p: string) => ({ "@path": p });
const surfaceId = "question";

/** A question to the user with one choice, one multiple choice and own answers. */
export const questionMessages = [
  { version: "1.0", createSurface: { surfaceId, catalogId: "https://a2ui.org/specification/v1_0/catalogs/basic/catalog.json" } },
  {
    version: "1.0",
    updateDataModel: { surfaceId, path: "/", value: { answers: [{ selected: [], other: "" }, { selected: [], other: "" }] } },
  },
  {
    version: "1.0",
    updateComponents: {
      surfaceId,
      components: [
        { id: "root", component: "Column", children: ["q0", "q1", "actions"] },
        { id: "q0", component: "Column", children: ["q0_caption", "q0_options", "q0_previews", "q0_other"] },
        { id: "q0_caption", component: "Text", text: "Format", variant: "caption" },
        {
          id: "q0_options", component: "ChoicePicker", label: "Wie soll der Bericht aussehen?", variant: "mutuallyExclusive",
          options: [{ label: "Kurzfassung – eine Seite", value: "Kurzfassung" }, { label: "Langfassung – mit allen Quellen", value: "Langfassung" }],
          value: path("/answers/0/selected"),
        },
        { id: "q0_previews", component: "Tabs", "@accessibility": { label: "Vorschau" }, tabs: [{ title: "Kurzfassung", child: "p0" }, { title: "Langfassung", child: "p1" }] },
        { id: "p0", component: "Text", text: "# Ergebnis\n- Punkt 1" },
        { id: "p1", component: "Text", text: "# Einleitung\n# Methode\n# Ergebnis" },
        {
          id: "q0_other", component: "TextField", label: "Eigene Antwort", placeholder: "Optional", value: path("/answers/0/other"),
          "@accessibility": { label: "Eigene Antwort: Wie soll der Bericht aussehen?" },
          "@checks": [{ condition: { "@call": "length", args: { value: path("/answers/0/other"), max: 20 } }, message: "Höchstens 20 Zeichen." }],
        },
        { id: "q1", component: "Column", children: ["q1_options"] },
        {
          id: "q1_options", component: "ChoicePicker", label: "Welche Quellen?", variant: "multipleSelection",
          options: [{ label: "Web", value: "Web" }, { label: "Thema", value: "Thema" }, { label: "Skills", value: "Skills" }],
          value: path("/answers/1/selected"),
        },
        { id: "actions", component: "Row", children: ["send", "skip"] },
        { id: "send_label", component: "Text", text: "Antworten" },
        {
          id: "send", component: "Button", variant: "primary", child: "send_label",
          action: { event: { name: "answer", context: { answers: path("/answers") } } },
          "@checks": [
            {
              condition: { "@call": "or", args: { values: [
                { "@call": "required", args: { value: path("/answers/0/selected") } },
                { "@call": "regex", args: { value: path("/answers/0/other"), pattern: "\\S" } },
              ] } },
              message: "Beantworte zuerst jede Frage.",
            },
            { condition: { "@call": "length", args: { value: path("/answers/0/other"), max: 20 } }, message: "Höchstens 20 Zeichen." },
            { condition: { "@call": "required", args: { value: path("/answers/1/selected") } }, message: "Beantworte zuerst jede Frage." },
          ],
        },
        { id: "skip_label", component: "Text", text: "Überspringen" },
        { id: "skip", component: "Button", variant: "borderless", child: "skip_label", action: { event: { name: "skip", context: {} } } },
      ],
    },
  },
];
