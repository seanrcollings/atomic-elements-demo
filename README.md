# Atomic Elements Demo

A demo app built to test using the **Atomic Elements Storybook MCP** server. The app was written by an AI coding agent that looked up components, props and usage examples through the Storybook MCP, rather than by reading the library source or docs by hand. The goal was to see how well the MCP supports building a realistic UI with [`@atomicjolt/atomic-elements`](https://www.npmjs.com/package/@atomicjolt/atomic-elements).

This is a throwaway test project, not production code.

## What's in it

A small course dashboard built with `@atomicjolt/atomic-elements` 3.14.0:

- **Stat cards**: summary numbers (`Card`, `FormatNumber`)
- **Course table**: a sortable and filterable table of courses
- **Assignment list**: an assignment list with a create/edit modal form
- **Settings panel**: form controls
- **Custom theme**: built with `createTheme` in [src/theme.ts](src/theme.ts)
- **Light/dark toggle**: uses `useColorScheme`
- **Known issues tab**: reproductions of bugs in Atomic Elements 3.14.0 found while building the demo (see [src/components/KnownIssues.tsx](src/components/KnownIssues.tsx))

The data is mocked in [src/data.ts](src/data.ts).

## Running it

```sh
npm install
npm run dev
```

Other scripts:

- `npm run build`: type-check and build for production
- `npm run lint`: run Oxlint
- `npm run preview`: serve the production build

Built with React 19, TypeScript and Vite.
