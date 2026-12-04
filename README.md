# Gieom.cloud website

Website for gieom.cloud, built with Next.js.

## Running it locally

```
npm install
npm run dev
```

Then open http://localhost:3000

## Build

```
npm run build
```

This makes a static site in the `out` folder. Vercel builds and deploys it automaticaly when you push to main.

## Few things to know

- The trial, contact and partner forms and the demo calendar come from LeadConnector, the ids are in `src/lib/crm.ts`
- Menu and footer links are in `src/lib/navigation.ts`
- Redirects and security headers are in `vercel.json`
- The DPA pdf goes in `public/documents/gieom-dpa.pdf`
- Privacy, Terms and DPA pages still have some [placeholders], dont forget to fill them in before going live
