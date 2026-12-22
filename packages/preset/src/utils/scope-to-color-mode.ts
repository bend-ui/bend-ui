/**
 * Re-declare reference tokens under both colour-mode conditions. A CSS variable that
 * references another resolves where it is declared, so without this a
 * `data-color-mode` region nested in the opposite mode would inherit roles
 * already resolved to the outer mode. Mode-aware literals also get an explicit
 * `_light` value for the same reason.
 */
export const scopeToColorMode = <T>(tree: T): T => {
  if (!tree || typeof tree !== 'object') return tree;
  const node = tree as Record<string, unknown>;
  if ('value' in node) {
    const value = node['value'];
    return (
      typeof value === 'string' && value.includes('{')
        ? { ...node, value: { base: value, _light: value, _dark: value } }
        : value && typeof value === 'object' && '_dark' in value && !('_light' in value)
          ? { ...node, value: { _light: (value as Record<string, unknown>)['base'], ...value } }
          : node
    ) as T;
  }
  return Object.fromEntries(
    Object.entries(node).map(([key, child]) => [key, scopeToColorMode(child)]),
  ) as T;
};
