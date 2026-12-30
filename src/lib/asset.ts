/** Resolves a path from the JSON against wherever the app is hosted. */
export const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`
