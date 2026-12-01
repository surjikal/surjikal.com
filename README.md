# [surjikal.com](https://surjikal.com)

<img width="1832" height="1731" alt="image" src="https://github.com/user-attachments/assets/8b75f9fb-268b-45f9-8838-f479e87dbffe" />

## Development

```bash
npm install
npm run dev
```

## Checks & Build

```bash
npm run lint
npm run typecheck
npm run build
npm run preview
```

Regenerate Cloudflare Worker types after changing `wrangler.jsonc`:

```bash
npm run cf-typegen
```

## Deployment

Cloudflare Workers Builds is connected to this repository:

- Pushing or merging to `main` builds and deploys `surj-homepage` to `surjikal.com`.
- Opening or updating a Pull Request automatically deploys an isolated Cloudflare Workers Preview and posts the Preview URL on the PR.
