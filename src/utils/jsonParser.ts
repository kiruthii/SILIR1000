export const extractValue = (data: any, jsonPath: string): any => {
  try {
    if (!data || !jsonPath) return null;
    const key = jsonPath.replace('$.', '');
    if (key.includes('.')) {
      return key.split('.').reduce((obj: any, k: string) => obj?.[k], data);
    }
    return data[key] ?? null;
  } catch {
    return null;
  }
};

export const validateConfig = (json: any): boolean => {
  return (
    json &&
    Array.isArray(json.connections) &&
    Array.isArray(json.dashboards) &&
    Array.isArray(json.panels)
  );
};