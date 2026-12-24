type Provider = "github" | "google";

function credentials(clientId?: string, clientSecret?: string) {
  return clientId && clientSecret ? { clientId, clientSecret } : null;
}

const github = credentials(
  process.env.GITHUB_CLIENT_ID,
  process.env.GITHUB_CLIENT_SECRET,
);
const google = credentials(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
);

export const socialProviders = {
  ...(github ? { github } : {}),
  ...(google
    ? { google: { prompt: "select_account" as const, ...google } }
    : {}),
};

/** Only these get a button on the sign-in pages. */
export const enabledProviders = Object.keys(socialProviders) as Provider[];
