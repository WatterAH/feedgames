const nobody = "00000000-0000-0000-0000-000000000000";

// PostgREST rejects an empty "in" list, so it always gets at least one id.
export const excluded = (ids: string[]) => {
  const list = ids.length > 0 ? ids : [nobody];

  return `(${list.join(",")})`;
};
