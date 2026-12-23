# @collegevine/trellis-app-ui-components

UI components for Trellis Apps: the shared building blocks that every
agent-built app draws its controls from. The deploy-app skill in
[trellis-agent-skills](https://github.com/collegevine/trellis-agent-skills)
installs this package and holds the design guide that says which component to
use and when.

## API reference

The API reference is generated from the source and published at
<https://collegevine.github.io/trellis-app-ui-components/index.md>. It lists
every component and helper, with what each one accepts.

## Install

```bash
npm install github:collegevine/trellis-app-ui-components
```

Tailwind does not read installed packages by default. Add this line to the
app's stylesheet, after the Tailwind import, or the components render without
their styles:

```css
@source "../node_modules/@collegevine/trellis-app-ui-components";
```

## Agent chat

Use `AgentChat` for a complete chat panel. Use `AgentCard` as a launcher or
combine `AgentTranscript`, `AgentComposer`, and `AgentInputCard` for a custom
layout. These components take data and callbacks from your app. Install the
[Trellis App SDK](https://github.com/collegevine/trellis-app-sdk#agent-conversations)
with conversation support for the types and server calls.

```tsx
import { AgentChat } from "@collegevine/trellis-app-ui-components/agent-ui"
import "@collegevine/trellis-app-ui-components/agent-ui.css"

<AgentChat
  key={sessionId}
  agent={{ name: "Enrollment assistant" }}
  entries={conversation.entries}
  inputRequests={conversation.inputRequests}
  closed={conversation.closed}
  onSend={sendMessage}
  uploadAttachment={uploadAttachment}
  onCancel={stopExecution}
  onClose={closeConversation}
  onLoadEarlier={conversation.hasEarlier ? loadEarlier : undefined}
  onRespond={respondToInput}
  suggestions={["How are applications tracking?"]}
/>
```

The app owns the session, server routes, retry keys, and stream connections.
Keep credentials and agent selection on the server. The `agent` prop supplies
the display name, description, and avatar. Use the session ID as the React
key to clear drafts and form state when switching chats.

- **History.** Supply entries in chronological order. Reverse each newest-first
  SDK page before prepending it. Text renders as plain text by default. If
  you supply a custom renderer, treat model output as untrusted. Disable raw
  HTML and restrict link schemes and remote images.
- **Files.** Supply `uploadAttachment(file)` to enable the picker. Call
  `uploadAgentAttachment` for the selected conversation as shown in the
  [SDK attachment flow](https://github.com/collegevine/trellis-app-sdk#attach-a-file-to-an-agent-turn)
  and return the completed attachment reference. In `onSend(text, attachments)`,
  pass `attachments?.map(file => file.id)` as `attachmentIds` to the server.
- **Questions and approvals.** Pass live `{ executionId, request }` pairs to
  `AgentChat` or `AgentTranscript` so unresolved requests disable edit and
  resend. After each decision, refresh the request and stream its continuation
  in the same session. Refresh requests and history again when the continuation
  ends. Keep live state until history contains the decision, continuation, and
  any tool effect. Omit `onRespond` for a read-only view of input cards.
- **Recovery.** Resolve callbacks after applying the new state. For rejected
  `onRespond` or `onClose` calls, preserve the numeric HTTP `status`. On a 409,
  refresh the request and show the recorded decision or keep it open if still
  pending. Use `sendDisabled` to pause messages while leaving decisions available.

## Development

```bash
npm install
npm run typecheck
npm test
npm run docs
```

Every push to `main` rebuilds the API reference and publishes it to GitHub
Pages. It also publishes a new version of the package to the Apps registry (our
private npm registry), and moves its `latest` tag (see `scripts/publish.sh`).
The patch number is the count of commits on `main`. To change the major or minor
version, edit `version` in `package.json`.

Apps take the newest `main` at their next deployment, so a change here reaches
every app that redeploys. Change an existing component's behavior or look only
to fix it. A redesign ships as a new option or a new component.
