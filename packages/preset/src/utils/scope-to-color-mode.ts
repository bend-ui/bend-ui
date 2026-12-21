/**
 * Re-declare reference tokens under the dark condition too. A CSS variable that
 * references another resolves where it is declared, so without this a
 * `data-color-mode="dark"` region nested in a light page would inherit roles
 * already resolved to light values.
 */
export const scopeToColorMode = <T>(tree: T): T => {
  if (!tree || typeof tree !== 'object') return tree;
  const node = tree as Record<string, unknown>;
  if ('value' in node) {
    const value = node['value'];
    return (
      typeof value === 'string' && value.includes('{')
        ? { ...node, value: { base: value, _dark: value } }
        : node
    ) as T;
  }
  return Object.fromEntries(
    Object.entries(node).map(([key, child]) => [key, scopeToColorMode(child)]),
  ) as T;
};
