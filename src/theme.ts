import { createTheme, defaultTheme } from "@atomicjolt/atomic-elements";

// Built once at module level, as the Theming docs recommend.
// Rebrand by swapping the primary palette so light and dark both follow.
export const theme = createTheme({
  base: defaultTheme,
  variables: {
    primary100: "hsl(174, 60%, 94%)",
    primary200: "hsl(174, 55%, 85%)",
    primary300: "hsl(174, 50%, 72%)",
    primary400: "hsl(174, 48%, 58%)",
    primary500: "hsl(174, 55%, 44%)",
    primary600: "hsl(174, 62%, 36%)",
    primary700: "hsl(174, 70%, 28%)",
    primary800: "hsl(174, 72%, 22%)",
    primary900: "hsl(174, 75%, 16%)",
    "btn-border-radius": "{space-2}",
  },
  colorSchemes: {
    light: {
      variables: { "background-clr": "hsl(200, 20%, 97%)" },
    },
  },
});
