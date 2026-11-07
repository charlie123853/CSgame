// A stand-in for Anthropic's Messages API, for testing Bit without a real key: it records each request
// and streams back whatever reply(request) says, in the API's own event format.
"use strict";

const http = require("node:http");

function fakeAnthropic() {
  const requests = [];
  let reply = () => ({ text: ["Hello"] });
  const server = http.createServer((req, res) => {
    let body = "";
    req.on("data", c => { body += c; });
    req.on("end", () => {
      const request = { url: req.url, headers: req.headers, body: JSON.parse(body || "{}") };
      requests.push(request);
      const { status = 200, text = [], stop = "end_turn", error } = reply(request);
      if (status !== 200) {
        res.writeHead(status, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ type: "error", error: { type: error || "authentication_error", message: "fake error" } }));
      }
      res.writeHead(200, { "Content-Type": "text/event-stream" });
      const send = (event, data) => res.write(`event: ${event}\ndata: ${JSON.stringify({ type: event, ...data })}\n\n`);
      send("message_start", { message: { id: "msg_test", type: "message", role: "assistant", model: request.body.model, content: [], stop_reason: null, stop_sequence: null,
        usage: { input_tokens: 40, output_tokens: 1, cache_read_input_tokens: 3000, cache_creation_input_tokens: 0 } } });
      send("content_block_start", { index: 0, content_block: { type: "text", text: "" } });
      for (const t of text) send("content_block_delta", { index: 0, delta: { type: "text_delta", text: t } });
      send("content_block_stop", { index: 0 });
      send("message_delta", { delta: { stop_reason: stop, stop_sequence: null }, usage: { output_tokens: 25 } });
      send("message_stop", {});
      res.end();
    });
  });
  return {
    requests,
    setReply: fn => { reply = fn; },
    start: () => new Promise(resolve => server.listen(0, "127.0.0.1", () => resolve(`http://127.0.0.1:${server.address().port}`))),
    stop: () => new Promise(resolve => server.close(resolve)),
  };
}

module.exports = { fakeAnthropic };
