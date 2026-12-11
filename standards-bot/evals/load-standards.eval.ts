import { defineEval, includes } from "@grok/agent-sdk/evals";

export default defineEval({
  tags: ["smoke"],
  cases: [
    {
      id: "loads-pack",
      description: "Bot loads the Shared Standards Pack before answering.",
      async test(t) {
        await t.send(
          "Load the platform standards pack and list the Rule filenames. One short reply.",
        );
        t.succeeded();
        t.calledTool("load_standards");
        t.check(t.reply, includes(/logging|protect|rule/i));
      },
    },
  ],
});
